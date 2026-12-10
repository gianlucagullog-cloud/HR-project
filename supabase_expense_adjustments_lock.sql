-- =====================================================================
-- Totale da rimborsare: solo l'HR (admin) può impostarlo a mano.
-- Il dipendente può solo leggere la propria rettifica; le sue spese le
-- inserisce o le annulla in expense_claims.
-- Eseguire una volta nel SQL Editor di Supabase. Rieseguibile.
-- =====================================================================

create table if not exists public.expense_adjustments (
  employee_id    uuid primary key references public.profiles(id) on delete cascade,
  offset_amount  numeric(10,2) not null default 0,
  updated_at     timestamptz not null default now(),
  updated_by     uuid references public.profiles(id) on delete set null
);

alter table public.expense_adjustments enable row level security;

-- Toglie tutte le regole esistenti sulla tabella, poi rimette solo quelle giuste
do $$
declare r record;
begin
  for r in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'expense_adjustments' loop
    execute format('drop policy %I on public.expense_adjustments', r.policyname);
  end loop;
end $$;

create policy "expense_adjustments_admin_all"
  on public.expense_adjustments for all
  to authenticated
  using ( public.is_admin() )
  with check ( public.is_admin() );

create policy "expense_adjustments_select_own"
  on public.expense_adjustments for select
  to authenticated
  using ( employee_id = auth.uid() );


-- Nota: su expense_claims il dipendente ha già solo inserimento, lettura e
-- cancellazione delle proprie spese (nessuna modifica): vedi supabase_expenses.sql
