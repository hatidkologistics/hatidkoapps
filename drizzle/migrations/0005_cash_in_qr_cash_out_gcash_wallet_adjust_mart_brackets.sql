ALTER TABLE public.platform_settings
  ADD COLUMN admin_payment_qr text,
  ADD COLUMN admin_payment_name text NOT NULL DEFAULT '',
  ADD COLUMN admin_payment_note text NOT NULL DEFAULT '';

ALTER TABLE public.wallet_transactions
  ADD COLUMN payout_account_name text,
  ADD COLUMN payout_account_number text,
  ADD COLUMN admin_message text,
  ADD COLUMN admin_proof_url text,
  ADD COLUMN reviewed_at timestamptz;

CREATE INDEX IF NOT EXISTS wallet_transactions_status_created_idx ON public.wallet_transactions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS wallet_transactions_wallet_created_idx ON public.wallet_transactions (wallet_id, created_at DESC);

ALTER TABLE public.wallet_transfers ADD COLUMN direction text NOT NULL DEFAULT 'credit';
ALTER TABLE public.wallet_transfers ADD CONSTRAINT wallet_transfers_direction_check CHECK (direction IN ('credit', 'debit'));

ALTER TABLE public.mart_products DROP CONSTRAINT mart_products_category_check;
ALTER TABLE public.mart_products ADD CONSTRAINT mart_products_category_check CHECK (category IN (
  'Food', 'Groceries', 'Gadgets', 'Essentials',
  'Food & Drinks', 'Groceries & Essentials', 'Gadgets & Tech', 'Fashion & Personal', 'Home & Services', 'Others'));

-- Private proof photos: users read their own folder and the cash-in QR; management reads all.
CREATE POLICY "wallet_proofs_read" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'wallet-proofs'
  AND ((storage.foldername(name))[1] IN ('qr', (auth.uid())::text) OR public.has_role(auth.uid(), 'super_admin'))
);
CREATE POLICY "wallet_proofs_upload" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'wallet-proofs'
  AND (
    public.has_role(auth.uid(), 'super_admin')
    OR (
      (storage.foldername(name))[1] = (auth.uid())::text
      AND storage.filename(name) LIKE 'cashin-%'
      AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.kyc_status NOT IN ('frozen', 'banned'))
    )
  )
);

CREATE OR REPLACE FUNCTION public.get_cash_in_details()
RETURNS TABLE(qr_path text, account_name text, instructions text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  RETURN QUERY SELECT s.admin_payment_qr, s.admin_payment_name, s.admin_payment_note FROM public.platform_settings s WHERE s.id = 1;
END $$;

CREATE OR REPLACE FUNCTION public.set_cash_in_qr(p_qr_path text, p_account_name text, p_instructions text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Management access required'; END IF;
  IF length(coalesce(p_account_name, '')) > 100 OR length(coalesce(p_instructions, '')) > 500 THEN
    RAISE EXCEPTION 'The account name or instructions are too long';
  END IF;
  IF p_qr_path IS NOT NULL AND (split_part(p_qr_path, '/', 1) <> 'qr'
     OR NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id = 'wallet-proofs' AND o.name = p_qr_path)) THEN
    RAISE EXCEPTION 'Upload the QR image first';
  END IF;
  UPDATE public.platform_settings
     SET admin_payment_qr = coalesce(p_qr_path, admin_payment_qr),
         admin_payment_name = trim(coalesce(p_account_name, '')),
         admin_payment_note = trim(coalesce(p_instructions, '')),
         updated_at = now()
   WHERE id = 1;
END $$;

CREATE OR REPLACE FUNCTION public.request_cash_in(p_amount numeric, p_reference text, p_proof_path text, p_request uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  u uuid := auth.uid();
  amt numeric := ROUND(p_amount, 2);
  ref text := trim(coalesce(p_reference, ''));
  w public.wallets;
  tid uuid;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_request IS NULL OR amt IS NULL OR amt <= 0 OR amt > 100000 THEN RAISE EXCEPTION 'Enter an amount from ₱1.00 to ₱100,000.00'; END IF;
  IF length(ref) NOT BETWEEN 3 AND 120 THEN RAISE EXCEPTION 'Enter the reference number shown on your payment receipt'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  SELECT t.id INTO tid FROM public.wallet_transactions t WHERE t.reference_number = p_request::text;
  IF tid IS NOT NULL THEN RETURN tid; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u AND p.kyc_status IN ('frozen', 'banned')) THEN
    RAISE EXCEPTION 'Your account is restricted';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.platform_settings s WHERE s.id = 1 AND s.admin_payment_qr IS NOT NULL) THEN
    RAISE EXCEPTION 'Cash in is not available yet. The payment QR code has not been set.';
  END IF;
  IF p_proof_path IS NULL OR split_part(p_proof_path, '/', 1) <> u::text
     OR NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id = 'wallet-proofs' AND o.name = p_proof_path) THEN
    RAISE EXCEPTION 'Upload your proof of payment photo';
  END IF;
  SELECT * INTO w FROM public.wallets WHERE user_id = u AND vault_type = 'user_pitaka' FOR UPDATE;
  IF w.id IS NULL THEN RAISE EXCEPTION 'Wallet not found'; END IF;
  IF (SELECT count(*) FROM public.wallet_transactions t WHERE t.wallet_id = w.id AND t.type = 'deposit' AND t.status = 'pending') >= 5 THEN
    RAISE EXCEPTION 'You already have 5 cash-in requests waiting for review';
  END IF;
  INSERT INTO public.wallet_transactions (wallet_id, type, amount, channel, reference_number, receipt_url, notes, status)
  VALUES (w.id, 'deposit', amt, 'QR Payment', p_request::text, p_proof_path, ref, 'pending')
  RETURNING id INTO tid;
  RETURN tid;
