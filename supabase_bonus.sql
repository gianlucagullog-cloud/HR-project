-- Voce "Bonus extra" in fattura, con mese di riferimento
-- Esegui nel SQL Editor di Supabase. E' idempotente.

-- Rimuove il vecchio controllo sui tipi di voce (qualunque sia il suo nome) e lo ricrea con 'Bonus'
do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.payslip_items'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table public.payslip_items drop constraint %I', c);
  end loop;
end $$;

alter table public.payslip_items
  add constraint payslip_items_kind_check check (kind in ('Ferie pagate', 'Rimborso', 'Bonus'));

-- Mese a cui si riferisce il bonus (può essere diverso dal mese della fattura)
alter table public.payslip_items
  add column if not exists ref_month date check (ref_month is null or extract(day from ref_month) = 1);
