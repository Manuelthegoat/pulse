-- Pulse: profiles and completed workout sessions.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 32),
  gender text check (gender in ('male', 'female', 'unspecified')),
  goal text check (goal in ('lose_weight', 'keep_fit', 'get_stronger', 'gain_muscle')),
  experience text not null default 'beginner'
    check (experience in ('beginner', 'intermediate', 'advanced')),
  minutes_per_session int not null default 25 check (minutes_per_session between 5 and 120),
  weekly_target int not null default 5 check (weekly_target between 1 and 7),
  created_at timestamptz not null default now()
);

create table public.sessions (
  -- Generated on the device, so retrying an upload can't create duplicates.
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_id text not null,
  workout_title text not null,
  performed_on date not null,
  completed_at timestamptz not null default now(),
  active_seconds int not null check (active_seconds >= 0),
  moves int not null check (moves >= 0),
  feedback text check (feedback in ('too_easy', 'just_right', 'too_hard'))
);

create index sessions_user_completed_idx on public.sessions (user_id, completed_at desc);

-- Every new auth user gets a profile. Metadata is user-supplied, so trim it to fit
-- rather than letting a bad value block sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120),
    left(new.raw_user_meta_data ->> 'phone', 32)
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Access: signed-in users can reach their own rows and nothing else.
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;

revoke all on public.profiles, public.sessions from anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.sessions to authenticated;

create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Read own sessions" on public.sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own sessions" on public.sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own sessions" on public.sessions
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
