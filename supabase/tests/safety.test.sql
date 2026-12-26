begin;
alter default privileges grant execute on functions to public; -- yalnızca aşağıdaki pg_temp yardımcıları için
create extension if not exists pgtap with schema extensions;
select plan(48);

insert into auth.users (id, email) select ('00000000-0000-0000-0000-0000000000' || k)::uuid, k || '@test.local'
from unnest(array['a3', 'b3', 'c3', 'd3']) k;
insert into public.profiles (id, username, display_name, is_adult) values
  ('00000000-0000-0000-0000-0000000000a3', 'pgtap_s_a', 'Ayşe', true),
  ('00000000-0000-0000-0000-0000000000b3', 'pgtap_s_b', 'Burak', true),
  ('00000000-0000-0000-0000-0000000000c3', 'pgtap_s_c', 'Cem', true),
  ('00000000-0000-0000-0000-0000000000d3', 'pgtap_s_d', 'Derya', true);
create temp table v (k text primary key, val text);
grant all on v to authenticated, service_role;
create function pg_temp.v(text) returns text language sql as 'select val from v where k = $1';
create function pg_temp.id(p text) returns uuid language sql as
  $$select ('00000000-0000-0000-0000-0000000000' || p)::uuid$$;
create function pg_temp.login(p text) returns void language sql as
  $$select set_config('request.jwt.claims', json_build_object('sub', pg_temp.id(p))::text, true)$$;
create function pg_temp.count_of(p_user text, p_type text) returns bigint language sql security definer as
  $$select count(*) from public.notifications where user_id = pg_temp.id(p_user) and type = p_type$$;

set local role authenticated;
select pg_temp.login('a3');
insert into v select 'ev', public.create_event('Maç', '', now() + interval '3 days', 'Europe/Istanbul', 'Moda', 'Sokak 1', 2, false, 'link');
insert into v select 'tok', public.create_event_link(pg_temp.v('ev')::uuid, false);

-- Sohbet
select pg_temp.login('b3');
select throws_ok(format('select public.send_message(%L, %L)', pg_temp.v('ev'), 'selam'), 'chat_not_allowed', 'cevap vermeyen yazamaz');
select is(public.respond('going', null, pg_temp.v('tok'))->>'canChat', 'true', 'gelen kişi sohbete girer');
select is(public.send_message(pg_temp.v('ev')::uuid, '  selam  ')->>'body', 'selam', 'mesaj kırpılıp kaydedilir');
select lives_ok(format('select public.send_message(%L, %L)', pg_temp.v('ev'), 'kaçta?'), 'ikinci mesaj');
select throws_ok(format('select public.send_message(%L, %L)', pg_temp.v('ev'), 'sen bir OROSPU'), 'content_blocked', 'küfür engellenir');
select throws_ok('select * from public.messages', '42501', null, 'mesaj tablosu doğrudan okunamaz');
select ok(public.can_join_channel('event:' || pg_temp.v('ev')), 'katılan kanalı dinler');
select pg_temp.login('c3');
select ok(not public.can_join_channel('event:' || pg_temp.v('ev')), 'katılmayan kanalı dinleyemez');
select ok(not public.can_join_channel('event:x'), 'bozuk kanal adı reddedilir');
select is(public.respond('going', null, pg_temp.v('tok'))->>'myStatus', 'waitlisted', 'üçüncü kişi yedekte');
select throws_ok(format('select public.list_messages(%L)', pg_temp.v('ev')), 'chat_not_allowed', 'yedek sohbeti okuyamaz');
select pg_temp.login('a3');
select is(pg_temp.count_of('a3', 'message'), 1::bigint, 'okunmamış mesajda tek bildirim');
select is(jsonb_array_length(public.list_messages(pg_temp.v('ev')::uuid)), 2, 'düzenleyen mesajları okur');
select is(jsonb_path_query_array(public.my_notifications(), '$[*] ? (@.type == "message").read'), '[true]', 'okununca bildirim kapanır');

-- Bildirimler
select is(pg_temp.count_of('a3', 'rsvp'), 2::bigint, 'düzenleyen cevaplardan haberdar olur');
select lives_ok(format($$select public.update_event(%L, 'Maç', '', now() + interval '3 days', 'Europe/Istanbul', 'Bostancı', 'Sokak 2', 2, false, 'link')$$, pg_temp.v('ev')), 'yer değişir');
select is(pg_temp.count_of('b3', 'event_updated'), 1::bigint, 'semt ve adres birlikte değişince tek haber');
select is(pg_temp.count_of('a3', 'event_updated'), 0::bigint, 'değiştiren kişiye haber gitmez');
select pg_temp.login('b3');
select lives_ok(format('select public.respond(%L, %L)', 'declined', pg_temp.v('ev')), 'Burak vazgeçer');
select is(pg_temp.count_of('c3', 'promoted'), 1::bigint, 'yedekten geçen haber alır');
select ok(public.unread_count() > 0, 'okunmamış sayılır');
select lives_ok('select public.mark_notifications_read()', 'hepsi okundu');
select is(public.unread_count(), 0, 'okunmamış kalmaz');

-- Hatırlatma
reset role;
update public.events set created_at = now() - interval '5 days', starts_at = now() + interval '20 hours' where id = pg_temp.v('ev')::uuid;
select private.send_reminders();
select private.send_reminders();
select is(pg_temp.count_of('c3', 'reminder'), 1::bigint, 'bir gün kala bir kez hatırlatılır');

