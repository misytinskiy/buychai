BEGIN;
CREATE TABLE public.orders (
 id uuid PRIMARY KEY,
 number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','completed','cancelled')),
 customer jsonb NOT NULL,
 items jsonb NOT NULL,
 request_payload jsonb NOT NULL,
 pricing_status text NOT NULL DEFAULT 'quote_required'
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.orders FROM anon, authenticated;
GRANT ALL ON public.orders TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.orders_number_seq TO service_role;
CREATE INDEX orders_phone_created ON public.orders ((customer->>'phone'), created_at);
CREATE FUNCTION public.submit_order(request_id uuid, customer_data jsonb, cart_items jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE existing public.orders; p public.products; item jsonb; snapshots jsonb := '[]'; qty integer; grams integer; result_number bigint;
BEGIN
 IF jsonb_typeof(cart_items) <> 'array' OR jsonb_array_length(cart_items) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'invalid_cart'; END IF;
 IF length(customer_data->>'name') NOT BETWEEN 2 AND 100 OR (customer_data->>'phone') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'invalid_contact'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(request_id::text,0));
 SELECT * INTO existing FROM public.orders WHERE id=request_id;
 IF FOUND THEN
  IF existing.request_payload <> jsonb_build_object('customer',customer_data,'items',cart_items) THEN RAISE EXCEPTION 'request_conflict'; END IF;
  RETURN jsonb_build_object('number',existing.number);
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(customer_data->>'phone',1));
 IF (SELECT count(*) FROM public.orders WHERE customer->>'phone'=customer_data->>'phone' AND created_at > now()-interval '1 hour') >= 5 THEN RAISE EXCEPTION 'too_many_orders'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(cart_items) LOOP
  qty := (item->>'quantity')::integer; grams := (item->>'weight')::integer;
  IF qty IS NULL OR qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
  SELECT * INTO p FROM public.products WHERE id=item->>'id' AND retail AND published;
  IF NOT FOUND THEN RAISE EXCEPTION 'product_unavailable'; END IF;
  IF (cardinality(p.retail_weights)=0 AND grams IS NOT NULL) OR (cardinality(p.retail_weights)>0 AND (grams IS NULL OR NOT grams=ANY(p.retail_weights))) THEN RAISE EXCEPTION 'weight_unavailable'; END IF;
  snapshots := snapshots || jsonb_build_array(jsonb_build_object('product_id',p.id,'name',p.name,'slug',p.slug,'quantity',qty,'weight',grams,'reference_price',p.price,'currency',p.currency));
 END LOOP;
 INSERT INTO public.orders(id,customer,items,request_payload) VALUES(request_id,customer_data,snapshots,jsonb_build_object('customer',customer_data,'items',cart_items)) RETURNING number INTO result_number;
 RETURN jsonb_build_object('number',result_number);
END;
$$;
REVOKE ALL ON FUNCTION public.submit_order(uuid,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_order(uuid,jsonb,jsonb) TO service_role;
COMMIT;
NOTIFY pgrst, 'reload schema';
