-- Impostazioni del portale modificabili dagli admin (es. promemoria fatture on/off)
create table if not exists public.app_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null
);

alter table public.app_settings enable row level security;

drop policy if exists "app_settings_admin_select" on public.app_settings;
create policy "app_settings_admin_select" on public.app_settings
  for select to authenticated using ( public.is_admin() );

drop policy if exists "app_settings_admin_insert" on public.app_settings;
create policy "app_settings_admin_insert" on public.app_settings
  for insert to authenticated with check ( public.is_admin() );

drop policy if exists "app_settings_admin_update" on public.app_settings;
create policy "app_settings_admin_update" on public.app_settings
  for update to authenticated using ( public.is_admin() ) with check ( public.is_admin() );

-- Promemoria fatture (25 del mese) e solleciti (3 del mese): disattivati finché l'admin non li attiva
insert into public.app_settings (key, value) values ('invoice_reminders', 'false'::jsonb)
on conflict (key) do nothing;
