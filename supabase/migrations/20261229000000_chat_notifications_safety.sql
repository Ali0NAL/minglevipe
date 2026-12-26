-- Sohbet, bildirimler, hatırlatma, engelleme, şikâyet, içerik filtresi ve hesap silme.
--
-- Bildirimler tetikleyicilerle aynı işlemde public.notifications tablosuna yazılır. Web sunucusu
-- claim_deliveries ile sırayla alıp anlık bildirim ya da e-posta olarak gönderir.

create extension if not exists pg_net with schema extensions;

alter table public.profiles
  add column email_updates boolean not null default true,
  add column mail_id uuid not null unique default gen_random_uuid(),
  add column suspended_at timestamptz;
grant update (email_updates) on public.profiles to authenticated;
revoke select on public.profiles from authenticated;
grant select (id, username, display_name, is_adult, created_at, email_updates)
  on public.profiles to authenticated;

alter table public.guests
  add column email text check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add column mail_id uuid not null unique default gen_random_uuid();

alter table public.events add column reminded_at timestamptz;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (body = btrim(body) and char_length(body) between 1 and 1000),
  created_at timestamptz not null default clock_timestamp()
);
create index messages_event_idx on public.messages (event_id, created_at desc);
create index messages_user_id_idx on public.messages (user_id);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_id_idx on public.blocks (blocked_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null, -- misafirde boş
  target_type text not null check (target_type in ('event', 'message', 'user')),
  target_id uuid not null,
  reason text not null check (reason in ('spam', 'harassment', 'inappropriate', 'danger', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  -- İçerik sonradan silinse de incelenebilsin diye şikâyet anındaki hâli
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolution text check (resolution in ('dismissed', 'removed', 'suspended'))
);
create index reports_open_idx on public.reports (created_at) where resolved_at is null;
create index reports_reporter_id_idx on public.reports (reporter_id);

create table public.devices (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[[^\]]{1,100}\]$'),
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index devices_user_id_idx on public.devices (user_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete cascade,
  event_id uuid references public.events (id) on delete set null,
  type text not null check (type in ('event_updated', 'event_cancelled', 'promoted', 'date_set',
    'poll_tie', 'reminder', 'rsvp', 'message', 'friend_request', 'friend_accepted')),
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz,
  done_at timestamptz, -- gönderildi, gönderilecek yer yok ya da vazgeçildi
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  constraint notifications_one_owner check (num_nonnulls(user_id, guest_id) = 1)
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_guest_id_idx on public.notifications (guest_id);
create index notifications_event_id_idx on public.notifications (event_id);
create index notifications_pending_idx on public.notifications (next_attempt_at)
  where done_at is null;

alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.devices enable row level security;
alter table public.notifications enable row level security;
revoke all on public.messages, public.blocks, public.reports, public.devices, public.notifications
  from anon, authenticated;

-- İçerik filtresi ---------------------------------------------------------------
-- Yalnızca açık küfürleri durdurur; gerisi şikâyetle ele alınır. Liste Studio'dan büyütülebilir.

create table private.banned_words (word text primary key check (word ~ '^[a-z]+$'));
insert into private.banned_words values
  ('orospu'), ('orospucocugu'), ('siktir'), ('sikerim'), ('amcik'), ('yarrak'), ('pezevenk'),
  ('kahpe'), ('gavat'), ('ibne'), ('fuck'), ('fucking'), ('bitch'), ('nigger'), ('faggot');

create function private.check_content() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_text text;
begin
  select string_agg(to_jsonb(new) ->> field, ' ') into v_text from unnest(tg_argv) field;
  v_text := translate(lower(translate(v_text, 'İIŞĞÜÖÇ', 'iisguoc')), 'ışğüöç', 'isguoc');
  if exists (
    select 1 from regexp_split_to_table(v_text, '[^a-z]+') as t (word)
    join private.banned_words b on b.word = t.word
  ) then
    raise exception 'content_blocked';
  end if;
  return new;
end $$;

create trigger check_content before insert or update of title, description, area on public.events
  for each row execute function private.check_content('title', 'description', 'area');
create trigger check_content before insert or update of name on public.guests
  for each row execute function private.check_content('name');
create trigger check_content before insert on public.messages
  for each row execute function private.check_content('body');
create trigger check_content before insert or update of display_name, username on public.profiles
  for each row execute function private.check_content('display_name', 'username');

-- Yetki -------------------------------------------------------------------------

create or replace function private.require_profile() returns uuid
language plpgsql stable set search_path = '' as $$
declare v_suspended timestamptz;
begin
  select suspended_at into v_suspended from public.profiles where id = (select auth.uid());
  if not found then raise exception 'profile_required'; end if;
  if v_suspended is not null then raise exception 'account_suspended'; end if;
  return auth.uid();
end $$;

create function private.has_blocked(p_blocker uuid, p_blocked uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.blocks where blocker_id = p_blocker and blocked_id = p_blocked);
$$;

create or replace function private.can_view(p_event uuid, p_user uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.events e where e.id = p_event
      and not private.has_blocked(e.host_id, p_user)
      and (e.host_id = p_user
        or (e.visibility = 'friends' and private.are_friends(e.host_id, p_user))
        or exists (select 1 from public.rsvps where event_id = p_event and user_id = p_user)
        or exists (select 1 from public.poll_votes where event_id = p_event and user_id = p_user)));
$$;

create or replace function private.check_link_access(p_event uuid, p_user uuid, p_guest uuid)
returns void language plpgsql stable set search_path = '' as $$
declare v public.events;
begin
  select * into v from public.events where id = p_event;
  -- Engellendiği belli olmasın diye link geçersizmiş gibi davranılır.
  if private.has_blocked(v.host_id, p_user) then raise exception 'link_invalid'; end if;
  if v.visibility = 'friends'
    and p_guest is null and (p_user is null or not private.can_view(p_event, p_user)) then
    raise exception 'friends_only';
  end if;
end $$;

create function private.can_chat(p_event uuid, p_user uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.rsvps r join public.events e on e.id = r.event_id
    where r.event_id = p_event and r.user_id = p_user and r.status in ('going', 'maybe')
      and e.status <> 'polling' and not private.has_blocked(e.host_id, p_user));
$$;

create or replace function private.event_json(p_event uuid, p_user uuid, p_guest uuid)
returns jsonb language plpgsql stable set search_path = '' as $$
declare v public.events; v_my public.rsvps; v_host boolean; v_address text;
begin
  select * into strict v from public.events where id = p_event;
  select * into v_my from public.rsvps
  where event_id = p_event and (user_id = p_user or guest_id = p_guest);
  v_host := v.host_id is not distinct from p_user;
  select address into v_address from public.event_private where event_id = p_event;

  return jsonb_build_object(
    'id', v.id, 'title', v.title, 'description', v.description,
    'startsAt', v.starts_at, 'timeZone', v.time_zone, 'area', v.area,
    'capacity', v.capacity, 'status', v.status, 'addressApproval', v.address_approval,
    'visibility', v.visibility,
    'hostName', (select display_name from public.profiles where id = v.host_id),
    'isHost', v_host,
    'counts', (
      select jsonb_build_object(
        'going', count(*) filter (where status = 'going'),
        'maybe', count(*) filter (where status = 'maybe'),
        'waitlisted', count(*) filter (where status = 'waitlisted'))
      from public.rsvps where event_id = p_event),
    'myStatus', v_my.status,
    'myQueuePosition', case when v_my.status = 'waitlisted' then (
      select count(*) from public.rsvps
      where event_id = p_event and status = 'waitlisted' and queue <= v_my.queue) end,
    'guestName', (select name from public.guests where id = p_guest),
    'guestEmail', (select email from public.guests where id = p_guest),
    'canChat', p_user is not null and private.can_chat(p_event, p_user),
    'hasAddress', v_address is not null,
    'address', case when v_host or (v_my.status = 'going'
      and (not v.address_approval or v_my.address_approved)) then v_address end,
    'poll', case when v.status = 'polling' then private.poll_json(p_event, p_user, p_guest) end,
    -- Seçilen güne oy verdi ama henüz cevap vermedi: "Geliyorum" önerilir, kendisi onaylar.
    'votedForDate', v.status = 'scheduled' and v_my.id is null and exists (
      select 1 from public.poll_votes pv join public.poll_options o on o.id = pv.option_id
      where o.event_id = p_event and o.starts_at = v.starts_at
        and (pv.user_id = p_user or pv.guest_id = p_guest)),
    -- Yalnızca linki olan ya da misafir kişi listesini görmez, sayıları görür.
    'participants', case when v_host or v_my.user_id is not null then (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', r.id, 'userId', r.user_id, 'name', coalesce(p.display_name, g.name), 'status', r.status,
          'isGuest', r.guest_id is not null, 'isHost', r.user_id is not distinct from v.host_id,
          'addressApproved', case when v_host then r.address_approved end)
        order by array_position(array['going', 'waitlisted', 'maybe', 'declined'], r.status),
          r.queue, r.created_at), '[]')
      from public.rsvps r
      left join public.profiles p on p.id = r.user_id
      left join public.guests g on g.id = r.guest_id
      where r.event_id = p_event) else '[]'::jsonb end);
