-- =====================================================================
-- Il dipendente può modificare i propri dati di fatturazione e bancari
-- (solo quelli: contratto, compenso e note restano riservati all'admin).
-- Eseguire una volta nel SQL Editor. Rieseguibile.
-- =====================================================================

-- Traccia dell'ultima modifica fatta dal dipendente (visibile all'admin nella scheda)
alter table public.employee_pay add column if not exists billing_self_updated_at timestamptz;

create or replace function public.update_my_billing(
  p_billing_name    text,
  p_billing_email   text,
  p_billing_address text,
  p_tax_id          text,
  p_bank_holder     text,
  p_bank_name       text,
  p_iban            text,
  p_bic_swift       text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_iban  text := upper(regexp_replace(coalesce(p_iban, ''), '\s', '', 'g'));
  v_email text := btrim(coalesce(p_billing_email, ''));
begin
  if auth.uid() is null then
    raise exception 'Accesso richiesto';
  end if;
  if not exists (select 1 from public.profiles
                  where id = auth.uid() and status = 'active' and invoicing_enabled) then
    raise exception 'La fatturazione non e'' attiva per il tuo account';
  end if;
  if v_email <> '' and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Email per le fatture non valida';
  end if;
  if v_iban <> '' and v_iban !~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$' then
    raise exception 'IBAN non valido';
  end if;
  if length(coalesce(p_billing_name,'')) > 200 or length(coalesce(p_billing_address,'')) > 500
     or length(coalesce(p_tax_id,'')) > 40 or length(coalesce(p_bank_holder,'')) > 200
     or length(coalesce(p_bank_name,'')) > 200 or length(coalesce(p_bic_swift,'')) > 20 then
    raise exception 'Uno dei campi e'' troppo lungo';
  end if;

  insert into public.employee_pay as ep (employee_id, billing_name, billing_email, billing_address, tax_id,
                                         bank_holder, bank_name, iban, bic_swift, billing_self_updated_at, updated_at)
  values (auth.uid(), btrim(coalesce(p_billing_name,'')), v_email, btrim(coalesce(p_billing_address,'')),
          upper(btrim(coalesce(p_tax_id,''))), btrim(coalesce(p_bank_holder,'')), btrim(coalesce(p_bank_name,'')),
          v_iban, upper(btrim(coalesce(p_bic_swift,''))), now(), now())
  on conflict (employee_id) do update set
    billing_name            = excluded.billing_name,
    billing_email           = excluded.billing_email,
    billing_address         = excluded.billing_address,
    tax_id                  = excluded.tax_id,
    bank_holder             = excluded.bank_holder,
    bank_name               = excluded.bank_name,
    iban                    = excluded.iban,
    bic_swift               = excluded.bic_swift,
    billing_self_updated_at = now(),
    updated_at              = now();
end;
$$;

revoke all on function public.update_my_billing(text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.update_my_billing(text,text,text,text,text,text,text,text) to authenticated;
