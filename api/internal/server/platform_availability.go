package server

import (
	"context"
	"net/http"
	"strings"
)

func (a *App) maintenanceEnabled(ctx context.Context) (bool, error) {
	var enabled bool
	err := a.db.QueryRow(ctx, "select maintenance from platform_availability where singleton").Scan(&enabled)
	return enabled, err
}

func (a *App) platformStatus(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	enabled, err := a.maintenanceEnabled(r.Context())
	if err != nil {
		problem(w, http.StatusServiceUnavailable, "Não foi possível consultar a disponibilidade da plataforma.")
		return
	}
	write(w, http.StatusOK, map[string]bool{"maintenance": enabled})
}

func (a *App) requirePlatformAvailable(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		enabled, err := a.maintenanceEnabled(r.Context())
		if !platformAvailable(w, enabled, err) {
			return
		}
		next.ServeHTTP(w, r)
	})
}

func platformAvailable(w http.ResponseWriter, enabled bool, err error) bool {
	if err != nil {
		problem(w, http.StatusServiceUnavailable, "Não foi possível consultar a disponibilidade da plataforma.")
		return false
	}
	if enabled {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Retry-After", "30")
		write(w, http.StatusServiceUnavailable, map[string]any{
			"code": "platform_maintenance", "status": http.StatusServiceUnavailable,
			"title": "Plataforma em manutenção. Tente novamente em alguns instantes.",
		})
		return false
	}
	return true
}

func (a *App) setPlatformMaintenance(w http.ResponseWriter, r *http.Request) {
	if !a.platformOK(w, r) {
		return
	}
	var input struct {
		Enabled *bool  `json:"enabled"`
		Reason  string `json:"reason"`
	}
	if !decode(w, r, &input) {
		return
	}
	input.Reason = strings.TrimSpace(input.Reason)
	if input.Enabled == nil || !validReason(input.Reason) {
		problem(w, http.StatusUnprocessableEntity, "Informe a situação e o motivo da alteração.")
		return
	}
	_, err := a.db.Exec(r.Context(), "select platform_set_maintenance($1,$2,$3)", claims(r).Subject, *input.Enabled, input.Reason)
	if err != nil {
		managementError(w, err)
		return
	}
	write(w, http.StatusOK, map[string]bool{"maintenance": *input.Enabled})
}
