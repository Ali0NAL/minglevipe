-- Gün oylaması, otomatik kapanış ve arkadaşlar.
-- Kilit kuralı aynı: oyu ya da cevabı değiştiren her işlev önce etkinlik satırını kilitler.

create extension if not exists pg_cron with schema pg_catalog;

alter table public.events
  drop constraint events_status_check,
  add constraint events_status_check check (status in ('polling', 'scheduled', 'cancelled')),
  add column visibility text not null default 'link' check (visibility in ('link', 'friends'));

create table public.polls (
  event_id uuid primary key references public.events (id) on delete cascade,
  closes_at timestamptz not null,
  -- Kapandı ama etkinlik hâlâ "polling" ise eşitlik var; kararı düzenleyen verir.
  closed_at timestamptz
);
create index polls_open_idx on public.polls (closes_at) where closed_at is null;

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.polls (event_id) on delete cascade,
  starts_at timestamptz not null,
  unique (event_id, starts_at)
);

create table public.poll_votes (
  option_id uuid not null references public.poll_options (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete cascade,
  constraint poll_votes_one_owner check (num_nonnulls(user_id, guest_id) = 1),
  unique (option_id, user_id),
  unique (option_id, guest_id)
);
create index poll_votes_event_id_idx on public.poll_votes (event_id);
create index poll_votes_user_id_idx on public.poll_votes (user_id);
create index poll_votes_guest_id_idx on public.poll_votes (guest_id);

create table public.friendships (
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
-- İki kişi arasında, yönü ne olursa olsun tek kayıt bulunur.
create unique index friendships_pair_idx on public.friendships
  (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_addressee_id_idx on public.friendships (addressee_id);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.friendships enable row level security;
revoke all on public.polls, public.poll_options, public.poll_votes, public.friendships
  from anon, authenticated;

-- Görme yetkisi --------------------------------------------------------------

create function private.are_friends(p_a uuid, p_b uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.friendships
    where accepted_at is not null
      and least(requester_id, addressee_id) = least(p_a, p_b)
      and greatest(requester_id, addressee_id) = greatest(p_a, p_b));
$$;

create or replace function private.can_view(p_event uuid, p_user uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.rsvps where event_id = p_event and user_id = p_user)
    or exists (select 1 from public.poll_votes where event_id = p_event and user_id = p_user)
    or exists (
      select 1 from public.events where id = p_event and (host_id = p_user
        or (visibility = 'friends' and private.are_friends(host_id, p_user))));
$$;

-- Linkle gelen kişi. "Yalnızca arkadaşlar" etkinliğinde link tek başına yetmez.
create function private.check_link_access(p_event uuid, p_user uuid, p_guest uuid) returns void
language plpgsql stable set search_path = '' as $$
begin
  if (select visibility from public.events where id = p_event) = 'friends'
    and p_guest is null and (p_user is null or not private.can_view(p_event, p_user)) then
    raise exception 'friends_only';
  end if;
end $$;

-- Üyenin etkinliği: linkle ya da görme yetkisiyle
create function private.member_event(p_event uuid, p_token text, p_user uuid) returns uuid
language plpgsql stable set search_path = '' as $$
declare v_event uuid := p_event;
begin
  if p_token is not null then
    v_event := private.event_by_token(p_token);
    perform private.check_link_access(v_event, p_user, null);
  elsif v_event is null or not private.can_view(v_event, p_user) then
    raise exception 'event_not_found';
  end if;
  return v_event;
end $$;

create or replace function private.apply_rsvp(
  p_event uuid, p_user uuid, p_guest uuid, p_status text
) returns void language plpgsql set search_path = '' as $$
declare v_event public.events; v_old public.rsvps; v_status text := p_status;
begin
  if p_status is null or p_status not in ('going', 'maybe', 'declined') then
    raise exception 'invalid_input';
  end if;
  select * into v_event from public.events where id = p_event for update;
  if v_event.status = 'cancelled' then raise exception 'event_cancelled'; end if;
  if v_event.status = 'polling' then raise exception 'event_polling'; end if;
  if v_event.starts_at <= now() then raise exception 'event_started'; end if;
  if v_event.host_id = p_user then raise exception 'host_always_going'; end if;

  select * into v_old from public.rsvps
  where event_id = p_event and (user_id = p_user or guest_id = p_guest);

  if p_status = 'going' then
    if v_old.status in ('going', 'waitlisted') then return; end if;
    if v_event.capacity <= (
      select count(*) from public.rsvps where event_id = p_event and status = 'going'
    ) then
      v_status := 'waitlisted';
    end if;
  end if;

  if v_old.id is null then
    insert into public.rsvps (event_id, user_id, guest_id, status, queue)
    values (p_event, p_user, p_guest, v_status,
      case when v_status = 'waitlisted' then nextval('public.rsvp_queue') end);
  else
    update public.rsvps set status = v_status, address_approved = false,
      queue = case when v_status = 'waitlisted' then nextval('public.rsvp_queue') end
    where id = v_old.id;
  end if;
  if v_old.status = 'going' then perform private.promote_waitlist(p_event); end if;
end $$;

-- Oylama ----------------------------------------------------------------------

create function private.poll_json(p_event uuid, p_user uuid, p_guest uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'closesAt', p.closes_at, 'closedAt', p.closed_at,
    'voters', (
      select count(distinct coalesce(user_id, guest_id))
      from public.poll_votes where event_id = p_event),
    'options', (
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'startsAt', o.starts_at,
        'votes', (select count(*) from public.poll_votes where option_id = o.id),
        'mine', exists (
          select 1 from public.poll_votes
          where option_id = o.id and (user_id = p_user or guest_id = p_guest))
      ) order by o.starts_at)
      from public.poll_options o where o.event_id = p_event))
  from public.polls p where p.event_id = p_event;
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
          'id', r.id, 'name', coalesce(p.display_name, g.name), 'status', r.status,
          'isGuest', r.guest_id is not null, 'isHost', r.user_id is not distinct from v.host_id,
          'addressApproved', case when v_host then r.address_approved end)
        order by array_position(array['going', 'waitlisted', 'maybe', 'declined'], r.status),
          r.queue, r.created_at), '[]')
      from public.rsvps r
      left join public.profiles p on p.id = r.user_id
      left join public.guests g on g.id = r.guest_id
      where r.event_id = p_event) else '[]'::jsonb end);
