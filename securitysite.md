Você é um engenheiro sênior de segurança e compliance (Brasil, LGPD, CDC). Audite meu SaaS e deixe-o pronto para produção com cobrança de assinaturas. Faça o seguinte, nesta ordem:

1) AUDITORIA
Analise todo o código e a infraestrutura e gere uma tabela com os 40 itens abaixo, marcando: ✅ Ok / ⚠️ Parcial / ❌ Ausente, com o arquivo/trecho relacionado e o risco.

SEGURANÇA E PROTEÇÃO
1. Autenticação segura (MFA opcional, sessões/tokens com expiração, recuperação de senha segura)
2. Controle de acesso (RBAC, isolamento entre usuários/tenants, checagem no backend)
3. Criptografia de dados sensíveis (em repouso)
4. HTTPS/TLS (forçar HTTPS, HSTS, cookies Secure/HttpOnly/SameSite)
5. Hashing de senhas (bcrypt/argon2)
6. SQL Injection (queries parametrizadas/ORM)
7. XSS/CSRF (sanitização, CSP, tokens CSRF)
8. Rate limiting (login, cadastro, APIs)
9. Proteção de APIs (validação de entrada, CORS restrito, autenticação em todas as rotas)
10. Auditoria de dependências (npm audit/pip audit, versões vulneráveis)

LGPD E PRIVACIDADE
11. Política de Privacidade
12. Bases legais documentadas
13. Minimização de dados (coletar só o necessário)
14. Finalidades documentadas
15. Gestão de consentimento
16. Política de Cookies (banner com essenciais/desempenho/publicidade)
17. Direitos dos titulares (acesso, correção, portabilidade)
18. Exclusão de dados (autoatendimento + remoção real)
19. Retenção de dados (prazos e rotina de limpeza)
20. Contratos com operadores (Stripe, hospedagem, e-mail, etc.)

CONSUMIDOR E NEGÓCIOS
21. Termos de Uso (com aceite registrado)
22. Transparência de preços
23. Cobranças transparentes (recibos, e-mail antes de renovar)
24. Cancelamento de assinatura fácil (autoatendimento, sem fricção)
25. Política de reembolso (7 dias, CDC)
26. Identificação do fornecedor (razão social, CNPJ, contato no rodapé)
27. Publicidade transparente
28. Depoimentos autênticos
29. Licenças de uso (bibliotecas, fontes, imagens)
30. Transparência sobre IA (avisar quando houver IA, limitações)

PRODUÇÃO E RESPONSABILIDADE
31. Backups automatizados (com teste de restauração)
32. Logs seguros (sem dados sensíveis/senhas/tokens)
33. Monitoramento de ameaças e erros (alertas)
34. Plano de resposta a incidentes
35. Notificação de incidentes (ANPD e titulares)
36. Testes de segurança
37. Revisão de código
38. Privilégios administrativos (menor privilégio, 2FA no admin)
39. Gestão de vulnerabilidades
40. Auditoria de conformidade (checklist periódico)

2) CORREÇÃO
Para cada item ⚠️ ou ❌, implemente a correção diretamente no código, priorizando: (a) falhas críticas de segurança (1–10), (b) cobrança/assinatura (21–25), (c) LGPD (11–20), (d) o restante.

3) PÁGINAS E TEXTOS
Crie as páginas: Termos de Uso, Política de Privacidade, Política de Cookies, Política de Reembolso, com rodapé contendo dados do fornecedor. Use placeholders [RAZÃO SOCIAL], [CNPJ], [E-MAIL] para eu preencher. Crie o banner de cookies e a tela de "Excluir minha conta / Exportar meus dados".

4) ASSINATURAS
Revise a integração de pagamento: webhooks com validação de assinatura, tratamento de falha de pagamento, cancelamento, reembolso, e-mail de aviso antes da renovação e recibos.

5) ENTREGA
- Liste tudo o que foi alterado.
- Gere um checklist final "Pronto para ir ao ar" com o que ainda depende de mim (ex.: textos jurídicos revisados por advogado, CNPJ, contratos com operadores, variáveis de ambiente).
- Não invente dados jurídicos; sinalize onde preciso de revisão de um profissional.

Antes de começar, me diga qual stack você identificou (framework, banco, gateway de pagamento, hospedagem) e confirme o plano