end $$;

-- Bildirim üretimi ----------------------------------------------------------------

create function private.notify(
  p_type text, p_user uuid, p_guest uuid, p_event uuid, p_data jsonb default '{}'
) returns void language sql set search_path = '' as $$
  insert into public.notifications (type, user_id, guest_id, event_id, data)
  select p_type, p_user, p_guest, p_event, p_data
  -- Aynı işlemde iki alan değişirse tek bildirim yazılır.
  where not exists (
    select 1 from public.notifications
    where type = p_type and created_at = now() and event_id is not distinct from p_event
      and p_event is not null and (user_id = p_user or guest_id = p_guest)
      and type <> 'rsvp');
$$;

create function private.event_data(p_event public.events) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('title', p_event.title, 'startsAt', p_event.starts_at,
    'timeZone', p_event.time_zone, 'area', p_event.area);
$$;

-- Etkinliğe cevap ya da oy vermiş herkes. İşlemi yapan kişiye haber gitmez.
create function private.notify_event(p_type text, p_event public.events, p_statuses text[])
returns void language sql set search_path = '' as $$
  select private.notify(p_type, a.user_id, a.guest_id, p_event.id, private.event_data(p_event))
  from (
    select user_id, guest_id from public.rsvps
    where event_id = p_event.id and status = any (p_statuses)
    union
    select v.user_id, v.guest_id from public.poll_votes v
    where v.event_id = p_event.id and p_type in ('date_set', 'event_cancelled', 'event_updated')
      and not exists (select 1 from public.rsvps r where r.event_id = v.event_id
        and (r.user_id = v.user_id or r.guest_id = v.guest_id))
  ) a where a.user_id is distinct from (select auth.uid());
