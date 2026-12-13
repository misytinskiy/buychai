begin;
-- Private working copies are separate from the public rows, including for published stories.
create table if not exists public.blog_drafts (
 id uuid primary key,
 data jsonb not null check (jsonb_typeof(data) = 'object'),
 revision integer not null default 1,
 post_revision integer not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.blog_drafts enable row level security;
grant select, insert, update on public.blog_drafts to authenticated;
create policy "Staff drafts" on public.blog_drafts for all to authenticated
 using (exists(select 1 from public.staff_members where user_id = auth.uid()))
 with check (exists(select 1 from public.staff_members where user_id = auth.uid()));
create trigger blog_draft_revision before update on public.blog_drafts for each row execute function public.bump_product_revision();

create or replace function public.publish_blog_draft(p_id uuid, p_revision integer)
returns integer language plpgsql security invoker set search_path = public as $$
declare d public.blog_drafts; live_revision integer; next_revision integer; v jsonb;
begin
 if not exists(select 1 from public.staff_members where user_id = auth.uid()) then raise exception 'staff_required'; end if;
 select * into d from public.blog_drafts where id = p_id for update;
 if not found or d.revision <> p_revision then raise exception 'draft_conflict'; end if;
 select revision into live_revision from public.blog_posts where id = p_id for update;
 if coalesce(live_revision, 0) <> d.post_revision then raise exception 'post_conflict'; end if;
 v := d.data;
 if coalesce(v->>'title','') = '' or coalesce(v->>'slug','') = '' or coalesce(v->>'image','') = '' then raise exception 'incomplete_story'; end if;
 insert into public.blog_posts(id,title,slug,category,intro,image,alt,tags,published_at,sort_order,blocks,published)
 values(p_id,v->>'title',v->>'slug',v->>'category',v->>'intro',v->>'image',v->>'alt',
 array(select trim(t) from unnest(string_to_array(v->>'tags',',')) as t where trim(t) <> ''),
 (v->>'published_at')::date,(v->>'sort_order')::integer,
 jsonb_build_array(jsonb_build_object('type','document','version',1,'document',v->'document')),true)
 on conflict(id) do update set title=excluded.title,slug=excluded.slug,category=excluded.category,
 intro=excluded.intro,image=excluded.image,alt=excluded.alt,tags=excluded.tags,published_at=excluded.published_at,
 sort_order=excluded.sort_order,blocks=excluded.blocks,published=true
 returning revision into next_revision;
 update public.blog_drafts set post_revision=next_revision, updated_at=now() where id=p_id;
 return next_revision;
end $$;
revoke all on function public.publish_blog_draft(uuid,integer) from public;
grant execute on function public.publish_blog_draft(uuid,integer) to authenticated;
create or replace function public.unpublish_blog_story(p_id uuid, p_revision integer, p_draft_revision integer)
returns integer language plpgsql security invoker set search_path = public as $$
declare d public.blog_drafts; next_revision integer;
begin
 if not exists(select 1 from public.staff_members where user_id=auth.uid()) then raise exception 'staff_required'; end if;
 select * into d from public.blog_drafts where id=p_id for update;
 if not found or d.revision <> p_draft_revision or d.post_revision <> p_revision then raise exception 'draft_conflict'; end if;
 update public.blog_posts set published=false where id=p_id and revision=p_revision returning revision into next_revision;
 if not found then raise exception 'post_conflict'; end if;
 update public.blog_drafts set post_revision=next_revision,updated_at=now() where id=p_id;
 return next_revision;
end $$;
revoke all on function public.unpublish_blog_story(uuid,integer,integer) from public;
grant execute on function public.unpublish_blog_story(uuid,integer,integer) to authenticated;
create or replace view public.staff_blog_overview with (security_invoker=true) as
 select coalesce(p.id,d.id) as id,coalesce(d.data->>'title',p.title) as title,
 coalesce(d.data->>'category',p.category) as category,
 coalesce(d.data->>'published_at',p.published_at::text) as published_at,
 coalesce((d.data->>'sort_order')::integer,p.sort_order) as sort_order,
 coalesce(p.published,false) as published
 from public.blog_posts p full outer join public.blog_drafts d on p.id=d.id
 where exists(select 1 from public.staff_members where user_id=auth.uid());
grant select on public.staff_blog_overview to authenticated;
commit;
notify pgrst, 'reload schema';
