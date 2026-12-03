alter table public.care_tasks
  add column if not exists completed_by_user_id uuid references auth.users(id) on delete set null;

create or replace function public.track_care_task_completion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.completed_by_user_id := case when new.completed then auth.uid() else null end;
  elsif new.completed and not old.completed then
    new.completed_by_user_id := auth.uid();
  elsif not new.completed then
    new.completed_by_user_id := null;
  else
    new.completed_by_user_id := old.completed_by_user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists care_tasks_track_completion on public.care_tasks;
create trigger care_tasks_track_completion
before insert or update on public.care_tasks
for each row execute function public.track_care_task_completion();

create table if not exists public.care_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) between 1 and 2048),
  p256dh text not null,
  auth_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists care_push_subscriptions_household_idx
  on public.care_push_subscriptions (household_id, user_id);

alter table public.care_push_subscriptions enable row level security;

drop policy if exists "care_push_subscriptions_select_own" on public.care_push_subscriptions;
create policy "care_push_subscriptions_select_own" on public.care_push_subscriptions
for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "care_push_subscriptions_insert_own" on public.care_push_subscriptions;
create policy "care_push_subscriptions_insert_own" on public.care_push_subscriptions
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and household_id = public.current_user_household_id()
);

drop policy if exists "care_push_subscriptions_update_own" on public.care_push_subscriptions;
create policy "care_push_subscriptions_update_own" on public.care_push_subscriptions
for update to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and household_id = public.current_user_household_id()
);

drop policy if exists "care_push_subscriptions_delete_own" on public.care_push_subscriptions;
create policy "care_push_subscriptions_delete_own" on public.care_push_subscriptions
for delete to authenticated
using (user_id = (select auth.uid()));

revoke all on public.care_push_subscriptions from anon, public;
grant select, insert, update, delete on public.care_push_subscriptions to authenticated;
