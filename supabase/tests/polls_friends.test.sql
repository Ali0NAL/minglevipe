begin;
alter default privileges grant execute on functions to public; -- yalnızca aşağıdaki pg_temp yardımcıları için
create extension if not exists pgtap with schema extensions;
select plan(35);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a2', 'a2@test.local'),
  ('00000000-0000-0000-0000-0000000000b2', 'b2@test.local'),
  ('00000000-0000-0000-0000-0000000000c2', 'c2@test.local');
insert into public.profiles (id, username, display_name, is_adult) values
  ('00000000-0000-0000-0000-0000000000a2', 'pgtap_pf_a', 'Ayşe', true),
  ('00000000-0000-0000-0000-0000000000b2', 'pgtap_pf_b', 'Burak', true),
  ('00000000-0000-0000-0000-0000000000c2', 'pgtap_pf_c', 'Cem', true);
create temp table v (k text primary key, val text);
grant all on v to authenticated, service_role;
create function pg_temp.v(text) returns text language sql as 'select val from v where k = $1';
create function pg_temp.login(p text) returns void language sql as
  $$select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p)::text, true)$$;
create function pg_temp.poll(p_visibility text, p_closes timestamptz, variadic p_days int[]) returns text language sql as $$
  select public.create_event('Sinema', '', null, 'Europe/Istanbul', 'Moda', null, null, false, p_visibility,
    (select array_agg(now() + make_interval(days => d)) from unnest(p_days) d), p_closes)::text $$;