$$;

create function private.on_event_updated() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.starts_at is distinct from old.starts_at then
    update public.events set reminded_at = null where id = new.id and reminded_at is not null;
  end if;
  if old.status <> 'cancelled' and new.status = 'cancelled' then
    perform private.notify_event('event_cancelled', new, '{going,maybe,waitlisted}');
  elsif old.status = 'polling' and new.status = 'scheduled' then
    perform private.notify_event('date_set', new, '{going}');
  elsif new.status = 'scheduled' and (new.starts_at, new.time_zone, new.area)
    is distinct from (old.starts_at, old.time_zone, old.area) then
    perform private.notify_event('event_updated', new, '{going,maybe,waitlisted}');
  end if;
  return null;
end $$;
create trigger notify after update of status, starts_at, time_zone, area on public.events
  for each row execute function private.on_event_updated();

create function private.on_address_updated() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v public.events;
begin
  select * into v from public.events where id = new.event_id;
  if v.status = 'scheduled' then perform private.notify_event('event_updated', v, '{going}'); end if;
  return null;
end $$;
create trigger notify after update of address on public.event_private
  for each row when (old.address is distinct from new.address)
  execute function private.on_address_updated();

create function private.on_rsvp() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v public.events; v_old text;
begin
  if tg_op = 'UPDATE' then v_old := old.status; end if;
  if v_old is not distinct from new.status then return null; end if;
  select * into v from public.events where id = new.event_id;
  if new.user_id = v.host_id then return null; end if;
  if v_old = 'waitlisted' and new.status = 'going' then
    perform private.notify('promoted', new.user_id, new.guest_id, v.id, private.event_data(v));
  else
    perform private.notify('rsvp', v.host_id, null, v.id, private.event_data(v)
      || jsonb_build_object('status', new.status, 'name', coalesce(
        (select display_name from public.profiles where id = new.user_id),
        (select name from public.guests where id = new.guest_id))));
  end if;
  return null;
end $$;
create trigger notify after insert or update of status on public.rsvps
  for each row execute function private.on_rsvp();

create function private.on_poll_closed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v public.events;
begin
  select * into v from public.events where id = new.event_id;
  if v.status = 'polling' then
    perform private.notify('poll_tie', v.host_id, null, v.id, private.event_data(v));
  end if;
  return null;
