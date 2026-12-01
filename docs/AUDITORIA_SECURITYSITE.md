# Auditoria de prontidão comercial

Escopo local do GeevheitTire em 30/11/2026. Next.js e React, API Go, Neon Auth e PostgreSQL, Pix manual e integração opcional com Asaas. O repositório define projetos Vercel para web e API. Estados de fornecedores e produção exigem evidência própria. Os estados da tabela descrevem a linha de base anterior às correções desta etapa.

| Nº | Controle | Estado | Evidência e risco |
|---|---|---|---|
| 1 | Autenticação | ⚠️ Parcial | `api/internal/server/main.go`, `web/lib/neon-auth.ts` e rota de recuperação. Confirmar entrega real de e-mail, recuperação e MFA. |
| 2 | Acesso e tenants | ✅ Ok | `api/migrations/000003_auth_scope.up.sql`, políticas e escopo por empresa no servidor. Revalidar com dois tenants no ambiente publicado. |
| 3 | Criptografia em repouso | ⚠️ Parcial | `docs/NEON.md`. Confirmar configuração, região, acesso e cobertura de backups no fornecedor. |
| 4 | HTTPS e cookies | ⚠️ Parcial | `web/next.config.ts` configura HSTS. Confirmar cabeçalhos e flags de sessão no domínio publicado. |
| 5 | Hash de senha | ✅ Ok | `api/internal/server/main.go` usa Argon2id para credenciais próprias. Verificar política do provedor gerenciado. |
| 6 | Injeção SQL | ✅ Ok | Consultas revisadas em `main.go`, `account.go`, `billing.go` e `billing_pix.go` usam parâmetros e seleções por mapa. |
| 7 | XSS e CSRF | ⚠️ Parcial | `web/next.config.ts` fornece CSP com scripts inline e `request_security_test.go` cobre fronteiras de requisição. Reduzir permissões da CSP com validação do Next. |
| 8 | Limite de requisições | ⚠️ Parcial | `main.go` e `000017_shared_auth_quota.up.sql` limitam fluxos selecionados. Cobertura distribuída das demais rotas precisa ser demonstrada. |
| 9 | Proteção de API | ⚠️ Parcial | Grupos autenticados, validação e limite de corpo em `main.go`. Confirmar rotas públicas, CORS e escopo no domínio publicado. |
| 10 | Dependências | ⚠️ Parcial | `.github/workflows/quality.yml` prevê auditoria npm, Go e segredos. Exigir execução atual bem-sucedida. |
| 11 | Privacidade | ⚠️ Parcial | `web/app/privacidade/page.tsx` contém rascunho pendente de aprovação. |
| 12 | Bases legais | ❌ Ausente | A página de privacidade registra a pendência. Inventariar finalidades e bases por operação com o responsável. |
| 13 | Minimização | ⚠️ Parcial | `main.go` omite foto integral na listagem, mas `panel.tsx` armazena snapshot offline. Rever necessidade e prazo por grupo de dados. |
| 14 | Finalidades | ⚠️ Parcial | Rascunho em `privacidade/page.tsx`. Validar uso, destinatários e retenção por finalidade. |
| 15 | Consentimento | ⚠️ Parcial | Cadastro e avisos legais existentes. Falta demonstrar registro versionado e revogação para tratamentos que dependam de consentimento. |
| 16 | Cookies | ❌ Ausente | `privacidade/page.tsx` menciona cookies. Faltava página e aviso dedicados. |
| 17 | Direitos do titular | ⚠️ Parcial | `account-center.tsx` e suporte oferecem acesso à conta, encerramento e contato. Faltava exportação própria. |
| 18 | Exclusão | ⚠️ Parcial | `account.go` encerra o acesso e arquiva registros. Remoção definitiva exige política aprovada e tratamento de dependências legais e financeiras. |
| 19 | Retenção | ⚠️ Parcial | `maintenance.go` executa rotinas operacionais. Falta política de retenção e descarte por categoria e provedor. |
| 20 | Operadores | ❌ Ausente | `docs/DEPLOY.md` lista serviços técnicos. Contratos, instruções e subprocessadores não foram apresentados. |
| 21 | Termos e aceite | ⚠️ Parcial | `web/app/termos/page.tsx` existe. Confirmar aceite versionado e texto aprovado. |
| 22 | Preços | ✅ Ok | `landing.tsx` e `billing-panel.tsx` exibem planos e preços. Validar valores e condições com o catálogo publicado. |
| 23 | Recibos e avisos | ⚠️ Parcial | Painel mostra faturas. Não há evidência de entrega de recibo e aviso de vencimento por e-mail. |
| 24 | Cancelamento | ⚠️ Parcial | `account.go` oferece encerramento com restrições. Falta fluxo dedicado de cancelamento e tratamento de faturas abertas. |
| 25 | Reembolso | ⚠️ Parcial | `000007_billing_platform.up.sql` concilia reembolso do Asaas. Faltavam política e fluxo de solicitação validado. |
| 26 | Fornecedor | ❌ Ausente | `landing.tsx` tinha marca e crédito, sem identificação formal completa. |
| 27 | Publicidade | ⚠️ Parcial | `landing.tsx` apresenta planos e funcionalidades. Conferir promessas comerciais sobre operação offline, AR e recursos planejados. |
| 28 | Depoimentos | ⚠️ Parcial | Conferir conteúdo promocional e comprovação de autorização para qualquer depoimento publicado. |
| 29 | Licenças | ⚠️ Parcial | `web/package-lock.json` e `api/go.mod` inventariam dependências. Falta revisão de licenças e origem de imagens/fontes para distribuição. |
| 30 | IA | ⚠️ Parcial | `tire-viewer-360-ar.tsx` constrói a geometria e usa a imagem como textura. Validar descrições de automações e inventário de fornecedores antes de anunciar IA. |
| 31 | Backups | ⚠️ Parcial | `docs/DEPLOY.md` exige restore. Falta evidência de restauração isolada e mensuração de recuperação. |
| 32 | Logs | ⚠️ Parcial | Eventos de auditoria em `account.go` registram escopo. Revisar logs de produção e redaction por provedor. |
| 33 | Monitoramento | ⚠️ Parcial | Saúde e rotinas operacionais em `main.go` e `maintenance.go`. Alertas externos e responsáveis sem evidência. |
| 34 | Incidentes | ❌ Ausente | A documentação de deploy não dispõe de runbook dedicado de resposta. |
| 35 | Comunicação de incidentes | ❌ Ausente | Falta procedimento com responsável, registro e avaliação de comunicação. |
| 36 | Testes de segurança | ✅ Ok | `request_security_test.go`, `auth_test.go` e workflows trazem cobertura local/CI. Homologar em ambiente segregado. |
| 37 | Revisão de código | ⚠️ Parcial | Workflows para PR. Confirmar proteção de branch e exigência de revisão no GitHub. |
| 38 | Administração | ⚠️ Parcial | `platformOK` em `billing.go` verifica identidade administrativa. Exigência de MFA administrativo não foi demonstrada. |
| 39 | Vulnerabilidades | ⚠️ Parcial | `quality.yml` automatiza verificações. Falta controle de prazos, triagem e evidência verde atual. |
| 40 | Conformidade periódica | ❌ Ausente | Falta calendário, dono e arquivo de evidências de revisão. |

