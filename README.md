# Administração do Clube Nísia Floresta

Painel privado em Next.js, TypeScript e Supabase.

Variáveis de ambiente (veja `.env.example`):
- `NEXT_PUBLIC_SUPABASE_URL`: endereço do projeto no Supabase
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: chave publicável (começa com `sb_publishable_`)

A chave `secret` (ou `service_role`) do Supabase nunca é usada neste projeto.
O arquivo do banco (`banco_nisia.sql`) tem contatos e não deve ir para o GitHub.
