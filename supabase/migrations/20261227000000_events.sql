-- Etkinlik, davet linki, cevaplar, kontenjan ve yedek liste.
--
-- Tablolara istemciden doğrudan erişilmez; bütün okuma ve yazma aşağıdaki işlevlerden geçer.
-- Cevap sayısını değiştiren her işlev önce etkinlik satırını kilitler. Bu yüzden son yeri
-- iki kişi aynı anda alamaz.
-- Hata metinleri packages/api içindeki listeyle aynı olmalı.

create schema private;
revoke all on schema private from public;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 60),
  description text not null default '' check (char_length(description) <= 500),
  starts_at timestamptz,
  time_zone text not null,
  area text not null check (char_length(area) between 1 and 80),
  capacity int check (capacity between 2 and 1000),
  address_approval boolean not null default false,
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint events_scheduled_has_time check (status <> 'scheduled' or starts_at is not null)
);
create index events_host_id_idx on public.events (host_id);

-- Açık adres ayrı durur; yalnızca private.event_json yetkisi olana ekler.
create table public.event_private (
  event_id uuid primary key references public.events (id) on delete cascade,
  address text not null check (char_length(address) between 1 and 200)
);

create table public.event_links (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  token_hash bytea not null unique,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index event_links_event_id_idx on public.event_links (event_id);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 50),
  edit_token_hash bytea not null unique,
  created_at timestamptz not null default now()
);
create index guests_event_id_idx on public.guests (event_id);

create sequence public.rsvp_queue;
create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  guest_id uuid unique references public.guests (id) on delete cascade,
  status text not null check (status in ('going', 'maybe', 'declined', 'waitlisted')),
  queue bigint,
  address_approved boolean not null default false,
  created_at timestamptz not null default now(),
  constraint rsvps_one_owner check (num_nonnulls(user_id, guest_id) = 1),
  constraint rsvps_queue_only_waitlisted check ((status = 'waitlisted') = (queue is not null)),
  unique (event_id, user_id)
);
create index rsvps_user_id_idx on public.rsvps (user_id);

create table private.rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count int not null
);

alter table public.events enable row level security;
alter table public.event_private enable row level security;
alter table public.event_links enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
revoke all on public.events, public.event_private, public.event_links, public.guests, public.rsvps
  from anon, authenticated;
revoke all on sequence public.rsvp_queue from anon, authenticated;

-- İç yardımcılar ------------------------------------------------------------

create function private.hash_token(p_token text) returns bytea
language sql immutable set search_path = '' as $$
  select sha256(convert_to(p_token, 'UTF8'));
$$;

create function private.new_token() returns text
language sql volatile set search_path = '' as $$
  select translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_');
$$;

create function private.check_rate(p_key text, p_limit int, p_window interval) returns void
language plpgsql set search_path = '' as $$
declare v_count int;
begin
  insert into private.rate_limits as r (key, window_start, count) values (p_key, now(), 1)
  on conflict (key) do update set
    count = case when r.window_start <= now() - p_window then 1 else r.count + 1 end,
    window_start = case when r.window_start <= now() - p_window then now() else r.window_start end
  returning count into v_count;
  if v_count > p_limit then raise exception 'rate_limited'; end if;
end $$;

create function private.require_profile() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid())) then
    raise exception 'profile_required';
  end if;
  return auth.uid();
end $$;

create function private.event_by_token(p_token text) returns uuid
language plpgsql stable set search_path = '' as $$
declare v_event uuid;
begin
  select event_id into v_event from public.event_links
  where token_hash = private.hash_token(p_token) and revoked_at is null;
  if v_event is null then raise exception 'link_invalid'; end if;
  return v_event;
end $$;

create function private.guest_by_token(p_event uuid, p_edit_token text) returns uuid
language sql stable set search_path = '' as $$
  select id from public.guests
  where event_id = p_event and edit_token_hash = private.hash_token(p_edit_token);
$$;

create function private.can_view(p_event uuid, p_user uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.events where id = p_event and host_id = p_user)
    or exists (select 1 from public.rsvps where event_id = p_event and user_id = p_user);
$$;

create function private.lock_hosted_event(p_event uuid) returns public.events
language plpgsql set search_path = '' as $$
declare v public.events;
begin
  select * into v from public.events
  where id = p_event and host_id = private.require_profile() for update;
  if not found then raise exception 'event_not_found'; end if;
  if v.status = 'cancelled' then raise exception 'event_cancelled'; end if;
  return v;
