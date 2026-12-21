begin;
create table public.legal_receipts(
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 order_id uuid references public.orders(id) on delete cascade unique,
 source text not null check(source in ('registration','checkout')),
 document_version text not null,
 locale text not null check(locale in ('ru','kk','en')),
 privacy_consent boolean not null check(privacy_consent),
 offer_acknowledged boolean not null,
 recorded_at timestamptz not null default now()
);
alter table public.legal_receipts enable row level security;
revoke all on public.legal_receipts from anon,authenticated;
grant select on public.legal_receipts to authenticated;
grant all on public.legal_receipts to service_role;
create policy own_legal_receipts on public.legal_receipts for select to authenticated using(user_id=auth.uid());
create policy staff_legal_receipts on public.legal_receipts for select to authenticated using(exists(select 1 from public.staff_members where user_id=auth.uid()));
create function public.capture_registration_consent() returns trigger language plpgsql security definer set search_path='' as $$
declare r jsonb:=new.raw_user_meta_data->'legal_receipt';
begin
 -- Existing accounts and non-store provisioning are not retroactively marked as consenting.
 if r->>'privacy_consent'='true' and r->>'version'='2026-12-15' and r->>'locale' in ('ru','kk','en') then
 insert into public.legal_receipts(user_id,source,document_version,locale,privacy_consent,offer_acknowledged) values(new.id,'registration',r->>'version',r->>'locale',true,false);
 end if;
 return new;
end $$;
create function public.capture_checkout_consent() returns trigger language plpgsql security definer set search_path='' as $$
declare r jsonb:=new.customer->'legal_receipt';
begin
 if r->>'privacy_consent'='true' and r->>'offer_acknowledged'='true' and r->>'version'='2026-12-15' and r->>'locale' in ('ru','kk','en') then
 insert into public.legal_receipts(user_id,order_id,source,document_version,locale,privacy_consent,offer_acknowledged) values(new.user_id,new.id,'checkout',r->>'version',r->>'locale',true,true);
 end if;
 return new;
end $$;
revoke all on function public.capture_registration_consent() from public,anon,authenticated;
revoke all on function public.capture_checkout_consent() from public,anon,authenticated;
create trigger capture_registration_consent after insert on auth.users for each row execute function public.capture_registration_consent();
create trigger capture_checkout_consent after insert on public.orders for each row execute function public.capture_checkout_consent();
commit;
notify pgrst,'reload schema';