end $$;
create trigger notify after update of closed_at on public.polls
  for each row when (old.closed_at is null and new.closed_at is not null)
  execute function private.on_poll_closed();

create function private.on_friendship() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.notify('friend_request', new.addressee_id, null, null, jsonb_build_object(
      'name', (select display_name from public.profiles where id = new.requester_id)));
  else
    perform private.notify('friend_accepted', new.requester_id, null, null, jsonb_build_object(
      'name', (select display_name from public.profiles where id = new.addressee_id)));
  end if;
  return null;
end $$;
create trigger notify_request after insert on public.friendships
  for each row execute function private.on_friendship();
create trigger notify_accepted after update of accepted_at on public.friendships
  for each row when (old.accepted_at is null and new.accepted_at is not null)
  execute function private.on_friendship();

create function private.check_friendship_blocked() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.has_blocked(new.requester_id, new.addressee_id)
    or private.has_blocked(new.addressee_id, new.requester_id) then
    raise exception 'user_not_found';
  end if;
  return new;
end $$;
create trigger check_blocked before insert on public.friendships
  for each row execute function private.check_friendship_blocked();

-- Bir gün önceden açılan etkinlikte 24 saat, sonradan açılanda 2 saat kala hatırlatır.
create function private.send_reminders() returns void
language plpgsql set search_path = '' as $$
declare v public.events;
begin
  for v in
    update public.events set reminded_at = now()
    where status = 'scheduled' and reminded_at is null and starts_at > now()
      and starts_at <= now() + case when created_at <= starts_at - interval '24 hours'
        then interval '24 hours' else interval '2 hours' end
    returning *
  loop
    perform private.notify_event('reminder', v, '{going}');
  end loop;
end $$;

-- Sohbet ----------------------------------------------------------------------------

create function private.message_json(m public.messages, p_user uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'userId', m.user_id, 'body', m.body,
    'createdAt', m.created_at, 'mine', m.user_id = p_user,
    'name', (select display_name from public.profiles where id = m.user_id));
$$;

-- Kanala içerik değil yalnızca "değişti" haberi gider; istemci list_messages ile okur.
create function private.on_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_event uuid := coalesce(new.event_id, old.event_id);
begin
  perform realtime.send('{}'::jsonb, 'changed', 'event:' || v_event, true);
  if tg_op = 'INSERT' then
    -- Okunmamış mesaj bildirimi varken yenisi eklenmez; telefon her mesajda çalmaz.
    insert into public.notifications (type, user_id, event_id, data)
    select 'message', r.user_id, v_event, private.event_data(e) || jsonb_build_object(
      'name', (select display_name from public.profiles where id = new.user_id))
    from public.rsvps r join public.events e on e.id = r.event_id
    where r.event_id = v_event and r.status in ('going', 'maybe') and r.user_id <> new.user_id
      and not private.has_blocked(r.user_id, new.user_id)
      and not exists (select 1 from public.notifications n where n.user_id = r.user_id
        and n.event_id = v_event and n.type = 'message' and n.read_at is null);
  end if;
  return null;
end $$;
create trigger notify after insert or delete on public.messages
  for each row execute function private.on_message();

create function public.can_join_channel(p_topic text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_topic !~ '^event:[0-9a-f-]{36}$' then return false; end if;
  return private.can_chat(substr(p_topic, 7)::uuid, auth.uid());
end $$;
create policy "Sohbet kanalını dinler" on realtime.messages
  for select to authenticated using (public.can_join_channel((select realtime.topic())));

create function public.list_messages(p_event uuid, p_before timestamptz default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  if not private.can_chat(p_event, v_user) then raise exception 'chat_not_allowed'; end if;
  update public.notifications set read_at = now()
  where user_id = v_user and event_id = p_event and type = 'message' and read_at is null;
  return (
    select coalesce(jsonb_agg(private.message_json(m, v_user) order by m.created_at), '[]')
    from (
      select * from public.messages
      where event_id = p_event and (p_before is null or created_at < p_before)
        and not private.has_blocked(v_user, user_id)
      order by created_at desc limit 50) m);
end $$;

create function public.send_message(p_event uuid, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v public.messages;
begin
  if not private.can_chat(p_event, v_user) then raise exception 'chat_not_allowed'; end if;
  perform private.check_rate('message:' || v_user, 20, interval '1 minute');
  insert into public.messages (event_id, user_id, body) values (p_event, v_user, btrim(p_body))
  returning * into v;
  return private.message_json(v, v_user);
end $$;

-- Kişi kendi mesajını, düzenleyen etkinliğindeki her mesajı siler.
create function public.delete_message(p_message uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  delete from public.messages m using public.events e
  where m.id = p_message and e.id = m.event_id and v_user in (m.user_id, e.host_id);
end $$;

-- Bildirim listesi ve cihazlar ----------------------------------------------------------

create function public.my_notifications() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'type', n.type,
      'eventId', n.event_id, 'data', n.data, 'createdAt', n.created_at,
      'read', n.read_at is not null) order by n.created_at desc), '[]')
    from (select * from public.notifications where user_id = v_user
      order by created_at desc limit 50) n);
