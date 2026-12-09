alter table public.sharing_preferences
  alter column shopping set default true;

update public.sharing_preferences
set shopping = true,
    updated_at = now()
where shopping = false;
