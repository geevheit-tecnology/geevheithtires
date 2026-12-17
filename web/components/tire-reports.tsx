"use client";
import {useEffect,useState, useRef, FormEvent} from "react";
import {usePlanAccess,UpgradeNotice} from "./plan-access";
import {api} from "./api";
import {RemovalReportView} from "./tire-removal-report";
import {reportDate,reportOccurrence,TireReportExport,type TireReportEvent} from "./tire-report-export";
import {roadNames} from "./tire-identity-fields";
type Brand={brand:string;model:string;size:string;road_use:string;tires:number;closed:number;closed_samples:number;carcass_losses:number;bursts:number;tracked_km:number;closed_avg_km:number|null;cost_per_km:number|null;cost_samples:number;comparable_km:number|null;comparable_cost:number|null;retreads:number;unknown_entry:number};

type RankedTire={id:string;code:string;brand:string;size:string;road_use:string;state:string;km:number;cost:number;cost_per_km:number;rank:number};
type Result={ranking?:RankedTire[];brands:Brand[];events:TireReportEvent[];next_cursor:string;limited:boolean;can_compare_brands:boolean};
const n=(v:number)=>Number(v).toLocaleString("pt-BR",{maximumFractionDigits:0});
const money=(v:number)=>Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:4});

const application = (record: {size: string; road_use: string}) =>
  JSON.stringify([record.size, record.road_use]);
const netMoney = (value: number) =>
  value.toLocaleString("pt-BR", {style: "currency", currency: "BRL", maximumFractionDigits: 2});

function costVariance(km: number | null, cost: number | null, target: number) {
  if (km === null || cost === null || !km) return "Dados insuficientes";
  const difference = Math.round((km * target - cost) * 100) / 100;
  if (difference === 0) return "Dentro da meta";
  return difference > 0
    ? `${netMoney(difference)} abaixo da meta`
    : `${netMoney(-difference)} acima da meta`;
}