create function pg_temp.opt(p_event text, n int) returns uuid language sql as $$
  select (public.get_event(p_event::uuid)#>>array['poll', 'options', (n - 1)::text, 'id'])::uuid $$;

set local role authenticated;
select pg_temp.login('a2');

-- Oylama kuralları
select throws_ok($$select pg_temp.poll('link', now() + interval '1 hour', 2)$$, 'invalid_input', 'tek seçenekli oylama olmaz');
select throws_ok($$select pg_temp.poll('link', now() + interval '1 hour', 2, 2)$$, 'invalid_input', 'aynı gün iki kez olmaz');
select throws_ok($$select pg_temp.poll('link', now() + interval '3 days', 2, 4)$$, 'poll_closes_late', 'oylama ilk günden önce bitmeli');
insert into v select 'ev', pg_temp.poll('link', now() + interval '1 day', 2, 3, 4);
insert into v select 'tok', public.create_event_link(pg_temp.v('ev')::uuid, false);
insert into v select 'o' || n, pg_temp.opt(pg_temp.v('ev'), n)::text from generate_series(1, 3) n;
select throws_ok('select * from public.poll_votes', '42501', null, 'oy tablosu doğrudan okunamaz');

select pg_temp.login('b2');
select throws_ok(format('select public.vote(array[%L]::uuid[], %L)', pg_temp.v('o1'), pg_temp.v('ev')), 'event_not_found', 'linksiz üye oy veremez');
select throws_ok(format('select public.respond(%L, null, %L)', 'going', pg_temp.v('tok')), 'event_polling', 'gün belli olmadan cevap verilmez');
select throws_ok(format('select public.vote(array[gen_random_uuid()], null, %L)', pg_temp.v('tok')), 'invalid_input', 'başka oylamanın seçeneği kabul edilmez');
select is(jsonb_path_query_array(public.vote(array[pg_temp.v('o1'), pg_temp.v('o2')]::uuid[], null, pg_temp.v('tok')), '$.poll.options[*].votes'), '[1, 1, 0]', 'birden çok güne oy verilir');
select is(jsonb_path_query_array(public.vote(array[pg_temp.v('o2')]::uuid[], pg_temp.v('ev')::uuid), '$.poll.options[*].votes'), '[0, 1, 0]', 'yeni oy eskisinin yerine geçer');
select is(jsonb_array_length(public.my_events()), 1, 'oy verilen etkinlik planlarda görünür');
select throws_ok(format('select public.finalize_poll(%L, %L)', pg_temp.v('ev'), pg_temp.v('o1')), 'event_not_found', 'başkası günü kesinleştiremez');

reset role;
set local role service_role;
insert into v select 'edit', public.guest_vote(pg_temp.v('tok'), 'Deniz', array[pg_temp.v('o1')]::uuid[], 'ip2')->>'editToken';
select is(public.guest_get_invite(pg_temp.v('tok'), pg_temp.v('edit'))#>>'{poll,options,0,mine}', 'true', 'misafir oy verir');

-- Eşitlik: karar düzenleyende
reset role;
update public.polls set closes_at = now() - interval '1 second' where event_id = pg_temp.v('ev')::uuid;
select private.close_due_polls();
select is((select status from public.events where id = pg_temp.v('ev')::uuid), 'polling', 'eşitlikte otomatik karar verilmez');
select isnt((select closed_at from public.polls where event_id = pg_temp.v('ev')::uuid), null, 'eşitlikte de oylama kapanır');
set local role authenticated;
select throws_ok(format('select public.vote(array[%L]::uuid[], %L)', pg_temp.v('o1'), pg_temp.v('ev')), 'poll_closed', 'kapanan oylamaya oy verilmez');
select pg_temp.login('a2');
select public.finalize_poll(pg_temp.v('ev')::uuid, pg_temp.v('o2')::uuid);
select is(public.get_event(pg_temp.v('ev')::uuid)->>'status', 'scheduled', 'düzenleyen günü kesinleştirir');
select pg_temp.login('b2');
select ok((public.get_event(pg_temp.v('ev')::uuid)->>'votedForDate')::boolean, 'seçilen güne oy verene geliyorum önerilir');
select is(public.get_event(pg_temp.v('ev')::uuid)->>'myStatus', null, 'ama cevabı onun yerine verilmez');
select ok(not (public.respond('going', pg_temp.v('ev')::uuid)->>'votedForDate')::boolean, 'cevaplayınca öneri kalkar');

-- Tek kazanan: kendiliğinden kesinleşir; oy vermeyen seçenek etkilemez
select pg_temp.login('a2');
insert into v select 'ev2', pg_temp.poll('friends', now() + interval '1 day', 2, 3);
insert into v select 'tok2', public.create_event_link(pg_temp.v('ev2')::uuid, false);
insert into v select 'p2', pg_temp.opt(pg_temp.v('ev2'), 2)::text;
select public.vote(array[pg_temp.v('p2')]::uuid[], pg_temp.v('ev2')::uuid);
reset role;
update public.polls set closes_at = now() where event_id = pg_temp.v('ev2')::uuid;
select private.close_due_polls();
select is((select starts_at from public.events where id = pg_temp.v('ev2')::uuid), now() + interval '3 days', 'kazanan gün etkinliğin günü olur');

-- Arkadaşlık ve "yalnızca arkadaşlar"
set local role service_role;
select throws_ok(format('select public.guest_get_invite(%L)', pg_temp.v('tok2')), 'friends_only', 'misafir arkadaş etkinliğini göremez');
reset role;
set local role authenticated;
select pg_temp.login('b2');
select throws_ok(format('select public.get_invite(%L)', pg_temp.v('tok2')), 'friends_only', 'arkadaş olmayan üyeye link yetmez');
select throws_ok($$select public.send_friend_request('yok_boyle')$$, 'user_not_found', 'olmayan kişiye istek gitmez');
select throws_ok($$select public.send_friend_request('pgtap_pf_b')$$, 'friend_self', 'kişi kendini ekleyemez');
select public.send_friend_request(' PGTAP_pf_a ');
select is(public.list_friends()#>>'{0,state}', 'outgoing', 'istek beklemede');
select throws_ok(format('select public.get_event(%L)', pg_temp.v('ev2')), 'event_not_found', 'bekleyen istek yetki vermez');
select throws_ok($$select public.accept_friend_request('00000000-0000-0000-0000-0000000000a2')$$, 'user_not_found', 'kişi kendi isteğini kabul edemez');
select pg_temp.login('a2');
select is(public.list_friends()#>>'{0,state}', 'incoming', 'istek karşı tarafa düşer');
select public.accept_friend_request('00000000-0000-0000-0000-0000000000b2');
select pg_temp.login('b2');
select is(public.get_event(pg_temp.v('ev2')::uuid)->>'title', 'Sinema', 'arkadaş linksiz görür');
select is(jsonb_array_length(public.my_events()), 2, 'arkadaşın etkinliği planlarda görünür');
select pg_temp.login('c2');
select is(public.my_events(), '[]', 'yabancı hiçbir şey görmez');
select public.send_friend_request('pgtap_pf_b');
select pg_temp.login('b2');
select public.send_friend_request('pgtap_pf_c');
select is((select count(*)::int from jsonb_array_elements(public.list_friends()) f where f->>'state' = 'friend'), 2, 'karşılıklı istek arkadaşlığa döner');
select public.remove_friend('00000000-0000-0000-0000-0000000000a2');
select throws_ok(format('select public.get_event(%L)', pg_temp.v('ev2')), 'event_not_found', 'arkadaşlık bitince görünmez');

-- Eski misafir verisi
reset role;
update public.events set starts_at = now() - interval '91 days' where id = pg_temp.v('ev')::uuid;
select private.delete_old_guest_data();
select is_empty(format('select 1 from public.guests where event_id = %L', pg_temp.v('ev')), '90 gün sonra misafir verisi silinir');
select is((select count(*)::int from cron.job where jobname in ('close-due-polls', 'delete-old-guest-data') and active), 2, 'zamanlanmış işler kurulu');

select * from finish();
rollback;
