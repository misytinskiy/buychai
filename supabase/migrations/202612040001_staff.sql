BEGIN;
CREATE TABLE public.staff_members (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.staff_members FROM anon, authenticated;
GRANT SELECT ON public.staff_members TO authenticated;
GRANT ALL ON public.staff_members TO service_role;
CREATE POLICY own_staff_membership ON public.staff_members FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
GRANT INSERT, UPDATE ON public.products TO authenticated;
CREATE POLICY staff_read_products ON public.products FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid())));
CREATE POLICY staff_insert_products ON public.products FOR INSERT TO authenticated WITH CHECK(EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid())));
CREATE POLICY staff_update_products ON public.products FOR UPDATE TO authenticated USING(EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid()))) WITH CHECK(EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid())));
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES('product-images','product-images',true,5242880,ARRAY['image/jpeg','image/png','image/webp']) ON CONFLICT(id) DO NOTHING;
CREATE POLICY staff_upload_product_images ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid())));
CREATE POLICY staff_remove_product_images ON storage.objects FOR DELETE TO authenticated USING(bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.staff_members WHERE user_id=(SELECT auth.uid())));
COMMIT;
NOTIFY pgrst, 'reload schema';
