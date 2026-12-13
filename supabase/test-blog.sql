BEGIN;
CREATE TEMP TABLE blog_test_identity AS SELECT id FROM auth.users WHERE lower(email)='crocorocky@gmail.com';
GRANT SELECT ON blog_test_identity TO authenticated;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM blog_test_identity),true);
INSERT INTO public.blog_posts(slug,title,category,published) VALUES ('cms-transaction-test','Test','Test',false);
DO $$ BEGIN
 UPDATE public.blog_posts SET title='Edited' WHERE slug='cms-transaction-test' AND revision=1;
 IF NOT FOUND THEN RAISE EXCEPTION 'Staff cannot edit'; END IF;
 UPDATE public.blog_posts SET title='Stale' WHERE slug='cms-transaction-test' AND revision=1;
 IF FOUND THEN RAISE EXCEPTION 'Stale revision accepted'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.blog_posts WHERE slug='cms-transaction-test' AND revision=2 AND title='Edited') THEN RAISE EXCEPTION 'Revision failed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.blog_posts WHERE slug='cms-transaction-test') THEN RAISE EXCEPTION 'Draft visible anonymously'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.blog_posts WHERE slug='puer-for-beginners') THEN RAISE EXCEPTION 'Published story missing'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.blog_posts WHERE slug='cms-transaction-test') THEN RAISE EXCEPTION 'Draft visible to outsider'; END IF;
 BEGIN
 INSERT INTO public.blog_posts(slug,title,category) VALUES('outsider-test','Test','Test');
 RAISE EXCEPTION 'Unauthorized insert accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 UPDATE public.blog_posts SET title='Hacked' WHERE slug='puer-for-beginners';
 IF FOUND THEN RAISE EXCEPTION 'Unauthorized update accepted'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'Blog RLS and revision checks passed';
