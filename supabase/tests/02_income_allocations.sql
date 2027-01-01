begin;

create extension if not exists pgtap with schema extensions;
select plan(32);

select has_table('public', 'incomes', 'receitas individuais existem');
select has_table('public', 'income_allocations', 'declarações compartilhadas existem');
select ok(
  has_column_privilege('authenticated', 'public.income_allocations', 'amount_in_cents', 'SELECT'),
  'participantes podem ler o valor declarado'
);
select ok(
  not has_column_privilege('authenticated', 'public.income_allocations', 'income_id', 'SELECT'),
  'participantes não podem relacionar a declaração à origem privada'
);
select ok(
  not has_table_privilege('authenticated', 'public.incomes', 'UPDATE'),
  'receitas só mudam pelo fluxo transacional'
);
select ok(
  not has_table_privilege('authenticated', 'public.income_allocations', 'UPDATE'),
  'declarações só mudam pelo fluxo transacional'
);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at)
values
  ('30000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'a-income@example.test', '', now()),
  ('30000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'b-income@example.test', '', now()),
  ('30000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'c-income@example.test', '', now());
select private.create_personal_workspace('30000000-0000-4000-8000-000000000001', 'Ana P03');
select private.create_personal_workspace('30000000-0000-4000-8000-000000000002', 'Bia P03');
select private.create_personal_workspace('30000000-0000-4000-8000-000000000003', 'Caio P03');
insert into public.workspaces (id, kind)
values ('30000000-0000-4000-8000-0000000000ab', 'COUPLE');
insert into public.workspace_members (workspace_id, user_id, member_order)
select '30000000-0000-4000-8000-0000000000ab', id,
  case when display_name = 'Ana P03' then 1 else 2 end
from public.profiles
where display_name in ('Ana P03', 'Bia P03');
set constraints all immediate;
set constraints all deferred;

create function private.fail_income_allocation_for_test() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.amount_in_cents = 12345 then
    raise exception 'falha simulada entre gravações';
  end if;
  return new;
end;
$$;
create trigger fail_income_allocation_for_test
before insert or update on public.income_allocations
for each row execute function private.fail_income_allocation_for_test();

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true);
select lives_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000101', 'Salário', 'Renda para a casa', 800000,
    '2027-01-31', null, 'FIXED', 500000, null, 500000
  )$$,
  'A registra uma receita fixa compartilhada'
);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000101'), 1, 'A lê uma única origem');
select is((select count(*)::int from public.income_allocations where amount_in_cents = 500000), 1, 'B recebe uma única declaração autorizada');
select is((select description from public.income_allocations where amount_in_cents = 500000), 'Renda para a casa', 'B recebe somente a descrição pública opcional');

select throws_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000102', 'Inválida', null, 800000,
    '2027-01-31', null, 'FIXED', 800001, null, 800001
  )$$,
  'P0001', null, 'autor não declara acima do total'
);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000102'), 0, 'entrada inválida não deixa origem parcial');

select throws_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000103', 'Falha simulada', null, 50000,
    '2027-01-31', null, 'FIXED', 12345, null, 12345
  )$$,
  'P0001', 'falha simulada entre gravações', 'falha na declaração desfaz a origem'
);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000103'), 0, 'a transação não mantém a receita sem declaração');

select lives_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000101', 'Salário corrigido', 'Renda para a casa', 900000,
    '2027-01-31', null, 'FIXED', 500000, null, 500000
  )$$,
  'autor corrige o total e mantém o valor fixo'
);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000101'), 1, 'reenvio atualiza a origem sem duplicar');
select is((select count(*)::int from public.income_allocations where amount_in_cents = 500000), 1, 'reenvio atualiza uma única declaração');

select lives_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000104', 'Receita variável', null, 900000,
    '2027-01-31', null, 'PERCENTAGE', null, 60, 540000
  )$$,
  'autor registra uma declaração percentual calculada no domínio'
);
select throws_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000107', 'Percentual divergente', null, 900000,
    '2027-01-31', null, 'PERCENTAGE', null, 60, 539999
  )$$,
  'P0001', null,
  'a RPC rejeita valor incompatível com o percentual'
);
select lives_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000105', 'Receita integral', null, 100000,
    '2027-01-31', null, 'FULL', null, null, 100000
  )$$,
  'autor compartilha a receita integral'
);
select lives_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000106', 'Receita privada', null, 70000,
    '2027-01-31', null, 'NONE', null, null, 0
  )$$,
  'autor mantém outra receita privada'
);
select is((select count(*)::int from public.income_allocations), 3, 'receita privada não cria declaração');

select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000002', true);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000101'), 0, 'B não lê a origem privada por ID');
select is((select count(id)::int from public.income_allocations where workspace_id = '30000000-0000-4000-8000-0000000000ab'), 3, 'B lê apenas as declarações do casal');
select throws_ok(
  $$select income_id from public.income_allocations$$,
  '42501', 'permission denied for table income_allocations',
  'B não lê a referência da origem privada'
);
select throws_ok(
  $$update public.income_allocations set amount_in_cents = 1$$,
  '42501', 'permission denied for table income_allocations',
  'B não altera uma declaração diretamente'
);
select throws_ok(
  $$select public.save_income(
    '30000000-0000-4000-8000-000000000101', 'Tentativa de B', null, 900000,
    '2027-01-31', null, 'FIXED', 500000, null, 500000
  )$$,
  'P0001', null, 'B não redistribui a receita de A'
);
select throws_ok(
  $$select public.delete_income('30000000-0000-4000-8000-000000000101')$$,
  'P0001', 'Acesso não autorizado', 'B não exclui a receita de A'
);

select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000003', true);
select is((select count(id)::int from public.income_allocations where workspace_id = '30000000-0000-4000-8000-0000000000ab'), 0, 'C não consulta as declarações por ID');

select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true);
select lives_ok(
  $$select public.delete_income('30000000-0000-4000-8000-000000000101')$$,
  'A exclui a origem e a declaração'
);
select is((select count(*)::int from public.incomes where id = '30000000-0000-4000-8000-000000000101'), 0, 'exclusão remove a origem');
select is((select count(*)::int from public.income_allocations where amount_in_cents = 500000), 0, 'exclusão remove a declaração ativa');

reset role;
drop trigger fail_income_allocation_for_test on public.income_allocations;
drop function private.fail_income_allocation_for_test();
select * from finish();
rollback;
