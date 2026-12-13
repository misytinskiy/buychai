begin;
create temp table blog_editor_test_identity as select id from auth.users where lower(email)='crocorocky@gmail.com';
grant select on blog_editor_test_identity to authenticated;
set local role authenticated;
select set_config('request.jwt.claim.sub',(select id::text from blog_editor_test_identity),true) is not null as identity_ready;
insert into public.blog_drafts(id,data) values('00000000-0000-4000-8000-000000001234', '{"title":"Editor transaction test","slug":"editor-transaction-test","category":"Test","intro":"Intro","image":"/test.jpg","alt":"Test","tags":"test","published_at":"2026-12-13","sort_order":0,"document":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Test"}]}]}}');
do $$ begin
 if not exists(select 1 from public.staff_blog_overview where id='00000000-0000-4000-8000-000000001234') then raise exception 'Draft missing from staff list'; end if;
 if exists(select 1 from public.blog_posts where id='00000000-0000-4000-8000-000000001234') then raise exception 'Draft leaked to posts'; end if;
 perform public.publish_blog_draft('00000000-0000-4000-8000-000000001234',1);
 if not exists(select 1 from public.blog_posts where id='00000000-0000-4000-8000-000000001234' and published and revision=1) then raise exception 'Publication failed'; end if;
 update public.blog_drafts set data=jsonb_set(data,'{title}','"Working title"') where id='00000000-0000-4000-8000-000000001234' and revision=2;
 if not found then raise exception 'Draft revision did not advance'; end if;
 if exists(select 1 from public.blog_posts where id='00000000-0000-4000-8000-000000001234' and title='Working title') then raise exception 'Autosave changed live story'; end if;
 update public.blog_drafts set data='{}' where id='00000000-0000-4000-8000-000000001234' and revision=2;
 if found then raise exception 'Stale write accepted'; end if;
 begin
 perform public.publish_blog_draft('00000000-0000-4000-8000-000000001234',2);
 raise exception 'Stale publication accepted';
 exception when raise_exception then if sqlerrm <> 'draft_conflict' then raise; end if; end;
 perform public.unpublish_blog_story('00000000-0000-4000-8000-000000001234',1,3);
 if exists(select 1 from public.blog_posts where id='00000000-0000-4000-8000-000000001234' and published) then raise exception 'Unpublish failed'; end if;
 perform public.publish_blog_draft('00000000-0000-4000-8000-000000001234',4);
end $$;
reset role;
set local role anon;
do $$ begin
 begin
 perform * from public.blog_drafts;
 raise exception 'Anonymous draft access accepted';
 exception when insufficient_privilege then null; end;
 if not exists(select 1 from public.blog_posts where id='00000000-0000-4000-8000-000000001234' and title='Working title') then raise exception 'Public story missing'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true) is not null as outsider_ready;
do $$ begin
 if exists(select 1 from public.blog_drafts) then raise exception 'Customer sees drafts'; end if;
 if exists(select 1 from public.staff_blog_overview) then raise exception 'Customer sees staff list'; end if;
 begin
 perform public.publish_blog_draft('00000000-0000-4000-8000-000000001234',5);
 raise exception 'Customer published story';
 exception when raise_exception then if sqlerrm <> 'staff_required' then raise; end if; end;
end $$;
reset role;
rollback;
select 'Private drafts, optimistic locking, atomic publish and unpublish — passed';
