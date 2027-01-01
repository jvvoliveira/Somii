alter table public.incomes add column public_description text;
grant select (public_description) on public.incomes to authenticated;

drop function public.save_income(
  uuid, text, bigint, date, date, public.income_allocation_type, bigint, numeric, bigint
);

create function public.save_income(
  p_income_id uuid,
  p_description text,
  p_public_description text,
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
      and scale(p_allocation_percentage) <= 2
      and p_shared_amount_in_cents = round(
        p_amount_in_cents * p_allocation_percentage / 100
      ))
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
      public_description = case when p_shared_amount_in_cents > 0 then nullif(btrim(p_public_description), '') else null end,
      updated_at = now()
    where id = p_income_id;
  else
    insert into public.incomes (
      id, workspace_id, author_id, description, amount_in_cents,
      expected_date, received_date, allocation_type,
      allocation_amount_in_cents, allocation_percentage, public_description
    ) values (
      p_income_id, v_personal_workspace_id, v_author_id, btrim(p_description),
      p_amount_in_cents, p_expected_date, p_received_date, p_allocation_type,
      p_allocation_amount_in_cents, p_allocation_percentage,
      case when p_shared_amount_in_cents > 0 then nullif(btrim(p_public_description), '') else null end
    );
  end if;

  if p_shared_amount_in_cents = 0 then
    delete from public.income_allocations where income_id = p_income_id;
  else
    insert into public.income_allocations (
      income_id, workspace_id, author_id, description,
      amount_in_cents, expected_date, received_date
    ) values (
      p_income_id, v_couple_workspace_id, v_author_id,
      case when p_shared_amount_in_cents > 0 then nullif(btrim(p_public_description), '') else null end,
      p_shared_amount_in_cents, p_expected_date, p_received_date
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
  uuid, text, text, bigint, date, date, public.income_allocation_type, bigint, numeric, bigint
) from public, anon, authenticated, service_role;
grant execute on function public.save_income(
  uuid, text, text, bigint, date, date, public.income_allocation_type, bigint, numeric, bigint
) to authenticated;