end $$;

create function private.apply_votes(p_event uuid, p_user uuid, p_guest uuid, p_options uuid[])
returns void language plpgsql set search_path = '' as $$
declare v_event public.events;
begin
  select * into v_event from public.events where id = p_event for update;
  if v_event.status = 'cancelled' then raise exception 'event_cancelled'; end if;
  if v_event.status <> 'polling' or not exists (
    select 1 from public.polls
    where event_id = p_event and closed_at is null and closes_at > now()
  ) then
    raise exception 'poll_closed';
  end if;
  if p_options is null or exists (
    select 1 from unnest(p_options) as chosen (id)
    where not exists (
      select 1 from public.poll_options o where o.id = chosen.id and o.event_id = p_event)
  ) then
    raise exception 'invalid_input';
  end if;
  delete from public.poll_votes
  where event_id = p_event and (user_id = p_user or guest_id = p_guest);
  insert into public.poll_votes (option_id, event_id, user_id, guest_id)
  select distinct chosen.id, p_event, p_user, p_guest from unnest(p_options) as chosen (id);
end $$;

create function private.schedule_option(p_event uuid, p_option uuid) returns void
language plpgsql set search_path = '' as $$
declare v_starts_at timestamptz;
begin
  select starts_at into v_starts_at from public.poll_options
  where id = p_option and event_id = p_event;
  if v_starts_at is null then raise exception 'invalid_input'; end if;
  if v_starts_at <= now() then raise exception 'time_in_past'; end if;
  update public.events set status = 'scheduled', starts_at = v_starts_at where id = p_event;
  update public.polls set closed_at = coalesce(closed_at, now()) where event_id = p_event;
