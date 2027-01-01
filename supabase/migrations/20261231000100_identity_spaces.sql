create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.workspace_kind as enum ('PERSONAL', 'COUPLE');

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete restrict,
  display_name text not null check (length(btrim(display_name)) between 1 and 120 and display_name = btrim(display_name)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint profile_state check ((auth_user_id is not null and deleted_at is null) or (auth_user_id is null and deleted_at is not null))
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  kind public.workspace_kind not null,
  created_at timestamptz not null default now(),
  archived_at timestamptz check (archived_at is null or archived_at >= created_at)
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  member_order smallint not null check (member_order in (1, 2)),
  archived_display_name text,
  primary key (workspace_id, user_id),
  unique (workspace_id, member_order)
);
create index workspace_members_by_user on public.workspace_members (user_id, workspace_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  name text not null check (length(btrim(name)) between 1 and 120 and name = btrim(name)),
  is_default boolean not null default false,
  archived_at timestamptz,
  unique (workspace_id, id),
  constraint default_category_is_others check (not is_default or (name = 'Outros' and archived_at is null))
);
create unique index category_name_per_workspace on public.categories (workspace_id, lower(name));
create unique index one_default_category_per_workspace on public.categories (workspace_id) where is_default;

create function private.add_default_category() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.categories (workspace_id, name, is_default) values (new.id, 'Outros', true);
  return new;
end;
$$;
create trigger workspace_default_category after insert on public.workspaces
for each row execute function private.add_default_category();

create function private.protect_default_category() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.is_default then
    if tg_op = 'DELETE' or new.workspace_id <> old.workspace_id or new.name <> old.name
      or not new.is_default or new.archived_at is not null then
      raise exception 'A categoria padrão não pode ser removida ou alterada';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
create trigger category_default_guard before update or delete on public.categories
for each row execute function private.protect_default_category();

create function private.validate_workspace_members() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  target_id uuid;
  target_ids uuid[];
  target_kind public.workspace_kind;
  member_count integer;
  member record;
begin
  if tg_table_name = 'workspaces' then
    target_ids := array[new.id];
  elsif tg_op = 'DELETE' then
    target_ids := array[old.workspace_id];
  elsif tg_op = 'UPDATE' and old.workspace_id <> new.workspace_id then
    target_ids := array[old.workspace_id, new.workspace_id];
  else
    target_ids := array[new.workspace_id];
  end if;
  foreach target_id in array target_ids loop
    select kind into target_kind from public.workspaces where id = target_id;
    if target_kind is null then continue; end if;

    -- The stable order prevents competing couple creations from passing independently.
    perform p.id from public.profiles p
      join public.workspace_members m on m.user_id = p.id
      where m.workspace_id = target_id order by p.id for update of p;

    select count(*) into member_count from public.workspace_members where workspace_id = target_id;
    if (target_kind = 'PERSONAL' and member_count <> 1)
       or (target_kind = 'COUPLE' and member_count <> 2) then
      raise exception 'Quantidade inválida de participantes';
    end if;
    if target_kind = 'PERSONAL' and exists (
      select 1 from public.workspace_members where workspace_id = target_id and member_order <> 1
    ) then raise exception 'Ordem inválida no espaço pessoal'; end if;

    for member in select user_id from public.workspace_members where workspace_id = target_id loop
      if target_kind = 'PERSONAL' and (
        select count(*) from public.workspace_members m join public.workspaces w on w.id = m.workspace_id
        where m.user_id = member.user_id and w.kind = 'PERSONAL'
      ) <> 1 then raise exception 'Mais de um espaço pessoal'; end if;
      if (
        select count(*) from public.workspace_members m join public.workspaces w on w.id = m.workspace_id
        where m.user_id = member.user_id and w.kind = 'COUPLE' and w.archived_at is null
      ) > 1 then raise exception 'Mais de um casal ativo'; end if;
    end loop;
  end loop;
  return null;
end;
$$;
create constraint trigger validate_members_after_member
after insert or update or delete on public.workspace_members
deferrable initially deferred for each row execute function private.validate_workspace_members();
create constraint trigger validate_members_after_workspace
after insert or update on public.workspaces
deferrable initially deferred for each row execute function private.validate_workspace_members();

create function private.create_personal_workspace(p_auth_user_id uuid, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  profile_id uuid;
  workspace_id uuid;
begin
  if p_auth_user_id is null or length(btrim(p_display_name)) not between 1 and 120 then
    raise exception 'Cadastro inválido';
  end if;
  insert into public.profiles (auth_user_id, display_name)
    values (p_auth_user_id, btrim(p_display_name))
    on conflict (auth_user_id) do nothing returning id into profile_id;
  if profile_id is null then
    select id into profile_id from public.profiles
      where auth_user_id = p_auth_user_id and deleted_at is null;
  end if;
  if profile_id is null then raise exception 'Perfil indisponível'; end if;
  perform 1 from public.profiles where id = profile_id for update;
  select m.workspace_id into workspace_id from public.workspace_members m
    join public.workspaces w on w.id = m.workspace_id
    where m.user_id = profile_id and w.kind = 'PERSONAL';
  if workspace_id is null then
    insert into public.workspaces (kind) values ('PERSONAL') returning id into workspace_id;
    insert into public.workspace_members (workspace_id, user_id, member_order)
      values (workspace_id, profile_id, 1);
  end if;
  return profile_id;
end;
$$;

create function private.current_profile_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.profiles
  where auth_user_id = (select auth.uid()) and deleted_at is null
$$;
create function private.can_read_workspace(p_workspace_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = p_workspace_id and m.user_id = private.current_profile_id()
  )
$$;
create function private.can_read_profile(p_profile_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_profile_id = private.current_profile_id() or exists (
    select 1 from public.workspace_members mine
    join public.workspaces w on w.id = mine.workspace_id and w.kind = 'COUPLE' and w.archived_at is null
    join public.workspace_members partner on partner.workspace_id = w.id
    where mine.user_id = private.current_profile_id() and partner.user_id = p_profile_id
  )
$$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated, service_role;
grant usage on schema private to authenticated;
grant execute on function private.current_profile_id() to authenticated;
grant execute on function private.can_read_workspace(uuid) to authenticated;
grant execute on function private.can_read_profile(uuid) to authenticated;
grant usage on type public.workspace_kind to authenticated;
grant select (id, display_name) on public.profiles to authenticated;
grant select on public.workspaces, public.workspace_members, public.categories to authenticated;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.categories enable row level security;
create policy read_allowed_profiles on public.profiles for select to authenticated
using (private.can_read_profile(id));
create policy read_member_workspaces on public.workspaces for select to authenticated
using (private.can_read_workspace(id));
create policy read_memberships on public.workspace_members for select to authenticated
using (private.can_read_workspace(workspace_id));
create policy read_categories on public.categories for select to authenticated
using (private.can_read_workspace(workspace_id));
