SELECT 'products', count(*), count(*) FILTER (WHERE retail), count(*) FILTER (WHERE NOT retail) FROM public.products;
SELECT 'anonymous_write_permissions', has_table_privilege('anon','public.products','INSERT'), has_table_privilege('anon','public.products','UPDATE'), has_table_privilege('anon','public.products','DELETE');
SELECT 'private_metadata_read', has_table_privilege('anon','public.product_import_metadata','SELECT');
SELECT 'rls', relname, relrowsecurity FROM pg_class WHERE oid IN ('public.products'::regclass,'public.product_import_metadata'::regclass);