end $$;

-- Süresi dolan oylamaları kapatır. Tek kazanan varsa gün kesinleşir; eşitlikte ya da hiç oy
-- yoksa karar düzenleyene kalır.
create function private.close_due_polls() returns void
language plpgsql set search_path = '' as $$
declare v_event uuid; v_winners uuid[];
begin
  for v_event in
    select p.event_id from public.polls p where p.closed_at is null and p.closes_at <= now()
  loop
    perform 1 from public.events e join public.polls p on p.event_id = e.id
    where e.id = v_event and e.status = 'polling' and p.closed_at is null for update of e;
    if not found then
      -- İptal edilmiş; bir daha bakılmasın.
      update public.polls set closed_at = coalesce(closed_at, now()) where event_id = v_event;
      continue;
    end if;
    select array_agg(id) into v_winners from (
      select o.id, rank() over (order by count(*) desc) as place
      from public.poll_options o join public.poll_votes pv on pv.option_id = o.id
      where o.event_id = v_event group by o.id
    ) ranked where place = 1;
    if cardinality(v_winners) = 1 and exists (
      select 1 from public.poll_options where id = v_winners[1] and starts_at > now()
    ) then
      perform private.schedule_option(v_event, v_winners[1]);
    else
      update public.polls set closed_at = now() where event_id = v_event;
    end if;
  end loop;
end $$;

-- Misafir verileri etkinlikten 90 gün sonra silinir (docs/PLAN.md, bölüm 5).
create function private.delete_old_guest_data() returns void
language sql set search_path = '' as $$
  delete from public.guests g using public.events e
  where e.id = g.event_id and coalesce(e.starts_at,
    (select closes_at from public.polls where event_id = e.id), e.created_at
  ) < now() - interval '90 days';
  delete from private.rate_limits where window_start < now() - interval '1 day';
$$;

select cron.schedule('close-due-polls', '* * * * *', 'select private.close_due_polls()');
select cron.schedule('delete-old-guest-data', '17 3 * * *', 'select private.delete_old_guest_data()');

-- Üye işlevleri ---------------------------------------------------------------

