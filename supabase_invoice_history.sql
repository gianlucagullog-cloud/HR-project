-- =====================================================================
-- Storico fatture visibile al dipendente: disattivato di default,
-- lo attiva l'admin dalla scheda dipendente ("Funzioni attive").
-- Eseguire una volta nel SQL Editor (dopo supabase_modules_notifications.sql). Rieseguibile.
-- =====================================================================

alter table public.profiles add column if not exists invoice_history_enabled boolean not null default false;

-- Solo l'admin può cambiare ruolo, stato, quota, email e funzioni attive
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role                    is distinct from old.role
    or new.status                  is distinct from old.status
    or new.annual_quota            is distinct from old.annual_quota
    or new.email                   is distinct from old.email
    or new.id                      is distinct from old.id
    or new.invoicing_enabled       is distinct from old.invoicing_enabled
    or new.expenses_enabled        is distinct from old.expenses_enabled
    or new.email_notifications     is distinct from old.email_notifications
    or new.invoice_history_enabled is distinct from old.invoice_history_enabled then
      raise exception 'Solo un admin puo'' modificare ruolo, stato, quota, email o funzioni attive';
    end if;
  end if;
  return new;
end;
$$;
