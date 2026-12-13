begin;
-- Supabase default privileges may grant new tables to anon: make draft grants explicit.
revoke all on public.blog_drafts from anon, authenticated;
grant select, insert, update on public.blog_drafts to authenticated;
revoke all on public.staff_blog_overview from anon, authenticated;
grant select on public.staff_blog_overview to authenticated;
commit;
notify pgrst, 'reload schema';