end $$;

create function public.unread_count() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.notifications
  where user_id = (select auth.uid()) and read_at is null;
$$;

create function public.mark_notifications_read() returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now()
  where user_id = (select auth.uid()) and read_at is null;
$$;

-- Telefonu başka hesap kullanmaya başlarsa bildirimler yeni hesaba geçer.
create function public.register_device(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  insert into public.devices (token, user_id) values (p_token, v_user)
  on conflict (token) do update set user_id = excluded.user_id;
end $$;

create function public.unregister_device(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.devices where token = p_token and user_id = (select auth.uid());
$$;

-- Gönderim: yalnızca web sunucusu ---------------------------------------------------------

-- Sıradakileri ayırır ve sonraki deneme zamanını ileri alır; sunucu yarıda kalsa da kaybolmaz.
create function public.claim_deliveries() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_result jsonb;
begin
  update public.notifications set done_at = now()
  where done_at is null and (attempts >= 5 or created_at < now() - interval '1 day');

  with picked as (
    select id from public.notifications
    where done_at is null and next_attempt_at <= now()
    order by next_attempt_at limit 100 for update skip locked
  ), claimed as (
    update public.notifications n set attempts = attempts + 1,
      next_attempt_at = now() + interval '1 minute' * power(2, attempts + 1)
    from picked where n.id = picked.id returning n.*
  ), addressed as (
    select c.id, c.type, c.data, c.event_id, c.guest_id is not null as is_guest,
      coalesce(p.mail_id, g.mail_id) as mail_id,
      (select jsonb_agg(d.token) from public.devices d where d.user_id = c.user_id) as tokens,
      -- E-posta yalnızca planı etkileyen haberlerde ve telefonu bağlı olmayanlara gider.
      case when c.type not in ('rsvp', 'message', 'friend_request', 'friend_accepted')
        then coalesce(g.email, case when p.email_updates then u.email end) end as email
    from claimed c
    left join public.profiles p on p.id = c.user_id
    left join auth.users u on u.id = c.user_id
    left join public.guests g on g.id = c.guest_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'type', type, 'data', data,
    'eventId', event_id, 'isGuest', is_guest, 'mailId', mail_id,
    'tokens', coalesce(tokens, '[]'), 'email', case when tokens is null then email end)), '[]')
  into v_result from addressed;
  return v_result;
end $$;

create function public.finish_deliveries(p_ids uuid[], p_dead_tokens text[] default '{}')
returns void language sql security definer set search_path = '' as $$
  update public.notifications set done_at = now() where id = any (p_ids);
  delete from public.devices where token = any (p_dead_tokens);
$$;

