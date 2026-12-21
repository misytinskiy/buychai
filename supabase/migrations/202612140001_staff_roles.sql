begin;
alter table public.staff_members add column role text not null default 'employee' check (role in ('admin','employee'));
update public.staff_members set role='admin' where user_id in (select id from auth.users where lower(email)='crocorocky@gmail.com');
create function public.staff_team() returns table(user_id uuid,email text,role text)
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.staff_members m where m.user_id=auth.uid() and m.role='admin') then raise exception 'Administrator access required'; end if;
 return query select m.user_id,u.email::text,m.role from public.staff_members m join auth.users u on u.id=m.user_id order by u.email;
end $$;
create function public.manage_staff(p_email text,p_role text,p_remove boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 -- Serialize membership changes, including simultaneous revocations.
 lock table public.staff_members in exclusive mode;
 if not exists(select 1 from public.staff_members m where m.user_id=auth.uid() and m.role='admin') then raise exception 'Administrator access required'; end if;
 select id into target from auth.users where lower(email)=lower(trim(p_email));
 if target is null then raise exception 'ACCOUNT_NOT_FOUND'; end if;
 if target=auth.uid() then raise exception 'SELF_CHANGE'; end if;
 if p_remove then delete from public.staff_members where user_id=target;
 else
  if p_role is null or p_role not in ('admin','employee') then raise exception 'INVALID_ROLE'; end if;
  insert into public.staff_members(user_id,role) values(target,p_role) on conflict(user_id) do update set role=excluded.role;
 end if;
end $$;
revoke all on function public.staff_team() from public,anon;
revoke all on function public.manage_staff(text,text,boolean) from public,anon;
grant execute on function public.staff_team() to authenticated;
grant execute on function public.manage_staff(text,text,boolean) to authenticated;
commit;
