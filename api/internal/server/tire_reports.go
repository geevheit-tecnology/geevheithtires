package server

import (
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/google/uuid"
)

type removalReport struct {
	Cause       string `json:"cause"`
	Carcass     string `json:"carcass"`
	Assessment  string `json:"assessment"`
	Responsible string `json:"responsible"`
}

func (d *movementInput) validateReport() bool {
	if d.Action != "REMOVE" && d.Action != "DISCARD" {
		return d.Report == nil
	}
	if d.Report == nil {
		return false
	}
	r := d.Report
	r.Assessment = strings.TrimSpace(r.Assessment)
	r.Responsible = strings.TrimSpace(r.Responsible)
	validCause := r.Cause == "DESGASTE" || r.Cause == "ESTOURO" || r.Cause == "CORTE" || r.Cause == "IMPACTO" || r.Cause == "SEPARACAO" || r.Cause == "PREVENTIVA" || r.Cause == "OUTRO"
	validCarcass := r.Carcass == "PRESERVADA" || r.Carcass == "PERDIDA"
	return validCause && validCarcass && len(r.Assessment) >= 10 && len(r.Assessment) <= 3000 && len(r.Responsible) >= 2 && len(r.Responsible) <= 150 && (d.Action != "DISCARD" || r.Carcass == "PERDIDA")
}

var reportPlate = regexp.MustCompile(`^[A-Z0-9]{1,7}$`)

