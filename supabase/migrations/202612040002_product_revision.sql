BEGIN;
ALTER TABLE public.products ADD COLUMN revision integer NOT NULL DEFAULT 1;
CREATE FUNCTION public.bump_product_revision() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 NEW.revision := OLD.revision + 1;
 RETURN NEW;
END;
$$;
CREATE TRIGGER bump_product_revision BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.bump_product_revision();
-- Preserve the current presentation order once, then let staff control it in the database.
WITH featured(id, position) AS (VALUES
 ('assortment-073',0),('assortment-066',1),('assortment-072',2),
 ('assortment-061',3),('assortment-021',4),('assortment-040',5)
), baseline AS (SELECT coalesce(min(sort_order),0)-6 AS first_order FROM public.products)
UPDATE public.products p SET sort_order=b.first_order+f.position
FROM featured f, baseline b WHERE p.id=f.id;
COMMIT;
NOTIFY pgrst, 'reload schema';
