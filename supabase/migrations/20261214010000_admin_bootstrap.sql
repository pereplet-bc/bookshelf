-- New installation only: pin the first verified administrator, then use numeric identity.
-- This creates configuration, never a participant profile or auth user.
begin;
insert into bookshelf_private.auth_settings(singleton,bootstrap_username)
values(true,'vera_slastenova') on conflict(singleton) do nothing;

CREATE OR REPLACE FUNCTION public.bookshelf_register_telegram(p_user_id uuid, p_telegram_id bigint, p_username text, p_display_name text, p_first_name text, p_last_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actual_id uuid; settings bookshelf_private.auth_settings%rowtype; initial_name text;
begin
 initial_name:=left(coalesce(nullif(btrim(p_display_name),''),nullif(btrim(concat_ws(' ',p_first_name,p_last_name)),''),'читатель'),120);
 insert into public.bookshelf_profiles as profile(user_id,telegram_id,username,display_name,telegram_first_name,telegram_last_name)
 values(p_user_id,p_telegram_id,p_username,initial_name,nullif(left(p_first_name,120),''),nullif(left(p_last_name,120),''))
 on conflict(telegram_id) do update set username=excluded.username,last_login_at=now(),
 telegram_first_name=coalesce(nullif(profile.telegram_first_name,''),excluded.telegram_first_name),
 telegram_last_name=case when nullif(profile.telegram_first_name,'') is null then excluded.telegram_last_name else profile.telegram_last_name end
 returning user_id into actual_id;
 select * into settings from bookshelf_private.auth_settings where singleton for update;
 if settings.admin_telegram_id is null and nullif(settings.bootstrap_username,'') is not null
 and lower(p_username)=lower(settings.bootstrap_username) then
  update bookshelf_private.auth_settings set admin_telegram_id=p_telegram_id where singleton;
  settings.admin_telegram_id:=p_telegram_id;
 end if;
 if settings.admin_telegram_id=p_telegram_id then insert into public.bookshelf_admins(user_id) values(actual_id) on conflict do nothing;
 else delete from public.bookshelf_admins where user_id=actual_id;end if;
 return actual_id;
end; $function$;
notify pgrst, 'reload schema';
commit;