END $$;

CREATE OR REPLACE FUNCTION public.request_cash_out(p_amount numeric, p_gcash_number text, p_account_name text, p_request uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  u uuid := auth.uid();
  amt numeric := ROUND(p_amount, 2);
  num text := trim(coalesce(p_gcash_number, ''));
  nm text := trim(coalesce(p_account_name, ''));
  w public.wallets;
  tid uuid;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_request IS NULL OR amt IS NULL OR amt > 100000 THEN RAISE EXCEPTION 'Enter an amount up to ₱100,000.00'; END IF;
  IF amt < 100 THEN RAISE EXCEPTION 'Minimum cash-out is ₱100.00'; END IF;
  IF num !~ '^09[0-9]{9}$' THEN RAISE EXCEPTION 'Enter an 11-digit GCash number that starts with 09'; END IF;
  IF length(nm) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Enter the name on the GCash account'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  SELECT t.id INTO tid FROM public.wallet_transactions t WHERE t.reference_number = p_request::text;
  IF tid IS NOT NULL THEN RETURN tid; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u AND p.kyc_status IN ('frozen', 'banned')) THEN
    RAISE EXCEPTION 'Your account is restricted';
  END IF;
  SELECT * INTO w FROM public.wallets WHERE user_id = u AND vault_type = 'user_pitaka' FOR UPDATE;
  IF w.id IS NULL THEN RAISE EXCEPTION 'Wallet not found'; END IF;
  IF w.balance < amt THEN
    RAISE EXCEPTION 'Insufficient balance. Current ₱%, required ₱%, shortfall ₱%', w.balance, amt, amt - w.balance;
  END IF;
  UPDATE public.wallets SET balance = balance - amt, updated_at = now() WHERE id = w.id;
  INSERT INTO public.wallet_transactions (wallet_id, type, amount, channel, reference_number, notes, status, payout_account_name, payout_account_number)
  VALUES (w.id, 'withdrawal', -amt, 'GCash', p_request::text, 'GCash cash-out', 'pending', nm, num)
  RETURNING id INTO tid;
  RETURN tid;
END $$;

