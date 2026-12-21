begin;
alter table public.orders add column amount_minor bigint check(amount_minor between 1 and 100000000000),
 add column currency text not null default 'KZT' check(currency='KZT'),
 add column payment_status text not null default 'not_started' check(payment_status in ('not_started','pending','paid','failed','cancelled','refunded')),
 add column revision integer not null default 1;
create policy staff_orders on public.orders for select to authenticated using(exists(select 1 from public.staff_members where user_id=auth.uid()));
create index orders_status_created on public.orders(status,created_at desc);
create table public.order_events (
 id bigint generated always as identity primary key,
 order_id uuid not null references public.orders(id) on delete cascade,
 created_at timestamptz not null default now(),
 actor_id uuid references auth.users(id) on delete set null,
 event text not null,
 details jsonb not null default '{}'
);
alter table public.order_events enable row level security;
grant select on public.order_events to authenticated;
grant all on public.order_events to service_role;
grant usage,select on sequence public.order_events_id_seq to service_role;
create policy staff_order_events on public.order_events for select to authenticated using(exists(select 1 from public.staff_members where user_id=auth.uid()));
create index order_events_order on public.order_events(order_id,created_at desc);
create table public.payment_attempts (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id),
 invoice_id bigint generated always as identity (start with 100000) unique check(invoice_id between 100000 and 999999999999999),
 provider text not null default 'halyk_epay' check(provider='halyk_epay'),
 amount_minor bigint not null check(amount_minor between 1 and 100000000000),
 currency text not null default 'KZT' check(currency='KZT'),
 status text not null default 'pending' check(status in ('pending','paid','failed','cancelled','refunded')),
 provider_transaction_id text unique,
 created_at timestamptz not null default now(),
 verified_at timestamptz
);
create unique index payment_one_active on public.payment_attempts(order_id) where status in ('pending','paid');
alter table public.payment_attempts enable row level security;
grant select on public.payment_attempts to authenticated;
grant all on public.payment_attempts to service_role;
grant usage,select on sequence public.payment_attempts_invoice_id_seq to service_role;
create policy staff_payments on public.payment_attempts for select to authenticated using(exists(select 1 from public.staff_members where user_id=auth.uid()));
-- Customers see only the aggregate payment state on their own order.
create function public.staff_update_order(p_id uuid,p_revision integer,p_status text,p_amount_minor bigint) returns void
language plpgsql security definer set search_path='' as $$
declare previous public.orders;
begin
 if not exists(select 1 from public.staff_members where user_id=auth.uid()) then raise exception 'FORBIDDEN'; end if;
 select * into previous from public.orders where id=p_id for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if previous.revision<>p_revision then raise exception 'CONFLICT'; end if;
 if p_status is null or p_status not in ('new','confirmed','completed','cancelled') then raise exception 'INVALID_STATUS'; end if;
 if p_status<>previous.status and not ((previous.status='new' and p_status in ('confirmed','cancelled')) or (previous.status='confirmed' and p_status in ('completed','cancelled'))) then raise exception 'INVALID_TRANSITION'; end if;
 if p_amount_minor is not null and (p_amount_minor<1 or p_amount_minor>100000000000) then raise exception 'INVALID_AMOUNT'; end if;
 if p_amount_minor is distinct from previous.amount_minor and (previous.status in ('completed','cancelled') or previous.payment_status in ('pending','paid','refunded')) then raise exception 'AMOUNT_LOCKED'; end if;
 if p_status<>previous.status and previous.payment_status='pending' then raise exception 'PAYMENT_PENDING'; end if;
 if p_status=previous.status and p_amount_minor is not distinct from previous.amount_minor then return; end if;
 update public.orders set status=p_status,amount_minor=p_amount_minor,pricing_status=case when p_amount_minor is null then 'quote_required' else 'agreed' end,revision=revision+1 where id=p_id;
 insert into public.order_events(order_id,actor_id,event,details) values(p_id,auth.uid(),'order_updated',jsonb_build_object('old_status',previous.status,'status',p_status,'old_amount_minor',previous.amount_minor,'amount_minor',p_amount_minor));
end $$;
revoke all on function public.staff_update_order(uuid,integer,text,bigint) from public,anon;
grant execute on function public.staff_update_order(uuid,integer,text,bigint) to authenticated;
-- These payment functions are server-only groundwork; no checkout endpoint calls them yet.
create function public.prepare_order_payment(p_order_id uuid) returns public.payment_attempts
language plpgsql security invoker set search_path='' as $$
declare o public.orders; attempt public.payment_attempts;
begin
 select * into o from public.orders where id=p_order_id for update;
 if not found or o.status<>'confirmed' or o.amount_minor is null or o.payment_status in ('paid','refunded') or o.channel<>'b2c' then raise exception 'ORDER_NOT_PAYABLE'; end if;
 select * into attempt from public.payment_attempts where order_id=o.id and status='pending';
 if found then return attempt; end if;
 insert into public.payment_attempts(order_id,amount_minor,currency) values(o.id,o.amount_minor,o.currency) returning * into attempt;
 update public.orders set payment_status='pending',revision=revision+1 where id=o.id;
 insert into public.order_events(order_id,event) values(o.id,'payment_started');
 return attempt;
end $$;
revoke all on function public.prepare_order_payment(uuid) from public,anon,authenticated;
grant execute on function public.prepare_order_payment(uuid) to service_role;
create function public.record_verified_payment(p_invoice_id bigint,p_transaction_id text,p_amount_minor bigint,p_currency text,p_status text) returns void
language plpgsql security invoker set search_path='' as $$
declare a public.payment_attempts; oid uuid;
begin
 select order_id into oid from public.payment_attempts where invoice_id=p_invoice_id;
 if not found then raise exception 'PAYMENT_NOT_FOUND'; end if;
 perform 1 from public.orders where id=oid for update;
 select * into a from public.payment_attempts where invoice_id=p_invoice_id for update;
 if p_amount_minor is distinct from a.amount_minor or p_currency is distinct from a.currency or coalesce(length(p_transaction_id),0) not between 1 and 200 then raise exception 'PAYMENT_MISMATCH'; end if;
 if a.provider_transaction_id is not null and a.provider_transaction_id<>p_transaction_id then raise exception 'TRANSACTION_MISMATCH'; end if;
 if p_status is null or p_status not in ('paid','failed','cancelled','refunded') then raise exception 'INVALID_PAYMENT_STATUS'; end if;
 if a.status=p_status then return; end if;
 if not ((a.status='pending' and p_status in ('paid','failed','cancelled')) or (a.status='paid' and p_status='refunded')) then raise exception 'INVALID_PAYMENT_TRANSITION'; end if;
 update public.payment_attempts set status=p_status,provider_transaction_id=p_transaction_id,verified_at=now() where id=a.id;
 update public.orders set payment_status=p_status,revision=revision+1 where id=oid;
 insert into public.order_events(order_id,event,details) values(oid,'payment_verified',jsonb_build_object('payment_id',a.id,'status',p_status));
end $$;
revoke all on function public.record_verified_payment(bigint,text,bigint,text,text) from public,anon,authenticated;
grant execute on function public.record_verified_payment(bigint,text,bigint,text,text) to service_role;
commit;
notify pgrst,'reload schema';
