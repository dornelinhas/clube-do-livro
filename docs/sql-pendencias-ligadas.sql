-- Melhorias do painel, 21/12/2026.
-- Rode uma vez no SQL Editor do Supabase para ligar cada pendência
-- a um convidado ou a uma parceria. Não apaga nem muda dado existente.
-- Sem rodar este arquivo, o painel continua funcionando e usa o nome
-- em person_or_org para achar a pessoa quando ele bate exatamente.

alter table public.tasks
  add column if not exists guest_id uuid references public.guests (id) on delete set null,
  add column if not exists partnership_id uuid references public.partnerships (id) on delete set null;

create index if not exists tasks_guest_id_idx on public.tasks (guest_id);
create index if not exists tasks_partnership_id_idx on public.tasks (partnership_id);
