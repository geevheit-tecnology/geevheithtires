import LegalDocument from "../../components/legal-document";
export const metadata = { title: "Termos de Uso | GeevheitTire" };
export default function TermsPage() {
  return <LegalDocument title="Termos de Uso">
    <section><h2>Serviço e avaliação</h2><p>O GeevheitTire oferece ferramentas de gestão de pneus, veículos e inspeções. O cadastro inicia um período de avaliação gratuita conforme o prazo e os limites vigentes exibidos na plataforma e no painel administrativo. Recursos identificados como roadmap ainda não estão disponíveis.</p></section>
    <section><h2>Conta e responsabilidades</h2><p>Cada pessoa deve utilizar seu próprio acesso. O proprietário da empresa administra os convites e os perfis da equipe. As informações e inspeções registradas devem refletir a operação real. Os alertas do sistema apoiam a gestão; decisões de segurança operacional exigem avaliação técnica adequada.</p></section>
    <section><h2>Planos e pagamentos</h2><p>A disponibilidade de contratação e os limites constam em Plano e cobrança. As mensalidades são pagas por Pix ou pelo link do gateway, conforme a opção disponível no painel. Para renovar, é necessário pagar a nova cobrança. Não informe dados de cartão diretamente no GeevheitTire. Condições de contratação recorrente, cancelamento, reembolso e atendimento precisam ser definidas e revisadas antes da oferta comercial.</p></section>
    <section><h2>Encerramento e suporte</h2><p>Após o vencimento da avaliação ou do período pago, o acesso pode ficar limitado à consulta. Em Minha conta, você pode exportar os dados cadastrais do próprio perfil e solicitar o encerramento. Para dúvidas sobre retenção, eliminação ou cobranças, use o Suporte do painel.</p></section>
    <section><h2>Identificação do fornecedor</h2><p>Pendente de preenchimento pelo responsável: razão social, CNPJ, endereço, contato, condições de disponibilidade e versão final deste documento.</p></section>
  </LegalDocument>;
}
