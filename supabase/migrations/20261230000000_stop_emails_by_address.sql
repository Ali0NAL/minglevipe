-- "Bu adrese artık e-posta göndermeyeceğiz" sözü: durdurma yalnızca linkin geldiği etkinliği değil,
-- aynı adresin bütün misafir kayıtlarını ve varsa üyeliğini kapsar.
create or replace function public.stop_emails(p_mail_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text;
begin
  select email into v_email from public.guests where mail_id = p_mail_id;
  if not found then
    select lower(u.email) into v_email from public.profiles p join auth.users u on u.id = p.id
    where p.mail_id = p_mail_id;
  end if;
  if v_email is null then return; end if;
  update public.guests set email = null where email = v_email;
  update public.profiles p set email_updates = false
  from auth.users u where u.id = p.id and lower(u.email) = v_email;
end $$;
