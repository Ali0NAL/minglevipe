begin;
alter default privileges grant execute on functions to public; -- yalnızca aşağıdaki pg_temp yardımcıları için
create extension if not exists pgtap with schema extensions;
select plan(36);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', 'b1@test.local'),
  ('00000000-0000-0000-0000-0000000000c1', 'c1@test.local');
insert into public.profiles (id, username, display_name, is_adult) values
  ('00000000-0000-0000-0000-0000000000a1', 'pgtap_ev_a', 'Ayşe', true),
  ('00000000-0000-0000-0000-0000000000b1', 'pgtap_ev_b', 'Burak', true),
  ('00000000-0000-0000-0000-0000000000c1', 'pgtap_ev_c', 'Cem', true);
create temp table v (k text primary key, val text);
grant all on v to authenticated, service_role;
create function pg_temp.v(text) returns text language sql as 'select val from v where k = $1';
create function pg_temp.login(p text) returns void language sql as
  $$select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p)::text, true)$$;

set local role authenticated;
select pg_temp.login('a1');

select throws_ok($$select public.create_event('Maç', '', now() - interval '1 hour', 'Europe/Istanbul', 'Kadıköy', null, null, false, 'link')$$,
  'time_in_past', 'geçmişe etkinlik açılamaz');
select throws_ok($$select public.create_event('Maç', '', now() + interval '1 day', 'Yok/Boyle', 'Kadıköy', null, null, false, 'link')$$,
  '22023', null, 'geçersiz saat dilimi reddedilir');
insert into v select 'ev', public.create_event('Halı saha', '', now() + interval '1 day', 'Europe/Istanbul', 'Kadıköy', 'Gizli Sokak 5', 2, false, 'link');
insert into v select 'tok', public.create_event_link(pg_temp.v('ev')::uuid, false);
select is(public.get_event(pg_temp.v('ev')::uuid)->>'myStatus', 'going', 'düzenleyen katılımcı sayılır');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'address', 'Gizli Sokak 5', 'düzenleyen adresi görür');
select is(length(pg_temp.v('tok')), 32, 'anahtar 192 bit');

select throws_ok('select * from public.events', '42501', null, 'etkinlik tablosu doğrudan okunamaz');
select throws_ok('select * from public.event_private', '42501', null, 'adres tablosu doğrudan okunamaz');
select throws_ok('select * from public.guests', '42501', null, 'misafir tablosu doğrudan okunamaz');
select throws_ok($$insert into public.rsvps (event_id, status) values (gen_random_uuid(), 'going')$$, '42501', null, 'cevap tablosuna doğrudan yazılamaz');
select throws_ok($$select private.new_token()$$, '42501', null, 'iç işlevler kapalı');
select throws_ok($$select public.guest_get_invite('x')$$, '42501', null, 'misafir işlevi üyelere kapalı');

-- Linki olmayan üye
select pg_temp.login('b1');
select throws_ok(format('select public.get_event(%L)', pg_temp.v('ev')), 'event_not_found', 'linksiz üye etkinliği göremez');
select throws_ok(format('select public.respond(%L, %L)', 'going', pg_temp.v('ev')), 'event_not_found', 'linksiz üye cevap veremez');
select throws_ok(format('select public.cancel_event(%L)', pg_temp.v('ev')), 'event_not_found', 'başkasının etkinliği iptal edilemez');
select throws_ok($$select public.get_invite('yanlis')$$, 'link_invalid', 'yanlış anahtar çalışmaz');

-- Linkle gelen üye
select is(public.get_invite(pg_temp.v('tok'))->>'address', null, 'cevap vermeden adres görünmez');
select is(public.get_invite(pg_temp.v('tok'))->'participants', '[]'::jsonb, 'cevap vermeden kişiler görünmez');
select ok((public.get_invite(pg_temp.v('tok'))->>'hasAddress')::boolean, 'adresin var olduğu bilinir');
select is(public.respond('maybe', null, pg_temp.v('tok'))->>'address', null, 'belki diyen adresi görmez');
select is(public.respond('going', pg_temp.v('ev')::uuid)->>'address', 'Gizli Sokak 5', 'geliyor diyen adresi görür');

