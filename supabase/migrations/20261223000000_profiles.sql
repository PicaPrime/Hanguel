-- The learner's profile: the name and goal they write, and which photo is theirs.
-- Safe to run more than once.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  goal text not null default '' check (char_length(goal) <= 300),
  -- A file in the avatars bucket, in the learner's own folder. Null: use their Google photo.
  avatar_path text check (avatar_path like user_id::text || '/%'),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- A signed-in learner can see and change their own profile, and nobody else's.
drop policy if exists "Learners manage their own profile" on public.profiles;
create policy "Learners manage their own profile"
  on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Profile photos. Private: a photo opens only for the learner it belongs to.
-- The app shrinks photos before sending them, so 1 MB is plenty.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Each learner's photos are in a folder named after their user id.
drop policy if exists "Learners manage their own photo" on storage.objects;
create policy "Learners manage their own photo"
  on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
