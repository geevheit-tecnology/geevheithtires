import LegalDocument from "../../components/legal-document";

export const metadata = { title: "Política de Reembolso | GeevheitTire" };

export default function RefundPage() {
  return <LegalDocument title="Política de Reembolso">
    <section><h2>Direito de arrependimento</h2><p>Nas contratações em que se aplica o art. 49 do Código de Defesa do Consumidor, o consumidor pode exercer o direito de arrependimento em até sete dias, contados conforme o artigo.</p><a href="https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm#art49">Código de Defesa do Consumidor, art. 49</a></section>
    <section><h2>Como solicitar</h2><p>Abra um chamado no Suporte do painel ou escreva para [E-MAIL]. Informe a referência da fatura, evitando enviar senhas ou dados bancários pelo chamado.</p></section>
    <section><h2>Acompanhamento</h2><p>A solicitação pode ser acompanhada pelo mesmo canal. A equipe deve confirmar o recebimento e informar o andamento do cancelamento ou da devolução conforme as condições aplicáveis.</p></section>
  </LegalDocument>;
}
