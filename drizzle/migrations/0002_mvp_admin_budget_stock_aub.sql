ALTER TABLE public.wallets DROP CONSTRAINT IF EXISTS wallets_vault_type_check;
ALTER TABLE public.wallets ADD CONSTRAINT wallets_vault_type_check
  CHECK (vault_type = ANY (ARRAY['user_pitaka'::text, 'owner_main_wallet'::text, 'insurance_pool'::text, 'events_fund'::text, 'admin_budget'::text]));

INSERT INTO public.wallets (user_id, vault_type, balance)
SELECT NULL, 'admin_budget', 9999999999.00
WHERE NOT EXISTS (
  SELECT 1 FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget'
);

CREATE TABLE IF NOT EXISTS public.budget_stock_monitoring (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  target_stock numeric NOT NULL DEFAULT 9999999999.00,
  low_stock_threshold numeric NOT NULL DEFAULT 1000000.00,
  critical_threshold numeric NOT NULL DEFAULT 250000.00,
  monitoring_enabled boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES public.profiles(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.budget_stock_monitoring TO authenticated;
GRANT ALL ON public.budget_stock_monitoring TO service_role;

ALTER TABLE public.budget_stock_monitoring ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS budget_stock_admin_read ON public.budget_stock_monitoring;
CREATE POLICY budget_stock_admin_read
  ON public.budget_stock_monitoring
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));

