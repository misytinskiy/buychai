BEGIN;
CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 account_type text NOT NULL DEFAULT 'b2c' CHECK(account_type IN ('b2c','b2b')),
 full_name text NOT NULL DEFAULT '' CHECK(length(full_name)<=100),
 phone text NOT NULL DEFAULT '' CHECK(length(phone)<=40),
 city text NOT NULL DEFAULT '' CHECK(length(city)<=100),
 address text NOT NULL DEFAULT '' CHECK(length(address)<=300),
 company_name text NOT NULL DEFAULT '' CHECK(length(company_name)<=100),
 tax_id text NOT NULL DEFAULT '' CHECK(length(tax_id)<=100),
 CHECK(account_type<>'b2b' OR (length(company_name)>0 AND length(tax_id)>0))
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT,UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
CREATE POLICY own_profile ON public.profiles FOR SELECT TO authenticated USING(id=(SELECT auth.uid()));
CREATE POLICY edit_own_profile ON public.profiles FOR UPDATE TO authenticated USING(id=(SELECT auth.uid())) WITH CHECK(id=(SELECT auth.uid()));
CREATE FUNCTION public.create_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO public.profiles(id,full_name,account_type,company_name,tax_id) VALUES(NEW.id,left(coalesce(NEW.raw_user_meta_data->>'full_name',''),100),CASE WHEN NEW.raw_user_meta_data->>'account_type'='b2b' AND coalesce(NEW.raw_user_meta_data->>'company_name','')<>'' AND coalesce(NEW.raw_user_meta_data->>'tax_id','')<>'' THEN 'b2b' ELSE 'b2c' END,left(coalesce(NEW.raw_user_meta_data->>'company_name',''),100),left(coalesce(NEW.raw_user_meta_data->>'tax_id',''),100));
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.create_profile() FROM PUBLIC;
CREATE TRIGGER create_user_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile();
INSERT INTO public.profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;
ALTER TABLE public.orders ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN channel text NOT NULL DEFAULT 'b2c' CHECK(channel IN ('b2c','b2b'));
CREATE INDEX orders_user_created ON public.orders(user_id,created_at DESC);
GRANT SELECT ON public.orders TO authenticated;
CREATE POLICY own_orders ON public.orders FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE POLICY business_products ON public.products FOR SELECT TO authenticated USING(published AND EXISTS(SELECT 1 FROM public.profiles WHERE id=(SELECT auth.uid()) AND account_type='b2b'));
DROP FUNCTION public.submit_order(uuid,jsonb,jsonb);
CREATE FUNCTION public.submit_order(request_id uuid, customer_data jsonb, cart_items jsonb, owner_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE existing public.orders; p public.products; item jsonb; snapshots jsonb := '[]'; qty integer; grams integer; result_number bigint; buyer public.profiles; weights integer[]; channel_value text := 'b2c';
BEGIN
 IF owner_id IS NOT NULL THEN
 SELECT * INTO buyer FROM public.profiles WHERE id=owner_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'invalid_owner'; END IF;
 channel_value := buyer.account_type;
 IF channel_value='b2b' THEN customer_data := customer_data || jsonb_build_object('company_name',buyer.company_name,'tax_id',buyer.tax_id); END IF;
 END IF;
 IF jsonb_typeof(cart_items) <> 'array' OR jsonb_array_length(cart_items) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'invalid_cart'; END IF;
 IF length(customer_data->>'name') NOT BETWEEN 2 AND 100 OR (customer_data->>'phone') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'invalid_contact'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(request_id::text,0));
 SELECT * INTO existing FROM public.orders WHERE id=request_id;
 IF FOUND THEN
  IF existing.user_id IS DISTINCT FROM owner_id OR existing.request_payload <> jsonb_build_object('customer',customer_data,'items',cart_items) THEN RAISE EXCEPTION 'request_conflict'; END IF;
  RETURN jsonb_build_object('number',existing.number);
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(customer_data->>'phone',1));
 IF (SELECT count(*) FROM public.orders WHERE customer->>'phone'=customer_data->>'phone' AND created_at > now()-interval '1 hour') >= 5 THEN RAISE EXCEPTION 'too_many_orders'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(cart_items) LOOP
  qty := (item->>'quantity')::integer; grams := (item->>'weight')::integer;
  IF qty IS NULL OR qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
  SELECT * INTO p FROM public.products WHERE id=item->>'id' AND (retail OR channel_value='b2b') AND published;
  IF NOT FOUND THEN RAISE EXCEPTION 'product_unavailable'; END IF;
  weights := CASE WHEN channel_value='b2b' THEN p.wholesale_weights ELSE p.retail_weights END;
  IF (cardinality(weights)=0 AND grams IS NOT NULL) OR (cardinality(weights)>0 AND (grams IS NULL OR NOT grams=ANY(weights))) THEN RAISE EXCEPTION 'weight_unavailable'; END IF;
  snapshots := snapshots || jsonb_build_array(jsonb_build_object('product_id',p.id,'name',p.name,'slug',p.slug,'quantity',qty,'weight',grams,'reference_price',p.price,'currency',p.currency));
 END LOOP;
 INSERT INTO public.orders(id,user_id,channel,customer,items,request_payload) VALUES(request_id,owner_id,channel_value,customer_data,snapshots,jsonb_build_object('customer',customer_data,'items',cart_items)) RETURNING number INTO result_number;
 RETURN jsonb_build_object('number',result_number);
END;
$$;
REVOKE ALL ON FUNCTION public.submit_order(uuid,jsonb,jsonb,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_order(uuid,jsonb,jsonb,uuid) TO service_role;
COMMIT;
NOTIFY pgrst, 'reload schema';