CREATE OR REPLACE FUNCTION public.review_wallet_request(p_id uuid, p_action text, p_message text, p_proof_path text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  t public.wallet_transactions;
  w public.wallets;
  msg text := trim(coalesce(p_message, ''));
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Management access required'; END IF;
  IF p_action NOT IN ('approve', 'reject') THEN RAISE EXCEPTION 'Invalid review'; END IF;
  IF length(msg) NOT BETWEEN 3 AND 500 THEN RAISE EXCEPTION 'Write a short message for the user (3 to 500 characters)'; END IF;
  SELECT * INTO t FROM public.wallet_transactions WHERE id = p_id FOR UPDATE;
  IF t.id IS NULL OR t.type NOT IN ('deposit', 'withdrawal') THEN RAISE EXCEPTION 'Request not found'; END IF;
  IF t.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  SELECT * INTO w FROM public.wallets WHERE id = t.wallet_id FOR UPDATE;
  IF p_proof_path IS NOT NULL AND (split_part(p_proof_path, '/', 1) <> w.user_id::text
     OR NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id = 'wallet-proofs' AND o.name = p_proof_path)) THEN
    RAISE EXCEPTION 'Upload the proof photo first';
  END IF;
  IF p_action = 'approve' AND t.type = 'withdrawal' AND p_proof_path IS NULL THEN
    RAISE EXCEPTION 'Attach the transfer money proof photo before approving a cash out';
  END IF;
  IF p_action = 'approve' AND t.type = 'deposit' THEN
    UPDATE public.wallets SET balance = balance + t.amount, updated_at = now() WHERE id = w.id;
  ELSIF p_action = 'reject' AND t.type = 'withdrawal' THEN
    UPDATE public.wallets SET balance = balance + abs(t.amount), updated_at = now() WHERE id = w.id;
  END IF;
  UPDATE public.wallet_transactions
     SET status = CASE WHEN p_action = 'approve' THEN 'approved' ELSE 'rejected' END,
         admin_message = msg, admin_proof_url = p_proof_path, reviewed_at = now()
   WHERE id = t.id;
END $$;

CREATE OR REPLACE FUNCTION public.super_admin_adjust_wallet_by_code(p_wallet_code text, p_amount numeric, p_direction text, p_notes text, p_request uuid)
RETURNS numeric
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  u uuid := auth.uid();
  amt numeric := ROUND(p_amount, 2);
  code text := upper(trim(coalesce(p_wallet_code, '')));
  note text := left(coalesce(nullif(trim(p_notes), ''), 'Management wallet adjustment'), 300);
  ref text;
  target public.profiles;
  aw public.wallets;
  tw public.wallets;
  new_admin numeric;
  new_target numeric;
BEGIN
  IF u IS NULL OR NOT public.has_role(u, 'super_admin') THEN RAISE EXCEPTION 'Super admin access required'; END IF;
  IF p_direction NOT IN ('credit', 'debit') THEN RAISE EXCEPTION 'Choose credit or debit'; END IF;
  IF p_request IS NULL OR amt IS NULL OR amt <= 0 OR amt > 10000000 THEN RAISE EXCEPTION 'Enter an amount from ₱0.01 to ₱10,000,000.00'; END IF;
  IF code !~ '^[A-Z0-9-]{4,32}$' THEN RAISE EXCEPTION 'Enter a valid Wallet ID Number'; END IF;
  ref := 'ADJ-' || p_request::text;
  PERFORM pg_advisory_xact_lock(hashtextextended(ref, 0));
  SELECT * INTO target FROM public.profiles WHERE wallet_code = code;
  IF target.id IS NULL THEN RAISE EXCEPTION 'No wallet has that Wallet ID Number'; END IF;
  IF EXISTS (SELECT 1 FROM public.wallet_transactions t WHERE t.reference_number = ref) THEN
    RETURN (SELECT balance FROM public.wallets WHERE user_id = target.id AND vault_type = 'user_pitaka');
  END IF;
  SELECT * INTO aw FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget' FOR UPDATE;
  SELECT * INTO tw FROM public.wallets WHERE user_id = target.id AND vault_type = 'user_pitaka' FOR UPDATE;
  IF aw.id IS NULL OR tw.id IS NULL THEN RAISE EXCEPTION 'Wallet not found'; END IF;
  IF p_direction = 'credit' THEN
    IF aw.balance < amt THEN RAISE EXCEPTION 'Insufficient management budget'; END IF;
    new_admin := ROUND(aw.balance - amt, 2);
    new_target := ROUND(tw.balance + amt, 2);
  ELSE
    IF tw.balance < amt THEN RAISE EXCEPTION 'That wallet only has ₱%, so ₱% cannot be deducted', tw.balance, amt; END IF;
    new_admin := ROUND(aw.balance + amt, 2);
    new_target := ROUND(tw.balance - amt, 2);
  END IF;
  UPDATE public.wallets SET balance = new_admin, updated_at = now() WHERE id = aw.id;
  UPDATE public.wallets SET balance = new_target, updated_at = now() WHERE id = tw.id;
  INSERT INTO public.wallet_transfers (admin_id, target_user_id, amount, reference_code, notes, admin_balance_before, admin_balance_after, target_balance_after, direction)
  VALUES (u, target.id, amt, ref, note, aw.balance, new_admin, new_target, p_direction);
  INSERT INTO public.wallet_transactions (wallet_id, vault_category, type, amount, channel, reference_number, notes, status)
  VALUES (tw.id, 'user_pitaka', CASE WHEN p_direction = 'credit' THEN 'admin_credit' ELSE 'admin_debit' END,
          CASE WHEN p_direction = 'credit' THEN amt ELSE -amt END, 'Admin Budget', ref, note, 'completed');
  RETURN new_target;
