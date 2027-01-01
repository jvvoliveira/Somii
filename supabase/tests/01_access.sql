begin;

create extension if not exists pgtap with schema extensions;
select plan(25);

select has_table('public', 'profiles', 'profiles existe');
select has_table('public', 'workspaces', 'workspaces existe');
select has_table('public', 'workspace_members', 'workspace_members existe');
select has_table('public', 'categories', 'categories existe');

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at)
values
  ('00000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'a@example.test', '', now()),
  ('00000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'b@example.test', '', now()),
  ('00000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'c@example.test', '', now());

select private.create_personal_workspace('00000000-0000-4000-8000-000000000001', 'Ana');
select private.create_personal_workspace('00000000-0000-4000-8000-000000000001', 'Ana');
select private.create_personal_workspace('00000000-0000-4000-8000-000000000002', 'Bia');
select private.create_personal_workspace('00000000-0000-4000-8000-000000000003', 'Caio');

select is((select count(*)::int from public.profiles where auth_user_id = '00000000-0000-4000-8000-000000000001'), 1, 'cadastro repetido mantém um perfil');
select is((select count(*)::int from public.workspaces w join public.workspace_members m on m.workspace_id = w.id join public.profiles p on p.id = m.user_id where p.auth_user_id = '00000000-0000-4000-8000-000000000001' and w.kind = 'PERSONAL'), 1, 'cadastro repetido mantém um espaço pessoal');
select is((select count(*)::int from public.categories c join public.workspace_members m on m.workspace_id = c.workspace_id join public.profiles p on p.id = m.user_id where p.auth_user_id in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003')), 3, 'cada espaço pessoal recebe Outros uma vez');

insert into public.workspaces (id, kind) values ('00000000-0000-4000-8000-0000000000ab', 'COUPLE');
insert into public.workspace_members (workspace_id, user_id, member_order)
select '00000000-0000-4000-8000-0000000000ab', id, case when display_name = 'Ana' then 1 else 2 end
from public.profiles where auth_user_id in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002');
set constraints all immediate;
set constraints all deferred;

select is((select count(*)::int from public.categories where workspace_id = '00000000-0000-4000-8000-0000000000ab' and name = 'Outros'), 1, 'casal recebe Outros');

select throws_ok(
  $$delete from public.categories where workspace_id = '00000000-0000-4000-8000-0000000000ab' and is_default$$,
  'P0001', 'A categoria padrão não pode ser removida ou alterada', 'Outros não pode ser removida'
);
select throws_ok(
  $sql$do $body$
  begin
    insert into public.workspaces (id, kind) values ('00000000-0000-4000-8000-0000000000ac', 'COUPLE');
    insert into public.workspace_members (workspace_id, user_id, member_order)
    select '00000000-0000-4000-8000-0000000000ac', id,
      case when display_name = 'Ana' then 1 else 2 end
    from public.profiles where auth_user_id in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003');
    set constraints all immediate;
  end
  $body$$sql$,
  'P0001', 'Mais de um casal ativo', 'A não pode integrar dois casais ativos'
);
select is((select count(*)::int from public.workspaces where id = '00000000-0000-4000-8000-0000000000ac'), 0, 'casal recusado não deixa espaço parcial');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select is((select count(*)::int from public.workspaces), 2, 'A lê apenas individual e AB');
select is((select count(*)::int from public.profiles), 2, 'A lê próprio perfil e identificação de B');
select is((select count(*)::int from public.categories), 2, 'A lê categorias dos próprios espaços');

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
select is((select count(*)::int from public.workspaces), 1, 'C não lista AB');
select is((select count(*)::int from public.workspace_members where workspace_id = '00000000-0000-4000-8000-0000000000ab'), 0, 'C não lista participações AB');
select is((select count(*)::int from public.categories where workspace_id = '00000000-0000-4000-8000-0000000000ab'), 0, 'C não lista categorias AB');

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select is((select count(*)::int from public.workspaces w join public.workspace_members m on m.workspace_id=w.id join public.profiles p on p.id=m.user_id where w.kind='PERSONAL' and p.display_name='Bia'), 0, 'A não acessa espaço pessoal de B');

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '', true);
select is((select count(*)::int from public.workspaces), 0, 'sem sessão não há espaços');

reset role;
select throws_ok(
  $sql$do $body$
  begin
    insert into public.workspaces (id, kind) values ('00000000-0000-4000-8000-0000000000ad', 'COUPLE');
    insert into public.workspace_members (workspace_id, user_id, member_order)
      select '00000000-0000-4000-8000-0000000000ad', id, 1 from public.profiles
      where auth_user_id = '00000000-0000-4000-8000-000000000003';
    update public.workspace_members set workspace_id = '00000000-0000-4000-8000-0000000000ad', member_order = 2
      where workspace_id = '00000000-0000-4000-8000-0000000000ab'
        and user_id = (select id from public.profiles where auth_user_id = '00000000-0000-4000-8000-000000000002');
    set constraints all immediate;
  end
  $body$$sql$,
  'P0001', 'Quantidade inválida de participantes', 'mover participante não deixa casal de origem incompleto'
);

update public.workspaces set archived_at = now()
where id = '00000000-0000-4000-8000-0000000000ab';
set constraints all immediate;
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select is((select count(*)::int from public.workspaces where id = '00000000-0000-4000-8000-0000000000ab'), 1, 'A consulta o espaço arquivado');
select is((select count(*)::int from public.profiles), 1, 'A não lê o perfil atual de B pelo arquivo');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
select is((select count(*)::int from public.workspaces where id = '00000000-0000-4000-8000-0000000000ab'), 1, 'B consulta o espaço arquivado');
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
select is((select count(*)::int from public.workspaces where id = '00000000-0000-4000-8000-0000000000ab'), 0, 'C não consulta o arquivo AB');
select ok(not has_table_privilege('authenticated', 'public.workspaces', 'UPDATE'), 'participantes não arquivam nem reabrem espaço pela API');

select * from finish();
rollback;
