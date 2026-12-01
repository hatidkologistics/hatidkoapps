-- 1. has_role: only answers for the caller's own account
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ SELECT COALESCE(_user_id = auth.uid(), false) AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $function$;
REVOKE ALL ON FUNCTION public.has_role(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,text) TO authenticated, service_role;

-- 2. submit_kyc: rider and seller roles are never granted automatically
CREATE OR REPLACE FUNCTION public.submit_kyc(p_role text, p_id_type text, p_last_four text, p_documents jsonb, p_selfie text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE u uuid:=auth.uid(); p public.profiles; s public.platform_settings; required text[]; k text; path text; kid uuid; approved boolean;
BEGIN
  SELECT * INTO p FROM public.profiles WHERE id=u FOR UPDATE;
  IF p.id IS NULL OR NOT p.privacy_consent_accepted THEN RAISE EXCEPTION 'Sign in and explicit privacy consent required'; END IF;
  IF p.kyc_status IN('frozen','banned') THEN RAISE EXCEPTION 'Restricted accounts cannot submit automatic verification'; END IF;
  IF p_role NOT IN('rider_motor_car','rider_bike_ebike','seller','customer') OR length(p_id_type)>100 OR p_last_four !~ '^[0-9A-Za-z]{4}$' THEN RAISE EXCEPTION 'Invalid verification details'; END IF;
  required:=CASE p_role WHEN 'rider_motor_car' THEN ARRAY['id','clearance','vehicle','orcr'] WHEN 'rider_bike_ebike' THEN ARRAY['id','clearance','vehicle'] WHEN 'seller' THEN ARRAY['id','clearance'] ELSE ARRAY['id'] END;
  FOREACH k IN ARRAY required LOOP
    path:=p_documents->>k;
    IF path IS NULL OR split_part(path,'/',1)<>u::text OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='kyc-private' AND name=path) THEN RAISE EXCEPTION 'Missing required private document: %',k; END IF;
  END LOOP;
  IF split_part(p_selfie,'/',1)<>u::text OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='kyc-private' AND name=p_selfie) THEN RAISE EXCEPTION 'Private selfie upload required'; END IF;
  SELECT * INTO s FROM public.platform_settings WHERE id=1;
  -- Automatic approval never grants a privileged role: rider and seller applications always wait for management review.
  approved:=s.auto_approve_kyc_enabled AND p_role='customer';
  INSERT INTO public.kyc_submissions(user_id,target_role,id_type,masked_id_number,document_urls,selfie_url,auto_checked,status)
    VALUES(u,p_role,p_id_type,'XXXX-XXXX-'||p_last_four,p_documents,p_selfie,approved,CASE WHEN approved THEN 'approved' ELSE 'pending' END) RETURNING id INTO kid;
  UPDATE public.profiles SET kyc_status=CASE WHEN approved THEN 'approved' ELSE 'pending' END WHERE id=u;
  RETURN kid;
END $function$;

-- 3. complete_stop: restricted or non-rider accounts cannot update stops
CREATE OR REPLACE FUNCTION public.complete_stop(p_stop uuid, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE u uuid:=auth.uid();
BEGIN
  IF p_status NOT IN('Delivered','Failed') THEN RAISE EXCEPTION 'Invalid stop status'; END IF;
  IF u IS NULL OR NOT public.has_role(u,'rider') THEN RAISE EXCEPTION 'Stop update is not allowed'; END IF;
  IF EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND kyc_status IN('frozen','banned')) THEN RAISE EXCEPTION 'Account is restricted'; END IF;
  UPDATE public.booking_stops st SET status=p_status,completed_at=now() FROM public.bookings b WHERE b.id=st.booking_id AND st.id=p_stop AND b.rider_id=u AND b.status='In Transit';
  IF NOT FOUND THEN RAISE EXCEPTION 'Stop update is not allowed'; END IF;
END $function$;

-- 4. platform_settings: full record for management only; public allowlist via function
ALTER POLICY settings_read ON public.platform_settings TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
REVOKE SELECT ON public.platform_settings FROM anon;

CREATE OR REPLACE FUNCTION public.get_public_settings()
 RETURNS TABLE(
   passenger_ride_enabled boolean,
   credit_loan_enabled boolean,
   holiday_mode_enabled boolean,
   holiday_label text,
   holiday_rate_bonus numeric,
   min_cod_rider_balance numeric,
   max_active_rider_deliveries integer,
   loan_interest_rate numeric,
   short_term_days integer,
   long_term_days integer
 )
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT s.passenger_ride_enabled, s.credit_loan_enabled, s.holiday_mode_enabled, s.holiday_label, s.holiday_rate_bonus,
         s.min_cod_rider_balance, s.max_active_rider_deliveries, s.loan_interest_rate, s.short_term_days, s.long_term_days
  FROM public.platform_settings s WHERE s.id = 1
$function$;
REVOKE ALL ON FUNCTION public.get_public_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_settings() TO anon, authenticated, service_role;

-- 5. mart_products: public sees in-stock products only; management can read all
ALTER POLICY products_read ON public.mart_products USING (stock > 0);
CREATE POLICY products_admin_read ON public.mart_products FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));