## Entregas desta etapa

- Políticas de cookies e reembolso, aviso de cookies essenciais e identificação do fornecedor com placeholders. Termos e privacidade descrevem os fluxos disponíveis.
- Exportação em JSON dos campos cadastrais do próprio usuário em Minha conta. A consulta exige sessão e filtra simultaneamente pelo usuário e pela empresa. O fluxo atual de encerramento continua disponível e arquiva registros.
- Download de comprovante sem valor fiscal em faturas pagas e acesso ao suporte para solicitar cancelamento ou reembolso em Plano e cobrança.
- Revisão de Asaas. O webhook verifica o token documentado em `asaas-access-token`, consulta o pagamento diretamente no gateway e concilia de forma idempotente. O banco trata vencimento, exclusão de fatura, estorno e contestação. Executar homologação com o ambiente escolhido antes de habilitar cobrança. O fluxo de suporte registra solicitações. Operação automática de reembolso, cancelamento de cobrança pelo cliente e aviso por e-mail continuam pendentes.
- Procedimento inicial de incidentes e revisão periódica descritos abaixo.

## Validação local

- A build de produção do Next.js passou com TypeScript e gerou as rotas de Termos, Privacidade, Cookies e Reembolso.
- As 21 migrações foram aplicadas em PostgreSQL 17 descartável. A suíte Go passou, incluindo isolamento da exportação entre contas de empresas distintas, revogação após encerramento e fluxos simulados de cobrança. O teste de concorrência da baixa passou após usar a data de São Paulo, igual à regra de negócio.
- A auditoria npm das dependências de produção retornou zero vulnerabilidades na consulta desta etapa. As verificações locais cobrem código e banco isolado. Homologação do gateway, envio de e-mail e configuração publicada permanecem pendentes.