func (a *App) tireReports(w http.ResponseWriter, r *http.Request) {
	if !canMove(claims(r)) {
		problem(w, 403, "Relatórios restritos à gestão e ao borracheiro.")
		return
	}
	access, e := a.resolveEntitlements(r)
	if e != nil {
		problem(w, 503, "Não foi possível verificar os recursos do plano.")
		return
	}
	q := r.URL.Query()
	if !access.Features["advanced_reports"] && (q.Get("from") != "" || q.Get("to") != "" || q.Get("before") != "" || q.Get("code") != "" || q.Get("plate") != "") {
		featureProblem(w, "advanced_reports")
		return
	}
	start, end := q.Get("from"), q.Get("to")
	for _, v := range []string{start, end} {
		if v != "" {
			if _, e := time.Parse("2006-01-02", v); e != nil {
				problem(w, 422, "Período inválido.")
				return
			}
		}
	}
	if start != "" && end != "" && start > end {
		problem(w, 422, "A data inicial deve preceder a final.")
		return
	}
	kind, cursor := q.Get("kind"), q.Get("before")
	if kind != "" && kind != "DISCARD" && kind != "RECAP_SEND" && kind != "RECAP_RETURN" && kind != "REMOVE" {
		problem(w, 422, "Tipo de relatório inválido.")
		return
	}
	if cursor != "" && uuid.Validate(cursor) != nil {
		problem(w, 422, "Cursor inválido.")
		return
	}
	code := strings.TrimSpace(q.Get("code"))
	plate := strings.ToUpper(strings.NewReplacer("-", "", " ", "").Replace(q.Get("plate")))
	if len(code) > 100 || (plate != "" && !reportPlate.MatchString(plate)) {
		problem(w, 422, "Informe um código de pneu ou uma placa válida.")
		return
	}
	t, e := a.tx(r)
	if e != nil {
		problem(w, 503, "Banco indisponível.")
		return
	}
	defer t.Rollback(r.Context())
	company := claims(r).Company
	// Retain documented discards in historical comparisons after they leave inventory.
	const assets = `with assets as (
		select t.id,t.code,t.brand,t.model,t.size,t.road_use,t.state,t.initial_retread_count,t.retread_count,
			t.tracked_km+case when t.state='INSTALADO' and t.position not like 'STEP%'
				then greatest(0,v.current_km-t.mounted_at_km) else 0 end as km,
			t.acquisition_cost+coalesce(m.service_cents,0)/100.0 as cost,
			coalesce(m.carcass_loss,false) as carcass_loss,
			coalesce(m.burst,false) as burst,
			t.acquisition_cost>0 and t.initial_retread_count=0 and t.road_use<>'NAO_INFORMADO' as cost_documented
		from tires t left join vehicles v on v.company_id=t.company_id and v.id=t.vehicle_id
		left join lateral (
			select sum(cost_cents) as service_cents,
				bool_or(removal_report->>'carcass'='PERDIDA') as carcass_loss,
				bool_or(removal_report->>'cause'='ESTOURO') as burst
			from tire_movements where company_id=t.company_id and tire_id=t.id
		) m on true
		where t.company_id=$1 and (t.deleted_at is null or t.state='DESCARTADO')
	), samples as (
		select *,cost_documented and (km>0 or state='DESCARTADO') as eligible_cost,
			state='DESCARTADO' and initial_retread_count=0 and road_use<>'NAO_INFORMADO' and km>0 as eligible_life
		from assets
	) `
	brands := []map[string]any{}
	ranking := []map[string]any{}
	if access.Features["brand_analytics"] && q.Get("view") != "events" {
		brands, e = rowsJSON(r.Context(), t, assets+`select jsonb_build_object(
			'brand',upper(trim(brand)),'model',upper(trim(model)),'size',upper(trim(size)),'road_use',road_use,
			'tires',count(*),'closed',count(*) filter(where state='DESCARTADO'),
			'closed_samples',count(*) filter(where eligible_life),'closed_avg_km',avg(km) filter(where eligible_life),
			'carcass_losses',count(*) filter(where carcass_loss),'bursts',count(*) filter(where burst),
			'tracked_km',sum(km),'cost_samples',count(*) filter(where eligible_cost),
			'comparable_km',sum(km) filter(where eligible_cost),'comparable_cost',sum(cost) filter(where eligible_cost),
			'cost_per_km',sum(cost) filter(where eligible_cost)/nullif(sum(km) filter(where eligible_cost),0),
			'retreads',sum(retread_count-initial_retread_count),'unknown_entry',count(*) filter(where initial_retread_count>0))
			from samples group by upper(trim(brand)),upper(trim(model)),upper(trim(size)),road_use
			order by upper(trim(size)),road_use,upper(trim(brand)),upper(trim(model))`, company)
		if e != nil {
			problem(w, 500, "Não foi possível comparar as marcas.")
			return
		}
		ranking, e = rowsJSON(r.Context(), t, assets+`select jsonb_build_object(
			'id',id,'code',code,'brand',brand,'model',model,'size',upper(trim(size)),
			'road_use',road_use,'state',state,'km',km,'cost',cost,'cost_per_km',cost/km,
			'rank',dense_rank() over(partition by upper(trim(size)),road_use order by cost/km))
			from samples where eligible_cost and km>=1000 order by upper(trim(size)),road_use,cost/km,code,id limit 100`, company)
		if e != nil {
			problem(w, 500, "Não foi possível carregar o ranking de pneus.")
			return
		}
	}

	events, e := rowsJSON(r.Context(), t, `select to_jsonb(m)||jsonb_build_object(
		'code',t.code,'serial_number',t.serial_number,'brand',t.brand,'size',t.size,'actor_name',u.name,
		'plate',coalesce(vf.plate,vt.plate,last_use.plate),'plate_inferred',vf.plate is null and vt.plate is null and last_use.plate is not null)
		from tire_movements m
		join tires t on t.company_id=m.company_id and t.id=m.tire_id
		left join users u on u.company_id=m.company_id and u.id=m.actor_id
		left join vehicles vf on vf.company_id=m.company_id and vf.id=m.from_vehicle_id
		left join vehicles vt on vt.company_id=m.company_id and vt.id=m.to_vehicle_id
		left join lateral (
			select v.plate from tire_movements prior
			join vehicles v on v.company_id=prior.company_id and v.id=coalesce(prior.to_vehicle_id,prior.from_vehicle_id)
			where prior.company_id=m.company_id and prior.tire_id=m.tire_id
				and (prior.created_at,prior.id)<(m.created_at,m.id)
			order by prior.created_at desc,prior.id desc limit 1
		) last_use on m.from_vehicle_id is null and m.to_vehicle_id is null
		where m.company_id=$1 and m.action in ('REMOVE','DISCARD','RECAP_SEND','RECAP_RETURN')
			and ($2='' or m.created_at>=nullif($2,'')::date::timestamp at time zone 'America/Sao_Paulo')
			and ($3='' or m.created_at<(nullif($3,'')::date+1)::timestamp at time zone 'America/Sao_Paulo')
			and ($4='' or case when $4='DISCARD' then m.to_state='DESCARTADO' else m.action=$4 end)
			and ($5='' or (m.created_at,m.id)<(select created_at,id from tire_movements where company_id=$1 and id=nullif($5,'')::uuid))
			and ($6='' or strpos(upper(t.code),upper($6))>0)
			and ($7='' or strpos(replace(coalesce(vf.plate,vt.plate,last_use.plate,''),'-',''),$7)>0
				or strpos(replace(coalesce(vt.plate,''),'-',''),$7)>0)
		order by m.created_at desc,m.id desc limit 51`, company, start, end, kind, cursor, code, plate)
	if e != nil {
		problem(w, 500, "Não foi possível carregar os relatórios.")
		return
	}
	next := ""
	if len(events) > 50 {
		events = events[:50]
		if access.Features["advanced_reports"] {
			next = events[49]["id"].(string)
		}
	}
	w.Header().Set("Cache-Control", "no-store")
	write(w, 200, map[string]any{"brands": brands, "ranking": ranking, "events": events, "next_cursor": next, "limited": !access.Features["advanced_reports"], "can_compare_brands": access.Features["brand_analytics"]})
}
