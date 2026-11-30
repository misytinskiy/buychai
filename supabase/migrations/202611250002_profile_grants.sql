BEGIN;
REVOKE ALL ON public.profiles FROM anon,authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE(full_name,phone,city,address,account_type,company_name,tax_id) ON public.profiles TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
