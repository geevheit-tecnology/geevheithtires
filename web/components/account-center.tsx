"use client";
import {FormEvent,useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {api} from "./api";
import { downloadText } from "./download-text";
import {neonClient,neonEnabled} from "./neon-client";
type Account={company_name:string;cnpj:string;owner:boolean;protected_admin:boolean;open_invoices:boolean};
export default function AccountCenter(){const router=useRouter();const [data,setData]=useState<Account|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);const lock=useRef(false);
 useEffect(()=>{api("account").then(setData).catch(e=>setError(e.message))},[]);
 async function exportProfile() {
   if (lock.current) return;
   lock.current = true;
   setError("");
   setBusy(true);
   try {
     const data = await api("account/export");
     downloadText("geevheittire-perfil.json", JSON.stringify(data, null, 2), "application/json");
   } catch (e) {
     setError((e as Error).message);
   } finally {
     lock.current = false;
     setBusy(false);
   }
 }
 async function close(e:FormEvent<HTMLFormElement>){e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError("");try{await api("account/close",Object.fromEntries(new FormData(e.currentTarget)));try{await api("auth/logout",{})}catch{};if(neonEnabled)await neonClient.signOut().catch(()=>{});router.replace("/login?closed=1");router.refresh()}catch(e){setError((e as Error).message);lock.current=false;setBusy(false)}}
 return <section className="surface management-section"><h2>Minha conta</h2>{error&&<p className="error" role="alert">{error}</p>}{!data?<p>Carregando conta…</p>:<><p>{data.company_name} · CNPJ {data.cnpj}</p><button type="button" className="button secondary" disabled={busy} onClick={() => void exportProfile()}>Exportar dados do meu perfil</button><div className="closure-warning"><h3>Encerrar {data.owner?"conta e empresa":"minha conta"}</h3><p>{data.owner?"O acesso de todos os usuários desta empresa será encerrado. Histórico de pneus, registros operacionais e auditoria ficarão arquivados; não serão apagados definitivamente por esta opção.":"Seu acesso será encerrado e suas sessões serão revogadas. Os registros que você criou continuarão no histórico da empresa."}</p><p>Esta ação não gera cobranças nem registra cancelamento de faturas pendentes.</p></div>{data.protected_admin?<p className="info">Contas administrativas da plataforma não podem ser encerradas por este fluxo.</p>:data.owner&&data.open_invoices?<p className="info">Existem faturas em aberto. Abra um chamado para regularizar ou cancelar essas faturas antes de encerrar a empresa.</p>:<form onSubmit={close}><fieldset className="plain-fields" disabled={busy}><label>{data.owner?`Digite o CNPJ ${data.cnpj} para confirmar`:'Digite ENCERRAR MINHA CONTA para confirmar'}<input name="confirmation" autoComplete="off" required/></label><label>Senha atual<input name="password" type="password" autoComplete="current-password" minLength={10} maxLength={128} required/></label><label className="checkbox"><input type="checkbox" required/>Entendi o alcance do encerramento e confirmo esta solicitação.</label><button className="button danger" disabled={busy}>{busy?"Encerrando…":"Confirmar encerramento"}</button></fieldset></form>}</>}</section>
}