function feedback(b:Brand,all:Brand[]) {
 const costPeersAll=all.filter(p=>p.size===b.size&&p.road_use===b.road_use&&p.cost_samples>=3&&p.cost_per_km!==null&&Number(p.cost_per_km)>0);
 const costWarning=costPeersAll.length>=2&&b.cost_samples>=3&&b.cost_per_km!==null&&Number(b.cost_per_km)>Math.min(...costPeersAll.map(p=>Number(p.cost_per_km)))*1.25?"Atenção: CPK mais de 25% acima do menor CPK comparável. Verifique custos e perdas. ":"";
 if(b.closed_samples<3)return `${costWarning}Amostra inicial: aguarde pelo menos 3 pneus descartados com km para comparar durabilidade.`;
 const peers=all.filter(p=>p.size===b.size&&p.road_use===b.road_use&&p.closed_samples>=3&&p.closed_avg_km!==null);
 if(peers.length<2)return `${costWarning}Já há vidas encerradas; falta outra marca/modelo com amostra na mesma aplicação para comparar.`;
 const best=Math.max(...peers.map(p=>Number(p.closed_avg_km)));
 const costPeers=peers.filter(p=>p.cost_per_km!==null&&Number(p.cost_per_km)>0);
 const lowest=costPeers.length?Math.min(...costPeers.map(p=>Number(p.cost_per_km))):null;
 return `${costWarning}${Number(b.closed_avg_km)===best?"Maior média de km até descarte neste grupo.":`${Math.round((1-Number(b.closed_avg_km)/best)*100)}% abaixo da maior média de km deste grupo.`} ${lowest!==null&&Number(b.cost_per_km)===lowest?"Menor custo/km registrado entre os grupos comparáveis.":"Confira o custo/km e os motivos das perdas antes da próxima compra."}`;
}
export default function TireReports({onOpen}:{onOpen:(id:string)=>void}) {
 const {access}=usePlanAccess();
 const advanced=!!access.features.advanced_reports;
 const [data,setData]=useState<Result|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[query,setQuery]=useState("");
 const [metric,setMetric]=useState("cost");
 const [targetApplication, setTargetApplication] = useState("");
 const [targetText, setTargetText] = useState("");
 const target = Number(targetText.replace(",", "."));
 const validTarget = targetApplication !== "" && Number.isFinite(target) && target > 0;
 const applications = Array.from(new Map((data?.brands ?? [])
   .filter((brand) => brand.cost_per_km !== null)
   .map((brand) => [application(brand), `${brand.size} · ${roadNames[brand.road_use] || brand.road_use}`])).entries());
 const request=useRef(0);
 const rankedBrands=[...(data?.brands||[])].sort((a,b)=>a.size.localeCompare(b.size)||a.road_use.localeCompare(b.road_use)||(metric==="cost"?(a.cost_samples>=3&&a.cost_per_km?Number(a.cost_per_km):Infinity)-(b.cost_samples>=3&&b.cost_per_km?Number(b.cost_per_km):Infinity):(b.closed_samples>=3?Number(b.closed_avg_km): -1)-(a.closed_samples>=3?Number(a.closed_avg_km): -1))||a.brand.localeCompare(b.brand));
 async function load(q:string,append=false){const id=++request.current;setBusy(true);setError("");try{const out:Result=await api(`tire-reports?${q}`);if(id===request.current){if(!append)setQuery(q);setData(old=>append&&old?{...out,events:[...old.events,...out.events]}:out)}}catch(e){if(id===request.current)setError((e as Error).message)}finally{if(id===request.current)setBusy(false)}}
 useEffect(()=>{setData(null);setQuery("");void load("");return()=>{++request.current}},[access.plan_id,advanced]);
 function filter(e:FormEvent<HTMLFormElement>){e.preventDefault();const q=new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string,string>).toString();void load(q)}
 return <div className="tire-reports"><section className="surface reports-section"><h2>Descartes, recapagens e retiradas</h2>{!advanced&&<><p>Relatório essencial: até 50 ocorrências recentes por tipo. O histórico individual de cada pneu permanece disponível na ficha.</p><UpgradeNotice feature="advanced_reports"/></>}<form className="report-filters" onSubmit={filter}><label>De<input type="date" name="from" disabled={!advanced}/></label><label>Até<input type="date" name="to" disabled={!advanced}/></label><label>Código do pneu<input name="code" maxLength={100} disabled={!advanced} /></label><label>Placa<input name="plate" maxLength={8} placeholder="ABC1D23" disabled={!advanced} /></label><label>Ocorrência<select aria-label="Ocorrência" name="kind"><option value="">Todas</option><option value="DISCARD">Descartados / perda de carcaça</option><option value="RECAP_SEND">Enviados à recapagem</option><option value="RECAP_RETURN">Recapados</option><option value="REMOVE">Retirados</option></select></label><button className="button" disabled={busy}>Filtrar</button></form><p>Datas no horário de São Paulo. Para ocorrências no estoque, a placa exibida é a última vinculada ao pneu, quando disponível.</p>{error&&<p className="error" role="alert">{error}</p>}{busy&&<p role="status">Carregando relatórios…</p>}
 {data && <TireReportExport key={query} events={data.events} next={data.next_cursor} query={query} busy={busy} />}
 <div className="table-wrap"><table><thead><tr><th>Pneu</th><th>Data / ocorrência</th><th>Vida / km</th><th>Fornecedor / custo</th><th>Histórico</th></tr></thead><tbody>{data?.events.map(e=><tr key={e.id}><td>{e.code}<small>{e.brand} · {e.size}</small></td><td>{reportDate(e.created_at)}<small>{reportOccurrence(e)}</small>{e.plate && <small>{e.plate}{e.plate_inferred ? " · última placa" : ""}</small>}</td><td>{e.life_number?`${e.life_number}ª vida`:"Vida não informada"}<small>{n(e.tracked_km)} km totais</small></td><td>{e.supplier||"—"}<small>{money(e.cost_cents/100)}</small></td><td><button className="table-link" onClick={()=>onOpen(e.tire_id)}>Abrir ficha</button></td></tr>)}</tbody></table></div>{data&&!data.events.length&&<p>Nenhuma ocorrência neste período.</p>}{data?.next_cursor&&<button className="button outline" disabled={busy} onClick={()=>void load(`${query}&before=${data.next_cursor}`,true)}>Carregar mais ocorrências</button>}
 {data?.events.filter(e=>e.removal_report).map(e=><details key={e.id}><summary>Laudo · {e.code} · {reportDate(e.created_at)}</summary><RemovalReportView report={e.removal_report!} id={e.id} code={e.code} km={e.tracked_km} date={e.created_at} actor={e.actor_name} vehicle={e.plate}/></details>)}</section>
 {data?.can_compare_brands&&access.features.brand_analytics?<section className="surface reports-section"><h2>Ranking de marcas e modelos</h2><label>Ordenar dentro da mesma medida e via<select value={metric} onChange={e=>setMetric(e.target.value)}><option value="cost">Menor CPK · melhor economia</option><option value="life">Maior durabilidade até descarte</option></select></label><p>Grupos com menos de 3 pneus elegíveis (CPK) ou 3 vidas encerradas (durabilidade) ficam sem classificação.</p><p>Visão atual de toda a frota, independente do filtro de ocorrências. Compare a mesma medida e tipo de via. A média de vida encerrada considera apenas pneus descartados com km registrados; pneus em uso ainda não completaram a vida útil.</p><p>O custo por km divide o total de aquisição e serviços registrados pela quilometragem da mesma amostra. Entram pneus com custo de aquisição, aplicação informada e sem recapagens anteriores ao cadastro. Descartes com custo registrado entram no total do grupo mesmo quando o pneu não chegou a rodar.</p>
 <div className="report-filters">
   <label>Medida e via para a meta
     <select value={targetApplication} onChange={(event) => { setTargetApplication(event.target.value); setTargetText(""); }}>
       <option value="">Selecione uma aplicação</option>
       {applications.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
     </select>
   </label>
   <label>Meta de custo (R$/km)
     <input type="text" inputMode="decimal" placeholder="Ex.: 0,085" value={targetText} disabled={!targetApplication} onChange={(event) => setTargetText(event.target.value)} />
   </label>
 </div>
 {targetText && !validTarget && <p role="status">Informe uma meta de custo positiva.</p>}
 {validTarget && <p>Impacto estimado na rodagem registrada: meta por km × km da amostra, menos o custo registrado. O resultado mede a diferença em relação à meta de custo.</p>}<div className="table-wrap"><table><thead><tr><th>Marca / modelo</th><th>Aplicação</th><th>Amostra</th><th>Média até descarte</th><th>Custo/km rastreado</th>{validTarget && <th>Impacto frente à meta</th>}<th>Recapagens / perdas</th><th>Feedback</th></tr></thead><tbody>{rankedBrands.map((b)=><tr key={JSON.stringify([b.brand,b.model,b.size,b.road_use])}><td>{(metric==="cost"?b.cost_samples>=3&&!!b.cost_per_km:b.closed_samples>=3)?`${rankedBrands.filter(p=>p.size===b.size&&p.road_use===b.road_use).indexOf(b)+1}º · `:"Sem classificação · "}{b.brand}<small>{b.model||"Modelo não informado"}</small></td><td>{b.size}<small>{roadNames[b.road_use]||b.road_use}</small></td><td>{b.tires} pneus<small>{b.closed} descartados · {b.cost_samples} no CPK</small><small>{n(b.tracked_km)} km rastreados</small></td><td>{b.closed_avg_km===null?"Sem vida encerrada com km":`${n(b.closed_avg_km)} km`}</td><td>{b.cost_per_km===null?"Dados insuficientes":money(b.cost_per_km)}
 {b.comparable_km !== null && <small>{n(b.comparable_km)} km · {netMoney(b.comparable_cost ?? 0)} na amostra</small>}</td>
 {validTarget && <td>{application(b) === targetApplication
   ? b.cost_samples >= 3 ? costVariance(b.comparable_km, b.comparable_cost, target) : "Amostra abaixo de 3 pneus"
   : "—"}</td>}<td>{b.retreads} recapagens<small>{b.carcass_losses} carcaças perdidas · {b.bursts} estouros</small></td><td className="report-feedback">{feedback(b,data?.brands||[])}{b.unknown_entry>0&&<small>Há pneus com vidas anteriores sem rastreamento.</small>}</td></tr>)}</tbody></table></div>{data&&!data.brands.length&&<p>Cadastre pneus e registre a operação para começar a comparar as marcas.</p>}<h3>Ranking individual de pneus por menor CPK</h3><p>Classificação por medida e via, com pelo menos 1.000 km rastreados, custo positivo e sem recapagens anteriores ao cadastro. Pneus em uso têm CPK provisório. Exibimos até 100 pneus; cargas, eixos e condições diferentes exigem avaliação antes de comprar.</p><div className="table-wrap"><table><thead><tr><th>Posição no grupo</th><th>Pneu / marca</th><th>Medida / via</th><th>Km rastreados</th><th>CPK</th>{validTarget && <th>Impacto frente à meta</th>}<th>Ficha</th></tr></thead><tbody>{data?.ranking?.map(t=><tr key={t.id}><td>{t.rank}º</td><td>{t.code}<small>{t.brand} · {t.state==="DESCARTADO"?"Vida encerrada":"Provisório"}</small></td><td>{t.size}<small>{roadNames[t.road_use]}</small></td><td>{n(t.km)} km</td><td>{money(t.cost_per_km)}<small>{netMoney(t.cost)} registrados</small></td>
 {validTarget && <td>{application(t) === targetApplication ? costVariance(t.km, t.cost, target) : "—"}</td>}<td><button className="table-link" onClick={()=>onOpen(t.id)}>Abrir ficha</button></td></tr>)}</tbody></table></div>{!data?.ranking?.length&&<p>Ainda não há pneus com os dados mínimos para classificação.</p>}</section>:<UpgradeNotice feature="brand_analytics"/>}</div>;
}
