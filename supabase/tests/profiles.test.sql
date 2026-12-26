begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test.local');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select throws_ok(
  $$insert into public.profiles (id, username, display_name, is_adult)
    values ('00000000-0000-0000-0000-00000000000a', 'ayse', 'Ayşe', false)$$,
  '23514', null, '18 yaş beyanı olmadan profil açılamaz');
select throws_ok(
  $$insert into public.profiles (id, username, display_name, is_adult)
    values ('00000000-0000-0000-0000-00000000000a', 'Ayşe', 'Ayşe', true)$$,
  '23514', null, 'geçersiz kullanıcı adı reddedilir');
select throws_ok(
  $$insert into public.profiles (id, username, display_name, is_adult)
    values ('00000000-0000-0000-0000-00000000000b', 'sahte', 'Sahte', true)$$,
  '42501', null, 'başkasının adına profil açılamaz');
select lives_ok(
  $$insert into public.profiles (id, username, display_name, is_adult)
    values ('00000000-0000-0000-0000-00000000000a', 'ayse', 'Ayşe', true)$$,
  'kendi profilini açabilir');
select throws_ok(
  $$update public.profiles set created_at = now()$$,
  '42501', null, 'kayıt tarihi değiştirilemez');
select throws_ok(
  $$delete from public.profiles$$,
  '42501', null, 'profil doğrudan silinemez');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';

select is_empty('select id from public.profiles', 'başkasının profili görünmez');
select is_empty(
  $$update public.profiles set display_name = 'Ele geçti' returning id$$,
  'başkasının profili değiştirilemez');
select throws_ok(
  $$insert into public.profiles (id, username, display_name, is_adult)
    values ('00000000-0000-0000-0000-00000000000b', 'ayse', 'Başka Ayşe', true)$$,
  '23505', null, 'kullanıcı adı benzersizdir');

set local role anon;
select throws_ok('select id from public.profiles', '42501', null, 'giriş yapmayan profil göremez');

reset role;
select is((select display_name from public.profiles where username = 'ayse'), 'Ayşe',
  'profil değişmeden kaldı');
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is_empty(
  $$select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000a'$$,
  'hesap silinince profil de silinir');

select * from finish();
rollback;