-- Gönderim
set local role authenticated;
select throws_ok('select public.claim_deliveries()', '42501', null, 'üye gönderim kuyruğunu okuyamaz');
select throws_ok($$select public.register_device('x')$$, '23514', null, 'bozuk cihaz anahtarı reddedilir');
select pg_temp.login('c3');
select lives_ok($$select public.register_device('ExponentPushToken[pgtap]')$$, 'cihaz kaydolur');
reset role;
update public.notifications set done_at = now() where user_id not in (pg_temp.id('a3'), pg_temp.id('b3'), pg_temp.id('c3')) or user_id is null;
insert into v select 'out', public.claim_deliveries();
select ok(jsonb_path_exists(pg_temp.v('out')::jsonb, '$[*] ? (@.type == "reminder" && @.tokens[0] == "ExponentPushToken[pgtap]" && @.email == null)'), 'telefonu olana anlık bildirim');
select ok(jsonb_path_exists(pg_temp.v('out')::jsonb, '$[*] ? (@.type == "event_updated" && @.email == "b3@test.local")'), 'telefonu olmayana e-posta');
select ok(not jsonb_path_exists(pg_temp.v('out')::jsonb, '$[*] ? (@.type == "message" && @.email != null)'), 'sohbet için e-posta gitmez');
select is(public.claim_deliveries(), '[]', 'aynı bildirim hemen yeniden verilmez');

-- Misafir e-postası
set local role service_role;
insert into v select 'gt', public.guest_respond(pg_temp.v('tok'), 'Deniz', 'maybe', 'ip-s', null, ' D@Ornek.com ')->>'editToken';
select is(public.guest_get_invite(pg_temp.v('tok'), pg_temp.v('gt'))->>'guestEmail', 'd@ornek.com', 'misafir e-postası düzeltilip saklanır');
reset role;
select public.stop_emails((select mail_id from public.guests where email = 'd@ornek.com'));
select is((select count(*) from public.guests where email = 'd@ornek.com'), 0::bigint, 'e-posta listesinden çıkılır');
insert into public.guests (event_id, name, email, edit_token_hash) select pg_temp.v('ev')::uuid, n, 'b3@test.local', extensions.digest(n, 'sha256') from unnest(array['Aynı 1', 'Aynı 2']) n;
select public.stop_emails((select mail_id from public.guests where name = 'Aynı 1'));
select is((select count(*) from public.guests where email = 'b3@test.local'), 0::bigint, 'durdurma aynı adresin bütün misafir kayıtlarını kapsar');
select results_eq($$select email_updates from public.profiles where id in (pg_temp.id('a3'), pg_temp.id('b3')) order by id$$, 'values (true), (false)', 'aynı adresli üyeye de e-posta gitmez, başkası etkilenmez');

-- Zamanlanmış işlerde oturum yoktur; misafirler yine de haber almalı.
insert into public.rsvps (event_id, guest_id, status) select event_id, id, 'going' from public.guests where name = 'Aynı 2';
select set_config('request.jwt.claims', '', true);
update public.events set reminded_at = null where id = pg_temp.v('ev')::uuid;
select private.send_reminders();
select is((select count(*) from public.notifications n join public.guests g on g.id = n.guest_id where g.name = 'Aynı 2' and n.type = 'reminder'), 1::bigint, 'misafire de hatırlatma yazılır');
delete from public.guests where name in ('Aynı 1', 'Aynı 2');

-- Çıkarma, engelleme, şikâyet
set local role authenticated;
select pg_temp.login('a3');
select lives_ok(format('select public.remove_participant(%L)', (
  select p->>'id' from jsonb_array_elements(public.get_event(pg_temp.v('ev')::uuid)->'participants') p where p->>'name' = 'Deniz')), 'sahte misafir çıkarılır');
select lives_ok(format('select public.report(%L, %L, %L)', 'user', pg_temp.id('c3'), 'harassment'), 'üye şikâyet edilir');
select lives_ok(format('select public.block_user(%L)', pg_temp.id('c3')), 'üye engellenir');
select ok(not public.get_event(pg_temp.v('ev')::uuid)->'participants' @> '[{"name": "Cem"}]', 'engellenen etkinlikten çıkar');
select pg_temp.login('c3');
select throws_ok(format('select public.get_invite(%L)', pg_temp.v('tok')), 'link_invalid', 'engellenen linkle giremez');
select throws_ok($$select public.send_friend_request('pgtap_s_a')$$, 'user_not_found', 'engellenen istek gönderemez');
reset role;
select private.resolve_report((select id from public.reports where target_id = pg_temp.id('c3')), 'suspended');
set local role authenticated;
select throws_ok('select public.my_events()', 'account_suspended', 'askıya alınan hesap kullanılamaz');

-- Hesap silme
select pg_temp.login('d3');
select lives_ok(format('select public.respond(%L, null, %L)', 'going', pg_temp.v('tok')), 'Derya katılır');
select pg_temp.login('a3');
select lives_ok('select public.delete_account()', 'hesap silinir');
select is(pg_temp.count_of('d3', 'event_cancelled'), 1::bigint, 'katılana iptal haberi kalır');
reset role;
select is((select count(*) from auth.users where id = pg_temp.id('a3')) + (select count(*) from public.events where id = pg_temp.v('ev')::uuid), 0::bigint, 'hesap ve etkinlikleri kalmaz');

select is(
  (select array_agg(p.proname::text order by 1) from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute')),
  null, 'girişsiz istemci hiçbir işlevi çağıramaz');

select * from finish();
rollback;