create function public.stop_emails(p_mail_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.profiles set email_updates = false where mail_id = p_mail_id;
  update public.guests set email = null where mail_id = p_mail_id;
$$;

-- Adres ve anahtar Vault'ta durur: deliver_url, deliver_secret (README). Yoksa hiçbir şey yapmaz.
create function private.kick_delivery() returns void
language plpgsql set search_path = '' as $$
declare v_url text; v_secret text;
begin
  if not exists (
    select 1 from public.notifications where done_at is null and next_attempt_at <= now()
  ) then return; end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'deliver_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'deliver_secret';
  if v_url is null or v_secret is null then return; end if;
  perform net.http_post(url := v_url, timeout_milliseconds := 30000, headers := jsonb_build_object(
    'Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret));
end $$;

-- Engelleme, çıkarma, şikâyet -----------------------------------------------------------------

-- Kişinin cevabını ve oylarını siler, boşalan yeri yedeğe verir.
create function private.remove_from_event(p_event uuid, p_user uuid) returns void
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.events where id = p_event for update;
  delete from public.rsvps where event_id = p_event and user_id = p_user;
  delete from public.poll_votes where event_id = p_event and user_id = p_user;
  perform private.promote_waitlist(p_event);
end $$;

create function private.active_events_of(p_user uuid, p_host uuid) returns setof uuid
language sql stable set search_path = '' as $$
  select e.id from public.events e
  where e.status <> 'cancelled' and (e.status = 'polling' or e.starts_at > now())
    and (p_host is null or e.host_id = p_host) and e.host_id <> p_user
    and (exists (select 1 from public.rsvps where event_id = e.id and user_id = p_user)
      or exists (select 1 from public.poll_votes where event_id = e.id and user_id = p_user))
  order by e.id;
$$;

create function public.block_user(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_event uuid;
begin
  if p_user = v_user or not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'user_not_found';
  end if;
  insert into public.blocks (blocker_id, blocked_id) values (v_user, p_user)
  on conflict do nothing;
  delete from public.friendships
  where (requester_id = p_user and addressee_id = v_user)
    or (requester_id = v_user and addressee_id = p_user);
  for v_event in select private.active_events_of(p_user, v_user) loop
    perform private.remove_from_event(v_event, p_user);
  end loop;
end $$;

create function public.unblock_user(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.blocks where blocker_id = (select auth.uid()) and blocked_id = p_user;
$$;

create function public.list_blocks() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'username', p.username,
    'displayName', p.display_name) order by p.display_name), '[]')
  from public.blocks b join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = (select auth.uid());
$$;

create function public.remove_participant(p_rsvp uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_event public.events; v public.rsvps;
begin
  select * into v from public.rsvps where id = p_rsvp;
  v_event := private.lock_hosted_event(v.event_id);
  if v.user_id = v_event.host_id then raise exception 'invalid_input'; end if;
  if v.guest_id is not null then delete from public.guests where id = v.guest_id; end if;
  perform private.remove_from_event(v_event.id, v.user_id);
end $$;

create function private.add_report(
  p_reporter uuid, p_type text, p_target uuid, p_reason text, p_note text
) returns void language plpgsql set search_path = '' as $$
declare v_snapshot jsonb;
begin
  if p_type = 'event' then
    select to_jsonb(e) into v_snapshot from public.events e where id = p_target;
  elsif p_type = 'message' then
    select to_jsonb(m) into v_snapshot from public.messages m where id = p_target;
  elsif p_type = 'user' then
    select jsonb_build_object('username', username, 'display_name', display_name)
    into v_snapshot from public.profiles where id = p_target;
  end if;
  if v_snapshot is null then raise exception 'invalid_input'; end if;
  insert into public.reports (reporter_id, target_type, target_id, reason, note, snapshot)
  values (p_reporter, p_type, p_target, p_reason, btrim(coalesce(p_note, '')), v_snapshot);
end $$;

create function public.report(p_type text, p_target uuid, p_reason text, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  perform private.check_rate('report:' || v_user, 20, interval '1 hour');
  if p_type = 'message' and not exists (
    select 1 from public.messages where id = p_target and private.can_chat(event_id, v_user)
  ) then
    raise exception 'invalid_input';
  end if;
  perform private.add_report(v_user, p_type, p_target, p_reason, p_note);
end $$;

create function public.guest_report(p_token text, p_reason text, p_note text, p_ip_hash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_rate('report-ip:' || p_ip_hash, 10, interval '1 hour');
  perform private.add_report(null, 'event', private.event_by_token(p_token), p_reason, p_note);
end $$;

-- Şikâyeti sonuçlandırır. Yalnızca yönetici, Studio'nun SQL ekranından çalıştırır (README).
create function private.resolve_report(p_report uuid, p_resolution text) returns void
language plpgsql set search_path = '' as $$
declare r public.reports; v_user uuid;
begin
  select * into strict r from public.reports where id = p_report for update;
  v_user := coalesce((r.snapshot ->> 'host_id')::uuid, (r.snapshot ->> 'user_id')::uuid,
    case when r.target_type = 'user' then r.target_id end);
  if p_resolution in ('removed', 'suspended') then
    delete from public.messages where r.target_type = 'message' and id = r.target_id;
    update public.events set status = 'cancelled'
    where r.target_type = 'event' and id = r.target_id;
  end if;
  if p_resolution = 'suspended' then
    update public.profiles set suspended_at = now() where id = v_user;
    update public.events set status = 'cancelled'
    where host_id = v_user and (status = 'polling' or starts_at > now());
  end if;
  update public.reports set resolved_at = now(), resolution = p_resolution where id = p_report;
end $$;

-- Hesap silme ------------------------------------------------------------------------------------

-- Kişinin etkinlikleri de silinir; katılanlara önce iptal haberi yazılır.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_event uuid;
begin
  if v_user is null then raise exception 'profile_required'; end if;
  update public.events set status = 'cancelled'
  where host_id = v_user and (status = 'polling' or starts_at > now());
  for v_event in select private.active_events_of(v_user, null) loop
    perform private.remove_from_event(v_event, v_user);
  end loop;
  delete from auth.users where id = v_user;
end $$;

-- Misafir işlevleri: isteğe bağlı e-posta -------------------------------------------------------------

-- null: dokunma, boş: sil
create function private.save_guest_email(p_guest uuid, p_email text) returns void
language plpgsql set search_path = '' as $$
declare v_email text := nullif(lower(btrim(p_email)), '');
begin
  if p_email is null then return; end if;
  if v_email is not null and not exists (
    select 1 from public.guests where id = p_guest and email = v_email
  ) then
    -- Başkasının adresine etkinlik haberi yağdırılmasın.
    perform private.check_rate('guest-email:' || v_email, 10, interval '1 day');
  end if;
  update public.guests set email = v_email where id = p_guest;
end $$;

drop function public.guest_respond;
create function public.guest_respond(
  p_token text, p_name text, p_status text, p_ip_hash text, p_edit_token text default null,
  p_email text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token); v_guest record;
begin
  perform private.check_link_access(v_event, null, private.guest_by_token(v_event, p_edit_token));
  v_guest := private.upsert_guest(v_event, p_name, p_edit_token, p_ip_hash);
  perform private.save_guest_email(v_guest.guest_id, p_email);
  perform private.apply_rsvp(v_event, null, v_guest.guest_id, p_status);
  return jsonb_build_object('eventId', v_event, 'editToken', v_guest.new_token);
end $$;

drop function public.guest_vote;
create function public.guest_vote(
  p_token text, p_name text, p_options uuid[], p_ip_hash text, p_edit_token text default null,
  p_email text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token); v_guest record;
begin
  perform private.check_link_access(v_event, null, private.guest_by_token(v_event, p_edit_token));
  v_guest := private.upsert_guest(v_event, p_name, p_edit_token, p_ip_hash);
  perform private.save_guest_email(v_guest.guest_id, p_email);
  perform private.apply_votes(v_event, null, v_guest.guest_id, p_options);
  return jsonb_build_object('eventId', v_event, 'editToken', v_guest.new_token);
end $$;

-- Misafirler gibi sohbet ve bildirimler de 90 gün sonra silinir.
create function private.delete_old_messages() returns void
language sql set search_path = '' as $$
  delete from public.messages m using public.events e
  where e.id = m.event_id and coalesce(e.starts_at, e.created_at) < now() - interval '90 days';
  delete from public.notifications where created_at < now() - interval '90 days';
$$;

select cron.schedule('send-reminders', '*/5 * * * *', 'select private.send_reminders()');
select cron.schedule('kick-delivery', '* * * * *', 'select private.kick_delivery()');
select cron.schedule('delete-old-messages', '27 3 * * *', 'select private.delete_old_messages()');

revoke execute on all functions in schema private from public;
-- PostgreSQL yeni işlevi herkese açar ve şema düzeyindeki varsayılan bunu geri alamaz. Bu yüzden
-- hem mevcutlar hem de bundan sonrakiler için kapatılır; üye yetkileri ayrıca verilir.
revoke execute on all functions in schema public from public, anon;
alter default privileges revoke execute on functions from public;
grant execute on function
  public.can_join_channel, public.list_messages, public.send_message, public.delete_message,
  public.my_notifications, public.unread_count, public.mark_notifications_read,
  public.register_device, public.unregister_device, public.block_user, public.unblock_user,
  public.list_blocks, public.remove_participant, public.report, public.delete_account
to authenticated;
grant execute on function
  public.guest_respond, public.guest_vote, public.guest_report, public.claim_deliveries,
  public.finish_deliveries, public.stop_emails
to service_role;