-- Kontenjan 2 doldu: misafir ve Cem yedekte
reset role;
set local role service_role;
insert into v select 'edit', public.guest_respond(pg_temp.v('tok'), ' Deniz ', 'going', 'ip')->>'editToken';
select is(public.guest_get_invite(pg_temp.v('tok'), pg_temp.v('edit'))->>'myStatus', 'waitlisted', 'dolunca misafir yedeğe girer');
select is(public.guest_get_invite(pg_temp.v('tok'), pg_temp.v('edit'))->>'address', null, 'yedek adresi görmez');
select is(public.guest_get_invite(pg_temp.v('tok'), pg_temp.v('edit'))->'participants', '[]'::jsonb, 'misafir kişi listesini görmez');
select is(public.guest_get_invite(pg_temp.v('tok'))->>'guestName', null, 'düzenleme anahtarı olmadan misafir tanınmaz');
reset role;
set local role authenticated;
select pg_temp.login('c1');
select is(public.respond('going', null, pg_temp.v('tok'))->>'myQueuePosition', '2', 'ikinci yedek ikinci sırada');

-- Burak ayrılınca ilk yedek girer
select pg_temp.login('b1');
select is(public.respond('declined', pg_temp.v('ev')::uuid)->>'address', null, 'ayrılan adresi artık görmez');
select pg_temp.login('c1');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'myQueuePosition', '1', 'sıra ilerler');
select is(public.get_event(pg_temp.v('ev')::uuid)#>>'{counts,going}', '2', 'boşalan yer yedekle dolar');

-- Misafirin cevabı üyeliğe taşınır (Burak "gelemem" demişti, kendi cevabı geçerli)
select ok(public.claim_guest(pg_temp.v('edit')), 'misafir cevabı hesaba taşınır');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'myStatus', 'going', 'misafirin yeri yedeğe geçer');
select ok(not public.claim_guest(pg_temp.v('edit')), 'aynı anahtar ikinci kez kullanılamaz');

-- Düzenleme
select pg_temp.login('a1');
select throws_ok(format($$select public.update_event(%L, 'Halı saha', '', now() + interval '1 day', 'Europe/Istanbul', 'Kadıköy', 'Gizli Sokak 5', 1, true, 'link')$$, pg_temp.v('ev')),
  'capacity_below_going', 'kontenjan gelenlerin altına inmez');
select public.update_event(pg_temp.v('ev')::uuid, 'Halı saha', '', now() + interval '1 day', 'Europe/Istanbul', 'Kadıköy', 'Gizli Sokak 5', 5, true, 'link');
select pg_temp.login('c1');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'address', null, 'onay açılınca adres gizlenir');
select pg_temp.login('a1');
select public.set_address_approval((p->>'id')::uuid, true)
from jsonb_array_elements(public.get_event(pg_temp.v('ev')::uuid)->'participants') p where p->>'name' = 'Cem';
select pg_temp.login('c1');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'address', 'Gizli Sokak 5', 'onaylanan adresi görür');

-- Link yenileme ve iptal
select pg_temp.login('a1');
select public.create_event_link(pg_temp.v('ev')::uuid, true);
select throws_ok(format('select public.get_invite(%L)', pg_temp.v('tok')), 'link_invalid', 'yenilenince eski link çalışmaz');
select public.cancel_event(pg_temp.v('ev')::uuid);
select pg_temp.login('c1');
select throws_ok(format('select public.respond(%L, %L)', 'maybe', pg_temp.v('ev')), 'event_cancelled', 'iptal edilen etkinliğe cevap verilemez');

select * from finish();
rollback;