drop function public.create_event;
create function public.create_event(
  p_title text, p_description text, p_starts_at timestamptz, p_time_zone text, p_area text,
  p_address text, p_capacity int, p_address_approval boolean, p_visibility text,
  p_options timestamptz[] default null, p_closes_at timestamptz default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_id uuid; v_first timestamptz; v_count int;
begin
  if p_options is null then
    if p_starts_at is null or p_starts_at <= now() then raise exception 'time_in_past'; end if;
  else
    select min(o), count(distinct o) into v_first, v_count from unnest(p_options) o;
    if v_count not between 2 and 5 or v_count <> cardinality(p_options) then
      raise exception 'invalid_input';
    end if;
    if p_closes_at is null or p_closes_at <= now() then raise exception 'time_in_past'; end if;
    if p_closes_at >= v_first then raise exception 'poll_closes_late'; end if;
  end if;
  perform now() at time zone p_time_zone; -- geçersiz saat diliminde hata verir
  insert into public.events (host_id, title, description, starts_at, time_zone, area, capacity,
    address_approval, visibility, status)
  values (v_user, btrim(p_title), btrim(p_description),
    case when p_options is null then p_starts_at end, p_time_zone, btrim(p_area), p_capacity,
    p_address_approval, p_visibility,
    case when p_options is null then 'scheduled' else 'polling' end)
  returning id into v_id;
  if p_options is not null then
    insert into public.polls (event_id, closes_at) values (v_id, p_closes_at);
    insert into public.poll_options (event_id, starts_at) select v_id, o from unnest(p_options) o;
  end if;
  perform private.save_address(v_id, p_address);
  insert into public.rsvps (event_id, user_id, status) values (v_id, v_user, 'going');
  return v_id;
end $$;

-- Oylama sürerken p_starts_at yok sayılır; günü oylama belirler.
drop function public.update_event;
create function public.update_event(
  p_event uuid, p_title text, p_description text, p_starts_at timestamptz, p_time_zone text,
  p_area text, p_address text, p_capacity int, p_address_approval boolean, p_visibility text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_old public.events := private.lock_hosted_event(p_event);
begin
  if v_old.status = 'scheduled' and (p_starts_at is null
    or (p_starts_at is distinct from v_old.starts_at and p_starts_at <= now())) then
    raise exception 'time_in_past';
  end if;
  if p_capacity < (
    select count(*) from public.rsvps where event_id = p_event and status = 'going'
  ) then
    raise exception 'capacity_below_going';
  end if;
  perform now() at time zone p_time_zone;
  update public.events set title = btrim(p_title), description = btrim(p_description),
    starts_at = case when v_old.status = 'scheduled' then p_starts_at end,
    time_zone = p_time_zone, area = btrim(p_area), capacity = p_capacity,
    address_approval = p_address_approval, visibility = p_visibility
  where id = p_event;
  perform private.save_address(p_event, p_address);
  perform private.promote_waitlist(p_event);
end $$;

create or replace function public.my_events() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  return (
    select coalesce(jsonb_agg(private.event_json(e.id, v_user, null)
      order by e.starts_at nulls first, e.created_at), '[]')
    from public.events e
    left join public.rsvps r on r.event_id = e.id and r.user_id = v_user
    where e.id in (
        select event_id from public.rsvps where user_id = v_user
        union select event_id from public.poll_votes where user_id = v_user
        union select fe.id from public.friendships f
          join public.events fe on fe.visibility = 'friends' and fe.status <> 'cancelled'
            and fe.host_id = case when f.requester_id = v_user then f.addressee_id
              else f.requester_id end
          where f.accepted_at is not null and v_user in (f.requester_id, f.addressee_id))
      and r.status is distinct from 'declined'
      and (e.status = 'polling' or e.starts_at > now() - interval '6 hours'));
end $$;

create or replace function public.get_invite(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  return private.event_json(private.member_event(null, p_token, v_user), v_user, null);
end $$;

create or replace function public.respond(
  p_status text, p_event uuid default null, p_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
  v_event uuid := private.member_event(p_event, p_token, v_user);
begin
  perform private.apply_rsvp(v_event, v_user, null, p_status);
  return private.event_json(v_event, v_user, null);
end $$;

create function public.vote(
  p_options uuid[], p_event uuid default null, p_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
  v_event uuid := private.member_event(p_event, p_token, v_user);
begin
  perform private.apply_votes(v_event, v_user, null, p_options);
  return private.event_json(v_event, v_user, null);
end $$;

-- Düzenleyen günü istediği an kesinleştirir; eşitlikte tek yol budur.
create function public.finalize_poll(p_event uuid, p_option uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_event public.events := private.lock_hosted_event(p_event);
begin
  if v_event.status <> 'polling' then raise exception 'poll_closed'; end if;
  perform private.schedule_option(p_event, p_option);
end $$;

create or replace function public.claim_guest(p_edit_token text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_event uuid; v_guest uuid;
begin
  select event_id into v_event from public.guests
  where edit_token_hash = private.hash_token(p_edit_token);
  if v_event is null then return false; end if;
  perform 1 from public.events where id = v_event for update;
  v_guest := private.guest_by_token(v_event, p_edit_token);
  if v_guest is null then return false; end if; -- aynı anda başka istek taşıdı
  if not exists (select 1 from public.rsvps where event_id = v_event and user_id = v_user) then
    update public.rsvps set user_id = v_user, guest_id = null where guest_id = v_guest;
  end if;
  if not exists (
    select 1 from public.poll_votes where event_id = v_event and user_id = v_user
  ) then
    update public.poll_votes set user_id = v_user, guest_id = null where guest_id = v_guest;
  end if;
  delete from public.guests where id = v_guest;
  perform private.promote_waitlist(v_event);
  return true;
end $$;

-- Misafir işlevleri -------------------------------------------------------------

create or replace function public.guest_get_invite(p_token text, p_edit_token text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token);
  v_guest uuid := private.guest_by_token(v_event, p_edit_token);
begin
  perform private.check_link_access(v_event, null, v_guest);
  return private.event_json(v_event, null, v_guest);
end $$;

create or replace function public.guest_respond(
  p_token text, p_name text, p_status text, p_ip_hash text, p_edit_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token); v_guest record;
begin
  perform private.check_link_access(v_event, null, private.guest_by_token(v_event, p_edit_token));
  v_guest := private.upsert_guest(v_event, p_name, p_edit_token, p_ip_hash);
  perform private.apply_rsvp(v_event, null, v_guest.guest_id, p_status);
  return jsonb_build_object('eventId', v_event, 'editToken', v_guest.new_token);
end $$;

create function public.guest_vote(
  p_token text, p_name text, p_options uuid[], p_ip_hash text, p_edit_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token); v_guest record;
begin
  perform private.check_link_access(v_event, null, private.guest_by_token(v_event, p_edit_token));
  v_guest := private.upsert_guest(v_event, p_name, p_edit_token, p_ip_hash);
  perform private.apply_votes(v_event, null, v_guest.guest_id, p_options);
  return jsonb_build_object('eventId', v_event, 'editToken', v_guest.new_token);
end $$;

-- Arkadaşlar --------------------------------------------------------------------

create function public.list_friends() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'username', p.username, 'displayName', p.display_name,
      'state', case when f.accepted_at is not null then 'friend'
        when f.requester_id = v_user then 'outgoing' else 'incoming' end)
      order by p.display_name, p.username), '[]')
    from public.friendships f join public.profiles p
      on p.id = case when f.requester_id = v_user then f.addressee_id else f.requester_id end
    where v_user in (f.requester_id, f.addressee_id));
end $$;

-- Karşı taraf daha önce istek gönderdiyse doğrudan arkadaş olunur.
create function public.send_friend_request(p_username text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_other uuid;
begin
  perform private.check_rate('friend:' || v_user, 30, interval '1 hour');
  select id into v_other from public.profiles where username = lower(btrim(p_username));
  if v_other is null then raise exception 'user_not_found'; end if;
  if v_other = v_user then raise exception 'friend_self'; end if;
  insert into public.friendships (requester_id, addressee_id) values (v_user, v_other)
  on conflict do nothing;
  update public.friendships set accepted_at = now()
  where requester_id = v_other and addressee_id = v_user and accepted_at is null;
end $$;

create function public.accept_friend_request(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set accepted_at = now()
  where requester_id = p_user and addressee_id = private.require_profile() and accepted_at is null;
  if not found then raise exception 'user_not_found'; end if;
end $$;

-- Arkadaşlıktan çıkarır, gelen isteği siler ya da gönderilen isteği geri çeker.
create function public.remove_friend(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  delete from public.friendships
  where (requester_id = p_user and addressee_id = v_user)
    or (requester_id = v_user and addressee_id = p_user);
end $$;

revoke execute on all functions in schema private from public;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.create_event, public.update_event, public.cancel_event, public.create_event_link,
  public.get_event, public.my_events, public.get_invite, public.respond,
  public.set_address_approval, public.claim_guest, public.vote, public.finalize_poll,
  public.list_friends, public.send_friend_request, public.accept_friend_request,
  public.remove_friend
to authenticated;
grant execute on function public.guest_get_invite, public.guest_respond, public.guest_vote
  to service_role;
