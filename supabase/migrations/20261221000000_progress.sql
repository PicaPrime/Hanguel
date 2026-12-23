-- One row per learner: everything the app tracks (lessons, review schedule,
-- streak, homework, reading rounds, settings), as the app's own JSON document.
-- The web app and the Android app read and write the same row, and merge it
-- with what each device has (src/lib/sync.js), so neither overwrites the other.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Signed-in learners may use the table through the app; signed-out visitors may not.
revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;

-- A signed-in learner can see and change their own row, and nobody else's.
create policy "Learners read their own progress"
  on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners add their own progress"
  on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learners update their own progress"
  on public.progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learners delete their own progress"
  on public.progress for delete to authenticated
  using ((select auth.uid()) = user_id);
