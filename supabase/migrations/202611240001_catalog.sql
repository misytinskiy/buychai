BEGIN;
CREATE TABLE IF NOT EXISTS public.products (
 id text PRIMARY KEY,
 slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 name text NOT NULL,
 kind text NOT NULL,
 original_name text,
 region text,
 harvest text,
 description text NOT NULL,
 description_basis text NOT NULL CHECK (description_basis IN ('supplier','type_reference','pending_supplier')),
 brewing text,
 brewing_basis text CHECK (brewing_basis IN ('supplier','type_reference')),
 note text NOT NULL,
 flavors text[] NOT NULL DEFAULT '{}',
 image text,
 retail boolean NOT NULL DEFAULT true,
 published boolean NOT NULL DEFAULT false,
 sort_order integer NOT NULL DEFAULT 0,
 price numeric(12,2) CHECK (price >= 0),
 currency text CHECK (currency ~ '^[A-Z]{3}$'),
 retail_weights integer[] NOT NULL DEFAULT '{}',
 wholesale_weights integer[] NOT NULL DEFAULT '{}',
 CHECK ((price IS NULL) = (currency IS NULL))
);
CREATE TABLE IF NOT EXISTS public.product_import_metadata (
 product_id text PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
 source_file text NOT NULL,
 source_sha256 text NOT NULL,
 source_sheet text NOT NULL,
 source_row integer NOT NULL,
 raw jsonb NOT NULL,
 sources jsonb NOT NULL DEFAULT '[]',
 review_flags text[] NOT NULL DEFAULT '{}'
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_import_metadata ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.products, public.product_import_metadata FROM anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products, public.product_import_metadata TO service_role;
DROP POLICY IF EXISTS "Read published retail catalog" ON public.products;
CREATE POLICY "Read published retail catalog" ON public.products FOR SELECT TO anon, authenticated USING (published AND retail);
CREATE INDEX IF NOT EXISTS products_catalog_order ON public.products(sort_order) WHERE published AND retail;
COMMENT ON TABLE public.product_import_metadata IS 'Original workbook fields, external sources, unresolved supplier questions. Not exposed to website roles.';
COMMIT;
NOTIFY pgrst, 'reload schema';