end $$;

-- Boşalan yerleri sırayla yedeklere verir. Çağıran, etkinlik satırını kilitlemiş olmalı.
create function private.promote_waitlist(p_event uuid) returns void
language plpgsql set search_path = '' as $$
declare v_capacity int; v_free int;
begin
  select capacity into v_capacity from public.events where id = p_event;
  if v_capacity is not null then
    select greatest(v_capacity - count(*), 0) into v_free
    from public.rsvps where event_id = p_event and status = 'going';
  end if;
  update public.rsvps set status = 'going', queue = null
  where id in (
    select id from public.rsvps where event_id = p_event and status = 'waitlisted'
    order by queue limit v_free -- null: sınırsız
  );
end $$;

create function private.apply_rsvp(p_event uuid, p_user uuid, p_guest uuid, p_status text)
returns void language plpgsql set search_path = '' as $$
declare v_event public.events; v_old public.rsvps; v_status text := p_status;
begin
  if p_status is null or p_status not in ('going', 'maybe', 'declined') then
    raise exception 'invalid_input';
  end if;
  select * into v_event from public.events where id = p_event for update;
  if v_event.status = 'cancelled' then raise exception 'event_cancelled'; end if;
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

-- Etkinliğin, bakan kişiye göre görünümü. Adres ve katılımcı gizliliği yalnızca burada uygulanır.
create function private.event_json(p_event uuid, p_user uuid, p_guest uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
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

create function private.save_address(p_event uuid, p_address text) returns void
language plpgsql set search_path = '' as $$
begin
  if nullif(btrim(p_address), '') is null then
    delete from public.event_private where event_id = p_event;
  else
    insert into public.event_private (event_id, address) values (p_event, btrim(p_address))
    on conflict (event_id) do update set address = excluded.address;
  end if;
end $$;

-- Üye işlevleri -------------------------------------------------------------

create function public.create_event(
  p_title text, p_description text, p_starts_at timestamptz, p_time_zone text, p_area text,
  p_address text, p_capacity int, p_address_approval boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_id uuid;
begin
  if p_starts_at is null or p_starts_at <= now() then raise exception 'time_in_past'; end if;
  perform now() at time zone p_time_zone; -- geçersiz saat diliminde hata verir
  insert into public.events
    (host_id, title, description, starts_at, time_zone, area, capacity, address_approval)
  values (v_user, btrim(p_title), btrim(p_description), p_starts_at, p_time_zone, btrim(p_area),
    p_capacity, p_address_approval)
  returning id into v_id;
  perform private.save_address(v_id, p_address);
  insert into public.rsvps (event_id, user_id, status) values (v_id, v_user, 'going');
  return v_id;
end $$;

create function public.update_event(
  p_event uuid, p_title text, p_description text, p_starts_at timestamptz, p_time_zone text,
  p_area text, p_address text, p_capacity int, p_address_approval boolean
) returns void language plpgsql security definer set search_path = '' as $$
declare v_old public.events := private.lock_hosted_event(p_event);
begin
  if p_starts_at is null
    or (p_starts_at is distinct from v_old.starts_at and p_starts_at <= now()) then
    raise exception 'time_in_past';
  end if;
  if p_capacity < (
    select count(*) from public.rsvps where event_id = p_event and status = 'going'
  ) then
    raise exception 'capacity_below_going';
  end if;
  perform now() at time zone p_time_zone;
  update public.events set title = btrim(p_title), description = btrim(p_description),
    starts_at = p_starts_at, time_zone = p_time_zone, area = btrim(p_area),
    capacity = p_capacity, address_approval = p_address_approval
  where id = p_event;
  perform private.save_address(p_event, p_address);
  perform private.promote_waitlist(p_event);
end $$;

create function public.cancel_event(p_event uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_hosted_event(p_event);
  update public.events set status = 'cancelled' where id = p_event;
end $$;

-- Anahtar yalnızca burada, bir kez açık döner; veritabanında özeti kalır.
create function public.create_event_link(p_event uuid, p_revoke_old boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v_token text := private.new_token();
begin
  perform private.lock_hosted_event(p_event);
  if p_revoke_old then
    update public.event_links set revoked_at = now()
    where event_id = p_event and revoked_at is null;
  end if;
  insert into public.event_links (event_id, token_hash)
  values (p_event, private.hash_token(v_token));
  return v_token;
end $$;

create function public.get_event(p_event uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  if not private.can_view(p_event, v_user) then raise exception 'event_not_found'; end if;
  return private.event_json(p_event, v_user, null);
end $$;

create function public.my_events() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_user uuid := private.require_profile();
begin
  return (
    select coalesce(jsonb_agg(private.event_json(e.id, v_user, null) order by e.starts_at), '[]')
    from public.events e
    join public.rsvps r on r.event_id = e.id and r.user_id = v_user and r.status <> 'declined'
    where e.starts_at > now() - interval '6 hours');
end $$;

create function public.get_invite(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  return private.event_json(private.event_by_token(p_token), private.require_profile(), null);
end $$;

-- Üye, etkinliği görebiliyorsa p_event ile, linkle geldiyse p_token ile cevap verir.
create function public.respond(p_status text, p_event uuid default null, p_token text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_profile(); v_event uuid := p_event;
begin
  if p_token is not null then v_event := private.event_by_token(p_token);
  elsif v_event is null or not private.can_view(v_event, v_user) then
    raise exception 'event_not_found';
  end if;
  perform private.apply_rsvp(v_event, v_user, null, p_status);
  return private.event_json(v_event, v_user, null);
end $$;

create function public.set_address_approval(p_rsvp uuid, p_approved boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_event uuid;
begin
  select event_id into v_event from public.rsvps where id = p_rsvp;
  perform private.lock_hosted_event(v_event);
  update public.rsvps set address_approved = p_approved where id = p_rsvp and status = 'going';
end $$;

-- Misafirken verilen cevabı üyenin hesabına taşır. Üyenin kendi cevabı varsa o geçerli kalır.
create function public.claim_guest(p_edit_token text) returns boolean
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
  delete from public.guests where id = v_guest;
  perform private.promote_waitlist(v_event);
  return true;
end $$;

-- Misafir işlevleri: yalnızca web sunucusu (service_role) çağırabilir ------------

create function public.guest_get_invite(p_token text, p_edit_token text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token);
begin
  return private.event_json(v_event, null, private.guest_by_token(v_event, p_edit_token));
end $$;

-- Misafiri bulur ya da oluşturur. Yeni misafirde düzenleme anahtarını da döndürür.
create function private.upsert_guest(
  p_event uuid, p_name text, p_edit_token text, p_ip_hash text,
  out guest_id uuid, out new_token text
) language plpgsql set search_path = '' as $$
begin
  if nullif(btrim(p_name), '') is null or char_length(btrim(p_name)) > 50 then
    raise exception 'invalid_input';
  end if;
  -- Kampüs ağında birçok kişi aynı IP'yi paylaşabilir; sınır bu yüzden geniş.
  perform private.check_rate('guest-ip:' || p_ip_hash, 60, interval '10 minutes');
  guest_id := private.guest_by_token(p_event, p_edit_token);
  if guest_id is not null then
    update public.guests set name = btrim(p_name) where id = guest_id;
    return;
  end if;
  perform private.check_rate('guest-event:' || p_event, 200, interval '1 hour');
  new_token := private.new_token();
  insert into public.guests (event_id, name, edit_token_hash)
  values (p_event, btrim(p_name), private.hash_token(new_token)) returning id into guest_id;
end $$;

create function public.guest_respond(
  p_token text, p_name text, p_status text, p_ip_hash text, p_edit_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_event uuid := private.event_by_token(p_token); v_guest record;
begin
  v_guest := private.upsert_guest(v_event, p_name, p_edit_token, p_ip_hash);
  perform private.apply_rsvp(v_event, null, v_guest.guest_id, p_status);
  return jsonb_build_object('eventId', v_event, 'editToken', v_guest.new_token);
end $$;

-- Supabase yeni işlevleri varsayılan olarak herkese açar; önce hepsini kapat.
revoke execute on all functions in schema private from public;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.create_event, public.update_event, public.cancel_event, public.create_event_link,
  public.get_event, public.my_events, public.get_invite, public.respond,
  public.set_address_approval, public.claim_guest
to authenticated;
grant execute on function public.guest_get_invite, public.guest_respond to service_role;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
