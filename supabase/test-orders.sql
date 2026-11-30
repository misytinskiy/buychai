-- All test records are rolled back. Sequence numbers may have gaps.
BEGIN;
SET LOCAL ROLE service_role;
DO $$
DECLARE token uuid := gen_random_uuid(); contact jsonb := '{"name":"Integration test","phone":"00000000000","delivery":"pickup"}'; basket jsonb := '[{"id":"assortment-007","weight":null,"quantity":2}]'; first_result jsonb; second_result jsonb; blocked boolean;
BEGIN
 first_result:=public.submit_order(token,contact,basket);
 second_result:=public.submit_order(token,contact,basket);
 IF first_result<>second_result OR (SELECT count(*) FROM public.orders WHERE id=token)<>1 THEN RAISE EXCEPTION 'Idempotency failed'; END IF;
 IF (SELECT items->0->>'name' FROM public.orders WHERE id=token)<>'Makinoshiro' THEN RAISE EXCEPTION 'Snapshot failed'; END IF;
 blocked:=false;
 BEGIN PERFORM public.submit_order(gen_random_uuid(),contact,'[{"id":"assortment-011","weight":null,"quantity":1}]'); EXCEPTION WHEN OTHERS THEN IF SQLERRM='product_unavailable' THEN blocked:=true; ELSE RAISE; END IF; END;
 IF NOT blocked THEN RAISE EXCEPTION 'Wholesale product accepted'; END IF;
 blocked:=false;
 BEGIN PERFORM public.submit_order(gen_random_uuid(),contact,'[{"id":"assortment-007","weight":250,"quantity":1}]'); EXCEPTION WHEN OTHERS THEN IF SQLERRM='weight_unavailable' THEN blocked:=true; ELSE RAISE; END IF; END;
 IF NOT blocked THEN RAISE EXCEPTION 'Unknown weight accepted'; END IF;
 IF has_table_privilege('anon','public.orders','SELECT') OR has_table_privilege('anon','public.orders','INSERT') OR has_function_privilege('anon','public.submit_order(uuid,jsonb,jsonb,uuid)','EXECUTE') THEN RAISE EXCEPTION 'Anonymous access not blocked'; END IF;
 RAISE NOTICE 'PASS: order snapshot, idempotency, wholesale exclusion, weight validation, private orders';
END $$;
ROLLBACK;