## Resposta a incidentes

1. Registrar data e hora de detecção, relator, sistemas envolvidos e responsável pelo atendimento. Preservar logs e evidências com acesso restrito. Usar identificadores internos e evitar copiar dados pessoais desnecessários.
2. Triar o alcance e conter o impacto. Avaliar revogação de sessões, rotação de credenciais, bloqueio de acessos e preservação de backups. Registrar decisões e horários.
3. Identificar dados e titulares afetados, provável impacto e a data de ciência pelo controlador. Encaminhar imediatamente ao responsável por privacidade. Em caso de risco ou dano relevante, avaliar e executar comunicação à ANPD e aos titulares conforme prazo aplicável. A referência geral da Resolução 15/2024 é de três dias úteis, sujeita às hipóteses legais aplicáveis.
4. Documentar a mensagem, confirmação de entrega, eventual complementação e medidas adotadas. Restaurar de fonte confiável, validar identidade e isolamento entre empresas e registrar ações preventivas.
5. Designar um titular e um suplente para segurança, privacidade e cobrança. A cada mês, revisar auditorias e alertas. A cada trimestre, exercitar restauração, revisar acessos e conferir este checklist. Registrar responsável, evidência, resultado e prazo para cada desvio.

## Pronto para ir ao ar

- [x] Baseline dos 40 controles registrada.
- [x] Rascunhos legais, aviso de cookies, exportação cadastral e comprovante disponíveis no código local.
- [ ] Preencher razão social, CNPJ, endereço e e-mail oficial. Aprovar termos, privacidade, cookies e reembolso com revisão jurídica.
- [ ] Validar bases legais, aceite versionado, contratos de operadores, transferência internacional, prazos de retenção e exclusão definitiva. Aprovar a abrangência da exportação.
- [ ] Definir meio de pagamento comercial, janela e atendimento de cancelamento e reembolso. Configurar e homologar aviso de vencimento por e-mail e cancelamento junto ao meio de pagamento escolhido.
- [ ] Homologar cobrança, vencimento/falha, pagamento, recibo, encerramento e reembolso com contas de teste. Exercitar entrega e recuperação de e-mail.
- [ ] Confirmar segunda etapa para administradores, isolamento publicado, cookies/cabeçalhos, CI verde, regras de revisão e cobertura de dependências e segredos. Tratar achados anteriores sob o protocolo de `security.md`.
- [ ] Confirmar backups, restaurar em ambiente isolado, configurar alertas e nomear responsáveis pelo atendimento e resposta a incidentes.

## Referências primárias

- [LGPD](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
- [CDC, art. 49](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm#art49)
- [Comunicação de incidentes da ANPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis)
- [Autenticação do webhook do Asaas](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook)
