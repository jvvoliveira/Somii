create type public.income_allocation_type as enum (
  'NONE',
  'FULL',
  'FIXED',
  'PERCENTAGE'
);

create table public.incomes (
  id uuid primary key,
  workspace_id uuid not null,
  author_id uuid not null,
  description text not null check (length(btrim(description)) > 0),
  amount_in_cents bigint not null check (
    amount_in_cents between 1 and 9007199254740991
  ),
  expected_date date not null,
  received_date date,
  allocation_type public.income_allocation_type not null,
  allocation_amount_in_cents bigint,
  allocation_percentage numeric(5, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id),
  foreign key (workspace_id, author_id)
    references public.workspace_members (workspace_id, user_id)
    on delete restrict,
  constraint income_allocation_configuration check (
    (allocation_type in ('NONE', 'FULL')
      and allocation_amount_in_cents is null
      and allocation_percentage is null)
    or (allocation_type = 'FIXED'
      and allocation_amount_in_cents is not null
      and allocation_amount_in_cents between 0 and amount_in_cents
      and allocation_percentage is null)
    or (allocation_type = 'PERCENTAGE'
      and allocation_amount_in_cents is null
      and allocation_percentage is not null
      and allocation_percentage between 0 and 100)
  )
);
create index incomes_by_author on public.incomes (author_id, expected_date desc);

create table public.income_allocations (
  id uuid primary key default gen_random_uuid(),
  income_id uuid unique references public.incomes (id) on delete set null,
  workspace_id uuid not null,
  author_id uuid not null,
  description text,
  amount_in_cents bigint not null check (
    amount_in_cents between 1 and 9007199254740991
  ),
  expected_date date not null,
  received_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workspace_id, author_id)
    references public.workspace_members (workspace_id, user_id)
    on delete restrict
);
create index income_allocations_by_workspace
  on public.income_allocations (workspace_id, expected_date desc);

revoke all on public.incomes, public.income_allocations from public, anon, authenticated;
grant usage on type public.income_allocation_type to authenticated;
grant select (
  id,
  workspace_id,
  author_id,
  description,
  amount_in_cents,
  expected_date,
  received_date,
  allocation_type,
  allocation_amount_in_cents,
  allocation_percentage,
  created_at,
  updated_at
) on public.incomes to authenticated;
grant select (
  id,
  workspace_id,
  author_id,
  description,
  amount_in_cents,
  expected_date,
  received_date,
  created_at,
  updated_at
) on public.income_allocations to authenticated;

alter table public.incomes enable row level security;
alter table public.income_allocations enable row level security;
create policy read_own_incomes on public.incomes for select to authenticated
using (author_id = private.current_profile_id());
create policy read_accessible_income_allocations
  on public.income_allocations for select to authenticated
  using (private.can_read_workspace(workspace_id));

