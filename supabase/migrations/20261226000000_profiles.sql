-- Sınırlar packages/core içindeki profileSchema ile aynı olmalı.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  is_adult boolean not null,
  created_at timestamptz not null default now(),
  constraint profiles_username_key unique (username),
  constraint profiles_username_format check (username ~ '^[a-z0-9_.]{3,20}$'),
  constraint profiles_display_name_length check (
    display_name = btrim(display_name) and char_length(display_name) between 1 and 50
  ),
  constraint profiles_adults_only check (is_adult)
);

alter table public.profiles enable row level security;

-- Sütun düzeyinde yetki: kullanıcı kayıt tarihini ve yaş beyanını sonradan değiştiremez.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, username, display_name, is_adult) on public.profiles to authenticated;
grant update (username, display_name) on public.profiles to authenticated;

-- Arkadaşlık gelene kadar (Faz 3) herkes yalnızca kendi profilini görür.
create policy "Kendi profilini görür" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "Kendi profilini oluşturur" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

create policy "Kendi profilini düzenler" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
