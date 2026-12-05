ALTER TABLE public.mart_products ADD COLUMN description text NOT NULL DEFAULT '';
ALTER TABLE public.mart_products ADD CONSTRAINT mart_products_description_len CHECK (length(description) <= 1200);
ALTER TABLE public.mart_products ADD CONSTRAINT mart_products_image_path CHECK (
  image_url = '' OR image_url ~ ('^' || seller_id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
) NOT VALID;
CREATE INDEX IF NOT EXISTS mart_products_seller_id_idx ON public.mart_products (seller_id);

DROP FUNCTION public.list_mart_products();
CREATE FUNCTION public.list_mart_products()
RETURNS TABLE(id uuid, title text, description text, category text, price numeric, stock integer, has_image boolean, seller_name text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT m.id, m.title, m.description, m.category, m.price, m.stock, m.image_url <> '',
         coalesce(nullif(trim(p.full_name), ''), 'Hatid Mart seller'), m.created_at
    FROM public.mart_products m
    JOIN public.profiles p ON p.id = m.seller_id
   WHERE m.stock > 0 AND p.kyc_status NOT IN ('frozen', 'banned')
   ORDER BY m.created_at DESC
   LIMIT 300
$$;
REVOKE ALL ON FUNCTION public.list_mart_products() FROM public;
GRANT EXECUTE ON FUNCTION public.list_mart_products() TO anon, authenticated, service_role;

CREATE POLICY mart_products_photo_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'mart-products' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR public.has_role((select auth.uid()), 'super_admin')));
CREATE POLICY mart_products_photo_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'mart-products' AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND public.has_role((select auth.uid()), 'seller')
  AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (select auth.uid()) AND p.kyc_status = 'approved'));
CREATE POLICY mart_products_photo_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'mart-products' AND (storage.foldername(name))[1] = (select auth.uid())::text);

DROP POLICY wallet_proofs_read ON storage.objects;
CREATE POLICY wallet_proofs_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'wallet-proofs' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR public.has_role((select auth.uid()), 'super_admin')));