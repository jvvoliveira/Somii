-- Somente dados fictícios do Supabase local. Não carregar em ambientes compartilhados.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'ana@example.test', extensions.crypt('local-test-only-2026', extensions.gen_salt('bf')), now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"email_verified":true}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'bia@example.test', extensions.crypt('local-test-only-2026', extensions.gen_salt('bf')), now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"email_verified":true}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'caio@example.test', extensions.crypt('local-test-only-2026', extensions.gen_salt('bf')), now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"email_verified":true}', now(), now());

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, created_at, updated_at
)
select gen_random_uuid(), id, id::text,
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', false, 'phone_verified', false),
  'email', now(), now()
from auth.users where email in ('ana@example.test', 'bia@example.test', 'caio@example.test');

select private.create_personal_workspace('10000000-0000-4000-8000-000000000001', 'Ana');
select private.create_personal_workspace('10000000-0000-4000-8000-000000000001', 'Ana');
select private.create_personal_workspace('10000000-0000-4000-8000-000000000002', 'Bia');
select private.create_personal_workspace('10000000-0000-4000-8000-000000000003', 'Caio');

begin;
insert into public.workspaces (id, kind) values ('10000000-0000-4000-8000-0000000000ab', 'COUPLE');
insert into public.workspace_members (workspace_id, user_id, member_order)
select '10000000-0000-4000-8000-0000000000ab', id,
  case when display_name = 'Ana' then 1 else 2 end
from public.profiles where display_name in ('Ana', 'Bia');
commit;
