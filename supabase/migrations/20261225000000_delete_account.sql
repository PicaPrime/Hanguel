-- Lets a signed-in learner delete their own account from the app. The app's
-- public key can't delete accounts, so this function does it, and only ever for
-- the learner who calls it. Their progress and profile rows go with the account
-- (on delete cascade). Photos are files: the app deletes them first, because
-- Supabase only allows that through its Storage API.
-- Safe to run more than once.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
