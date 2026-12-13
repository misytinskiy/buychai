BEGIN;
CREATE TEMP TABLE staff_test_identity AS SELECT id FROM auth.users WHERE lower(email)='crocorocky@gmail.com';
GRANT SELECT ON staff_test_identity TO authenticated;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM staff_test_identity),true);
INSERT INTO public.products(id,slug,name,kind,description,description_basis,note,published)
VALUES('revision-test','revision-test','Original','Test','','supplier','',false);
DO $$
BEGIN
 UPDATE public.products SET name='First editor' WHERE id='revision-test' AND revision=1;
 IF NOT FOUND THEN RAISE EXCEPTION 'first save failed'; END IF;
 UPDATE public.products SET name='Stale editor' WHERE id='revision-test' AND revision=1;
 IF FOUND THEN RAISE EXCEPTION 'stale update accepted'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE id='revision-test' AND revision=2 AND name='First editor') THEN RAISE EXCEPTION 'saved data overwritten'; END IF;
 UPDATE public.products SET name='Reloaded editor', revision=1 WHERE id='revision-test' AND revision=2;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE id='revision-test' AND revision=3 AND name='Reloaded editor') THEN RAISE EXCEPTION 'revision is not enforced by database'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'Product revision checks passed';
