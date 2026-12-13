-- Transactional authorization regression checks; leaves no changes behind.
BEGIN;
CREATE TEMP TABLE staff_test_identity AS SELECT id FROM auth.users WHERE lower(email)='crocorocky@gmail.com';
GRANT SELECT ON staff_test_identity TO authenticated;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.staff_members) THEN RAISE EXCEPTION 'membership leak'; END IF;
 BEGIN
  INSERT INTO public.staff_members VALUES('00000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'self promotion permitted';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 BEGIN
  INSERT INTO public.products(id,slug,name,kind,description,description_basis,note) VALUES('staff-rls-test','staff-rls-test','Test','Test','','supplier','');
  RAISE EXCEPTION 'customer insert permitted';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
END $$;
SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM staff_test_identity),true);
INSERT INTO public.products(id,slug,name,kind,description,description_basis,note,published) VALUES('staff-rls-test','staff-rls-test','Test','Test','','supplier','',false);
UPDATE public.products SET name='Edited' WHERE id='staff-rls-test';
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM public.products WHERE id='staff-rls-test' AND name='Edited') THEN RAISE EXCEPTION 'staff edit failed'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.products WHERE id='staff-rls-test') THEN RAISE EXCEPTION 'draft leak'; END IF;
 UPDATE public.products SET name='Unauthorized' WHERE id='staff-rls-test';
 IF FOUND THEN RAISE EXCEPTION 'customer update permitted'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'Staff RLS checks passed';
