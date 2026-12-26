-- Hatırlatma ve oylama kapanışı zamanlanmış işlerden gelir; orada auth.uid() boştur. Misafirin
-- user_id'si de boş olduğu için "işlemi yapan kişi" sayılıp haber almıyordu.
create or replace function private.notify_event(
  p_type text, p_event public.events, p_statuses text[]
) returns void language sql set search_path = '' as $$
  select private.notify(p_type, a.user_id, a.guest_id, p_event.id, private.event_data(p_event))
  from (
    select user_id, guest_id from public.rsvps
    where event_id = p_event.id and status = any (p_statuses)
    union
    select v.user_id, v.guest_id from public.poll_votes v
    where v.event_id = p_event.id and p_type in ('date_set', 'event_cancelled', 'event_updated')
      and not exists (select 1 from public.rsvps r where r.event_id = v.event_id
        and (r.user_id = v.user_id or r.guest_id = v.guest_id))
  ) a where a.guest_id is not null or a.user_id is distinct from (select auth.uid());
$$;
