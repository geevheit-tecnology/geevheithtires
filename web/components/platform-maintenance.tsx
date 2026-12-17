"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "./api";

export function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const [maintenance, setMaintenance] = useState(false);

  useEffect(() => {
    let active = true;
    let paused = false;
    let request: AbortController | undefined;
    const showMaintenance = () => {
      request?.abort();
      request = undefined;
      paused = true;
      setMaintenance(true);
    };
    async function refresh() {
      if (request || document.visibilityState !== "visible") return;
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/api/backend/platform-status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const status = await response.json();
        if (active && !controller.signal.aborted && typeof status.maintenance === "boolean") {
          const released = paused && !status.maintenance;
          paused = status.maintenance;
          setMaintenance(paused);
          if (released) window.dispatchEvent(new Event("platform-released"));
        }
      } catch {
        // Keep the last confirmed status during network outages.
      } finally {
        if (request === controller) request = undefined;
      }
    }
    void refresh();
    const interval = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("platform-maintenance", showMaintenance);
    return () => {
      active = false;
      request?.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("platform-maintenance", showMaintenance);
    };
  }, []);

  return (
    <>
      {maintenance && (
        <main className="container section" role="status">
          <h1>Plataforma em manutenção</h1>
          <p>O acesso será liberado quando a manutenção terminar. Esta página verifica automaticamente se o serviço voltou.</p>
        </main>
      )}
      <div hidden={maintenance}>{children}</div>
    </>
  );
}

export function AdminMaintenance({ enabled, onChange }: {
  enabled: boolean;
  onChange: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const lock = useRef(false);

  return (
    <section className="surface management-section">
      <h2>Modo manutenção</h2>
      <p>Estado atual: <strong>{enabled ? "Em manutenção" : "Operação normal"}</strong></p>
      <p>A manutenção pausa novos cadastros, aceites de convite e o acesso ao painel dos clientes. O Super Admin permanece disponível para liberar a operação.</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        if (lock.current || !confirmed) return;
        const form = event.currentTarget;
        const reason = String(new FormData(form).get("reason") ?? "").trim();
        lock.current = true;
        setBusy(true);
        setMessage("");
        setError("");
        try {
          await api("platform/maintenance", { enabled: !enabled, reason }, "PUT");
          setConfirmed(false);
          form.reset();
          setMessage(enabled ? "Operação liberada." : "Modo manutenção ativado.");
          await onChange();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          lock.current = false;
          setBusy(false);
        }
      }}>
        <fieldset className="plain-fields" disabled={busy}>
          <label>
            Motivo da alteração
            <input name="reason" required minLength={5} maxLength={500} />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
            <span>{enabled ? "Confirmo a liberação para todos os clientes" : "Confirmo a pausa para todos os clientes"}</span>
          </label>
          <button className="button" disabled={!confirmed || busy}>
            {busy ? "Salvando…" : enabled ? "Liberar plataforma" : "Ativar manutenção"}
          </button>
        </fieldset>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
