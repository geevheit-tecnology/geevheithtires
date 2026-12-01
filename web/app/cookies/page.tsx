import LegalDocument from "../../components/legal-document";

export const metadata = { title: "Política de Cookies | GeevheitTire" };

export default function CookiesPage() {
  return <LegalDocument title="Política de Cookies">
    <section><h2>Essenciais</h2><p>O GeevheitTire usa cookies de sessão para identificar sua conta e proteger o acesso. O navegador também armazena preferências e dados para operações offline do painel. Em dispositivo compartilhado, saia da sua conta ao terminar.</p></section>
    <section><h2>Desempenho e publicidade</h2><p>O aviso atual abrange o uso essencial pelo GeevheitTire. Qualquer uso futuro para análise de desempenho ou publicidade deverá ser descrito aqui e disponibilizado com controles de escolha antes de ser ativado.</p></section>
    <section><h2>Como controlar</h2><p>Você pode limpar cookies e dados do site nas configurações do navegador. Envie inspeções pendentes antes de limpar os dados locais, para evitar a perda de registros ainda não sincronizados.</p></section>
  </LegalDocument>;
}