create function public.save_income(
  p_income_id uuid,
  p_description text,
  p_amount_in_cents bigint,
  p_expected_date date,
  p_received_date date,
  p_allocation_type public.income_allocation_type,
  p_allocation_amount_in_cents bigint,
  p_allocation_percentage numeric,
  p_shared_amount_in_cents bigint
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author_id uuid;
  v_personal_workspace_id uuid;
  v_couple_workspace_id uuid;
  v_existing_author_id uuid;
  v_archived_at timestamptz;
begin
  v_author_id := private.current_profile_id();
  if v_author_id is null then
    raise exception 'Acesso não autorizado';
  end if;

  if p_income_id is null
    or p_description is null
    or length(btrim(p_description)) = 0
    or p_amount_in_cents not between 1 and 9007199254740991
    or p_expected_date is null
    or p_shared_amount_in_cents not between 0 and p_amount_in_cents
  then
    raise exception 'Dados da receita inválidos';
  end if;

  if (p_allocation_type in ('NONE', 'FULL')
      and p_allocation_amount_in_cents is null
      and p_allocation_percentage is null
      and ((p_allocation_type = 'NONE' and p_shared_amount_in_cents = 0)
        or (p_allocation_type = 'FULL' and p_shared_amount_in_cents = p_amount_in_cents)))
    or (p_allocation_type = 'FIXED'
      and p_allocation_amount_in_cents between 0 and p_amount_in_cents
      and p_allocation_percentage is null
      and p_shared_amount_in_cents = p_allocation_amount_in_cents)
    or (p_allocation_type = 'PERCENTAGE'
      and p_allocation_amount_in_cents is null
      and p_allocation_percentage between 0 and 100
      and scale(p_allocation_percentage) <= 2)
  then
    null;
  else
    raise exception 'Distribuição da receita inválida';
  end if;

  perform 1 from public.profiles where id = v_author_id for update;
  select w.id into v_personal_workspace_id
  from public.workspaces w
  join public.workspace_members m on m.workspace_id = w.id
  where w.kind = 'PERSONAL'
    and w.archived_at is null
    and m.user_id = v_author_id;
  if v_personal_workspace_id is null then
    raise exception 'Espaço individual indisponível';
  end if;

  select ia.workspace_id, w.archived_at into v_couple_workspace_id, v_archived_at
  from public.income_allocations ia
  join public.workspaces w on w.id = ia.workspace_id
  where ia.income_id = p_income_id
  for update of ia;
  if found and v_archived_at is not null then
    raise exception 'Histórico compartilhado somente para consulta';
  end if;

  if p_shared_amount_in_cents > 0 then
    select w.id into v_couple_workspace_id
    from public.workspaces w
    join public.workspace_members m on m.workspace_id = w.id
    where w.kind = 'COUPLE'
      and w.archived_at is null
      and m.user_id = v_author_id;
    if v_couple_workspace_id is null then
      raise exception 'Vínculo ativo necessário';
    end if;
  end if;

  select author_id into v_existing_author_id
  from public.incomes
  where id = p_income_id
  for update;
  if found then
    if v_existing_author_id <> v_author_id then
      raise exception 'Acesso não autorizado';
    end if;

    update public.incomes set
      description = btrim(p_description),
      amount_in_cents = p_amount_in_cents,
      expected_date = p_expected_date,
      received_date = p_received_date,
      allocation_type = p_allocation_type,
      allocation_amount_in_cents = p_allocation_amount_in_cents,
      allocation_percentage = p_allocation_percentage,
      updated_at = now()
    where id = p_income_id;
  else
    insert into public.incomes (
      id,
      workspace_id,
      author_id,
      description,
      amount_in_cents,
      expected_date,
      received_date,
      allocation_type,
      allocation_amount_in_cents,
      allocation_percentage
    ) values (
      p_income_id,
      v_personal_workspace_id,
      v_author_id,
      btrim(p_description),
      p_amount_in_cents,
      p_expected_date,
      p_received_date,
      p_allocation_type,
      p_allocation_amount_in_cents,
      p_allocation_percentage
    );
  end if;

  if p_shared_amount_in_cents = 0 then
    delete from public.income_allocations where income_id = p_income_id;
  else
    insert into public.income_allocations (
      income_id,
      workspace_id,
      author_id,
      description,
      amount_in_cents,
      expected_date,
      received_date
    ) values (
      p_income_id,
      v_couple_workspace_id,
      v_author_id,
      null,
      p_shared_amount_in_cents,
      p_expected_date,
      p_received_date
    )
    on conflict (income_id) do update set
      workspace_id = excluded.workspace_id,
      author_id = excluded.author_id,
      description = excluded.description,
      amount_in_cents = excluded.amount_in_cents,
      expected_date = excluded.expected_date,
      received_date = excluded.received_date,
      updated_at = now();
  end if;
end;
$$;

revoke all on function public.save_income(
  uuid,
  text,
  bigint,
  date,
  date,
  public.income_allocation_type,
  bigint,
  numeric,
  bigint
) from public, anon, authenticated, service_role;
grant execute on function public.save_income(
  uuid,
  text,
  bigint,
  date,
  date,
  public.income_allocation_type,
  bigint,
  numeric,
  bigint
) to authenticated;

create function public.delete_income(p_income_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author_id uuid;
  v_archived_at timestamptz;
begin
  v_author_id := private.current_profile_id();
  if v_author_id is null then
    raise exception 'Acesso não autorizado';
  end if;

  perform 1 from public.profiles where id = v_author_id for update;
  select author_id into v_author_id
  from public.incomes
  where id = p_income_id
  for update;
  if not found or v_author_id <> private.current_profile_id() then
    raise exception 'Acesso não autorizado';
  end if;

  select w.archived_at into v_archived_at
  from public.income_allocations ia
  join public.workspaces w on w.id = ia.workspace_id
  where ia.income_id = p_income_id
  for update of ia;
  if found and v_archived_at is not null then
    raise exception 'Histórico compartilhado somente para consulta';
  end if;

  delete from public.income_allocations where income_id = p_income_id;
  delete from public.incomes where id = p_income_id;
end;
$$;

revoke all on function public.delete_income(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.delete_income(uuid) to authenticated;