END $$;

CREATE OR REPLACE FUNCTION public.get_platform_liquidity()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Management access required'; END IF;
  RETURN jsonb_build_object(
    'income', coalesce((SELECT balance FROM public.wallets WHERE user_id IS NULL AND vault_type = 'owner_main_wallet'), 0),
    'insurance_pool', coalesce((SELECT balance FROM public.wallets WHERE user_id IS NULL AND vault_type = 'insurance_pool'), 0),
    'events_fund', coalesce((SELECT balance FROM public.wallets WHERE user_id IS NULL AND vault_type = 'events_fund'), 0),
    'admin_budget', coalesce((SELECT balance FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget'), 0),
    'user_balances', coalesce((SELECT sum(balance) FROM public.wallets WHERE vault_type = 'user_pitaka'), 0),
    'user_count', (SELECT count(*) FROM public.profiles),
    'pending_cash_in', (SELECT count(*) FROM public.wallet_transactions WHERE status = 'pending' AND type = 'deposit'),
    'pending_cash_in_total', coalesce((SELECT sum(amount) FROM public.wallet_transactions WHERE status = 'pending' AND type = 'deposit'), 0),
    'pending_cash_out', (SELECT count(*) FROM public.wallet_transactions WHERE status = 'pending' AND type = 'withdrawal'),
    'pending_cash_out_total', coalesce((SELECT sum(abs(amount)) FROM public.wallet_transactions WHERE status = 'pending' AND type = 'withdrawal'), 0),
    'pending_kyc', (SELECT count(*) FROM public.kyc_submissions WHERE status = 'pending'),
    'completed_bookings', (SELECT count(*) FROM public.bookings WHERE status = 'Completed')
  );
END $$;

CREATE OR REPLACE FUNCTION public.list_mart_products()
RETURNS TABLE(id uuid, title text, category text, price numeric, stock integer, image_url text, seller_name text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT m.id, m.title, m.category, m.price, m.stock, m.image_url,
         coalesce(nullif(trim(p.full_name), ''), 'Hatid Mart seller'), m.created_at
    FROM public.mart_products m
    JOIN public.profiles p ON p.id = m.seller_id
   WHERE m.stock > 0 AND p.kyc_status NOT IN ('frozen', 'banned')
   ORDER BY m.created_at DESC
   LIMIT 300
$$;

CREATE OR REPLACE FUNCTION public.apply_kyc_exemption()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.kyc_exempt_emails e WHERE e.email = lower(trim(NEW.email))) THEN
    RETURN NEW;
  END IF;
  UPDATE public.profiles
     SET kyc_status = 'approved', kyc_exempt = true, status_reason = NULL, contract_signed = true
   WHERE id = NEW.id AND kyc_status NOT IN ('frozen', 'banned');
  IF FOUND THEN
    INSERT INTO public.user_roles(user_id, role)
    VALUES (NEW.id, 'customer'), (NEW.id, 'rider'), (NEW.id, 'seller')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;

REVOKE EXECUTE ON FUNCTION public.apply_kyc_exemption() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_cash_in_details() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_cash_in_qr(text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.request_cash_in(numeric, text, text, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.request_cash_out(numeric, text, text, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.review_wallet_request(uuid, text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.super_admin_adjust_wallet_by_code(text, numeric, text, text, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_platform_liquidity() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_cash_in_details() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_cash_in_qr(text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.request_cash_in(numeric, text, text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.request_cash_out(numeric, text, text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.review_wallet_request(uuid, text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.super_admin_adjust_wallet_by_code(text, numeric, text, text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_platform_liquidity() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.list_mart_products() TO anon, authenticated, service_role;