INSERT INTO public.budget_stock_monitoring (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.wallet_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES public.profiles(id),
  target_user_id uuid NOT NULL REFERENCES public.profiles(id),
  amount numeric NOT NULL CHECK (amount > 0),
  reference_code text NOT NULL,
  notes text NOT NULL DEFAULT '',
  admin_balance_before numeric NOT NULL,
  admin_balance_after numeric NOT NULL,
  target_balance_after numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.wallet_transfers TO authenticated;
GRANT ALL ON public.wallet_transfers TO service_role;

ALTER TABLE public.wallet_transfers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS wallet_transfers_read ON public.wallet_transfers;
CREATE POLICY wallet_transfers_read
  ON public.wallet_transfers
  FOR SELECT
  TO authenticated
  USING (target_user_id = auth.uid() OR public.has_role(auth.uid(), 'super_admin'));

CREATE OR REPLACE FUNCTION public.request_wallet_action(
  p_type text,
  p_amount numeric,
  p_channel text,
  p_reference text,
  p_request uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  u uuid := auth.uid();
  w public.wallets;
  tid uuid;
  amt numeric := ROUND(p_amount, 2);
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_type NOT IN ('deposit', 'withdrawal')
     OR p_channel NOT IN ('AUB', 'GCash', 'Maya', 'Merchant QR')
     OR amt <= 0 OR amt > 100000
     OR length(trim(p_reference)) NOT BETWEEN 3 AND 120 THEN
    RAISE EXCEPTION 'Invalid wallet request';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  SELECT id INTO tid FROM public.wallet_transactions WHERE reference_number = p_request::text;
  IF tid IS NOT NULL THEN RETURN tid; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = u AND kyc_status IN ('frozen', 'banned')) THEN
    RAISE EXCEPTION 'Your account is restricted';
  END IF;
  SELECT * INTO w FROM public.wallets WHERE user_id = u FOR UPDATE;
  IF p_type = 'withdrawal' THEN
    IF amt < 100 THEN RAISE EXCEPTION 'Minimum cash-out is ₱100.00'; END IF;
    IF w.balance < amt THEN
      RAISE EXCEPTION 'Insufficient balance. Current ₱%, required ₱%, shortfall ₱%', w.balance, amt, amt - w.balance;
    END IF;
    UPDATE public.wallets SET balance = balance - amt, updated_at = now() WHERE id = w.id;
  END IF;
  INSERT INTO public.wallet_transactions (wallet_id, type, amount, channel, reference_number, notes, status)
  VALUES (w.id, p_type, CASE WHEN p_type = 'withdrawal' THEN -amt ELSE amt END, p_channel, p_request::text, trim(p_reference), 'pending')
  RETURNING id INTO tid;
  RETURN tid;
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_super_admin_budget(
  p_new_budget numeric,
  p_notes text DEFAULT ''
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  u uuid := auth.uid();
  w public.wallets;
  old_bal numeric := 0;
  new_bal numeric := ROUND(p_new_budget, 2);
  delta numeric;
BEGIN
  IF u IS NULL OR NOT public.has_role(u, 'super_admin') THEN
    RAISE EXCEPTION 'Super admin access required';
  END IF;
  IF new_bal < 0 OR new_bal > 99999999999.99 THEN
    RAISE EXCEPTION 'Budget amount out of allowed range';
  END IF;
  SELECT * INTO w FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget' FOR UPDATE;
  IF w.id IS NULL THEN
    INSERT INTO public.wallets (user_id, vault_type, balance)
    VALUES (NULL, 'admin_budget', new_bal)
    RETURNING * INTO w;
    old_bal := 0;
  ELSE
    old_bal := w.balance;
    UPDATE public.wallets SET balance = new_bal, updated_at = now() WHERE id = w.id RETURNING * INTO w;
  END IF;
  delta := ROUND(new_bal - old_bal, 2);
  IF delta <> 0 THEN
    INSERT INTO public.wallet_transactions (wallet_id, vault_category, type, amount, channel, reference_number, notes, status)
    VALUES (
      w.id,
      'admin_budget',
      'budget_adjustment',
      delta,
      'Admin Budget',
      'BUDGET-' || replace(gen_random_uuid()::text, '-', ''),
      coalesce(nullif(trim(p_notes), ''), 'Super admin budget update'),
      'completed'
    );
  END IF;
  RETURN w.balance;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_budget_stock_status()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  u uuid := auth.uid();
  bal numeric := 0;
  cfg public.budget_stock_monitoring;
  st text;
BEGIN
  IF u IS NULL OR NOT public.has_role(u, 'super_admin') THEN
    RAISE EXCEPTION 'Super admin access required';
  END IF;
  SELECT coalesce(balance, 0) INTO bal FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget' LIMIT 1;
  SELECT * INTO cfg FROM public.budget_stock_monitoring WHERE id = 1;
  IF NOT cfg.monitoring_enabled THEN
    st := 'disabled';
  ELSIF bal <= cfg.critical_threshold THEN
    st := 'critical';
  ELSIF bal <= cfg.low_stock_threshold THEN
    st := 'low_stock';
  ELSE
    st := 'healthy';
  END IF;
  RETURN jsonb_build_object(
    'balance', bal,
    'target_stock', cfg.target_stock,
    'low_stock_threshold', cfg.low_stock_threshold,
    'critical_threshold', cfg.critical_threshold,
    'monitoring_enabled', cfg.monitoring_enabled,
    'status', st,
    'updated_at', cfg.updated_at
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.configure_budget_stock_monitoring(
  p_target_stock numeric,
  p_low_stock_threshold numeric,
  p_critical_threshold numeric,
  p_monitoring_enabled boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  u uuid := auth.uid();
  t_stock numeric := ROUND(p_target_stock, 2);
  low_th numeric := ROUND(p_low_stock_threshold, 2);
  crit_th numeric := ROUND(p_critical_threshold, 2);
BEGIN
  IF u IS NULL OR NOT public.has_role(u, 'super_admin') THEN
    RAISE EXCEPTION 'Super admin access required';
  END IF;
  IF t_stock < 0 OR low_th < 0 OR crit_th < 0 THEN
    RAISE EXCEPTION 'Thresholds must be zero or greater';
  END IF;
  IF crit_th > low_th THEN
    RAISE EXCEPTION 'Critical threshold cannot exceed low-stock threshold';
  END IF;
  UPDATE public.budget_stock_monitoring
  SET
    target_stock = t_stock,
    low_stock_threshold = low_th,
    critical_threshold = crit_th,
    monitoring_enabled = p_monitoring_enabled,
    updated_by = u,
    updated_at = now()
  WHERE id = 1;
  RETURN public.get_budget_stock_status();
END;
$function$;

CREATE OR REPLACE FUNCTION public.transfer_budget_to_user(
  p_target_user_id uuid,
  p_amount numeric,
  p_reference_code text,
  p_notes text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  u uuid := auth.uid();
  amt numeric := ROUND(p_amount, 2);
  ref text := trim(coalesce(p_reference_code, ''));
  admin_w public.wallets;
  target_w public.wallets;
  before_bal numeric;
  after_admin_bal numeric;
  after_target_bal numeric;
  transfer_id uuid;
BEGIN
  IF u IS NULL OR NOT public.has_role(u, 'super_admin') THEN
    RAISE EXCEPTION 'Super admin access required';
  END IF;
  IF p_target_user_id IS NULL OR amt <= 0 OR amt > 10000000 THEN
    RAISE EXCEPTION 'Invalid transfer target or amount';
  END IF;
  IF length(ref) < 3 OR length(ref) > 120 THEN
    RAISE EXCEPTION 'Reference code must be 3 to 120 characters';
  END IF;
  SELECT * INTO admin_w FROM public.wallets WHERE user_id IS NULL AND vault_type = 'admin_budget' FOR UPDATE;
  IF admin_w.id IS NULL THEN
    RAISE EXCEPTION 'Admin budget wallet not initialized';
  END IF;
  IF admin_w.balance < amt THEN
    RAISE EXCEPTION 'Insufficient admin budget balance';
  END IF;
  SELECT * INTO target_w FROM public.wallets WHERE user_id = p_target_user_id AND vault_type = 'user_pitaka' FOR UPDATE;
  IF target_w.id IS NULL THEN
    RAISE EXCEPTION 'Target user wallet not found';
  END IF;
  before_bal := admin_w.balance;
  after_admin_bal := ROUND(admin_w.balance - amt, 2);
  after_target_bal := ROUND(target_w.balance + amt, 2);
  UPDATE public.wallets SET balance = after_admin_bal, updated_at = now() WHERE id = admin_w.id;
  UPDATE public.wallets SET balance = after_target_bal, updated_at = now() WHERE id = target_w.id;
  INSERT INTO public.wallet_transfers (
    admin_id, target_user_id, amount, reference_code, notes,
    admin_balance_before, admin_balance_after, target_balance_after
  )
  VALUES (
    u, p_target_user_id, amt, ref, trim(coalesce(p_notes, '')),
    before_bal, after_admin_bal, after_target_bal
  )
  RETURNING id INTO transfer_id;
  INSERT INTO public.wallet_transactions (wallet_id, vault_category, type, amount, channel, reference_number, notes, status)
  VALUES (
    target_w.id,
    'user_pitaka',
    'admin_transfer',
    amt,
    'Admin Budget',
    ref,
    coalesce(nullif(trim(p_notes), ''), 'Super admin wallet transfer'),
    'completed'
  );
  RETURN transfer_id;
END;
$function$;