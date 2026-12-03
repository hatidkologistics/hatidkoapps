ALTER TABLE public.profiles ADD COLUMN kyc_exempt boolean NOT NULL DEFAULT false;
ALTER TABLE public.wallets ADD COLUMN reward_balance numeric(14,2) NOT NULL DEFAULT 0 CHECK (reward_balance >= 0);

CREATE TABLE public.kyc_exempt_emails (
  email text PRIMARY KEY CHECK (email = lower(trim(email))),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.kyc_exempt_emails TO service_role;
ALTER TABLE public.kyc_exempt_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.kyc_exempt_emails(email) VALUES ('monskiealala@gmail.com');

CREATE OR REPLACE FUNCTION public.apply_kyc_exemption()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.kyc_exempt_emails e WHERE e.email = lower(trim(NEW.email))) THEN
    RETURN NEW;
  END IF;
  UPDATE public.profiles
     SET kyc_status = 'approved', kyc_exempt = true, status_reason = NULL
   WHERE id = NEW.id AND kyc_status NOT IN ('frozen', 'banned');
  IF FOUND THEN
    INSERT INTO public.user_roles(user_id, role)
    VALUES (NEW.id, 'customer'), (NEW.id, 'rider'), (NEW.id, 'seller')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_kyc_exemption() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER hatid_user_kyc_exempt
AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.apply_kyc_exemption();

-- Apply to accounts that already exist.
UPDATE public.profiles p
   SET kyc_status = 'approved', kyc_exempt = true, status_reason = NULL
  FROM auth.users u
 WHERE u.id = p.id AND u.email_confirmed_at IS NOT NULL
   AND lower(trim(u.email)) IN (SELECT email FROM public.kyc_exempt_emails)
   AND p.kyc_status NOT IN ('frozen', 'banned');
INSERT INTO public.user_roles(user_id, role)
SELECT p.id, r.role FROM public.profiles p CROSS JOIN (VALUES ('customer'), ('rider'), ('seller')) AS r(role)
 WHERE p.kyc_exempt
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.transfer_user_pitaka(p_recipient_wallet_code text, p_amount numeric, p_note text, p_request uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  u uuid := auth.uid();
  amt numeric := ROUND(p_amount, 2);
  code text := upper(trim(coalesce(p_recipient_wallet_code, '')));
  note text := left(coalesce(nullif(trim(p_note), ''), 'Wallet credit transfer'), 140);
  sender public.profiles;
  recipient public.profiles;
  sw public.wallets;
  rw public.wallets;
  tid uuid;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_request IS NULL OR amt IS NULL OR amt <= 0 OR amt > 100000 OR code !~ '^[A-Z0-9-]{4,32}$' THEN
    RAISE EXCEPTION 'Invalid transfer details';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  SELECT t.id INTO tid FROM public.wallet_transactions t WHERE t.reference_number = p_request::text || '-out';
  IF tid IS NOT NULL THEN RETURN tid; END IF;
  SELECT * INTO sender FROM public.profiles WHERE id = u;
  IF sender.id IS NULL OR sender.kyc_status IN ('frozen', 'banned') THEN
    RAISE EXCEPTION 'Your account is restricted';
  END IF;
  SELECT * INTO recipient FROM public.profiles WHERE wallet_code = code;
  IF recipient.id IS NULL OR recipient.kyc_status IN ('frozen', 'banned') THEN
    RAISE EXCEPTION 'Recipient wallet is unavailable';
  END IF;
  IF recipient.id = u THEN RAISE EXCEPTION 'You cannot transfer to your own wallet'; END IF;
  PERFORM 1 FROM public.wallets WHERE user_id IN (u, recipient.id) AND vault_type = 'user_pitaka' ORDER BY id FOR UPDATE;
  SELECT * INTO sw FROM public.wallets WHERE user_id = u AND vault_type = 'user_pitaka';
  SELECT * INTO rw FROM public.wallets WHERE user_id = recipient.id AND vault_type = 'user_pitaka';
  IF sw.id IS NULL OR rw.id IS NULL THEN RAISE EXCEPTION 'Recipient wallet is unavailable'; END IF;
  IF sw.balance < amt THEN
    RAISE EXCEPTION 'Insufficient balance. Current ₱%, required ₱%, shortfall ₱%', sw.balance, amt, amt - sw.balance;
  END IF;
  UPDATE public.wallets SET balance = balance - amt, updated_at = now() WHERE id = sw.id;
  UPDATE public.wallets SET balance = balance + amt, updated_at = now() WHERE id = rw.id;
  INSERT INTO public.wallet_transactions(wallet_id, type, amount, channel, reference_number, notes, status)
  VALUES (sw.id, 'transfer_out', -amt, 'Wallet', p_request::text || '-out', 'To ' || recipient.wallet_code || ': ' || note, 'completed')
  RETURNING id INTO tid;
  INSERT INTO public.wallet_transactions(wallet_id, type, amount, channel, reference_number, notes, status)
  VALUES (rw.id, 'transfer_in', amt, 'Wallet', p_request::text || '-in', 'From ' || sender.wallet_code || ': ' || note, 'completed');
  RETURN tid;
END $$;
REVOKE EXECUTE ON FUNCTION public.transfer_user_pitaka(text, numeric, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transfer_user_pitaka(text, numeric, text, uuid) TO authenticated, service_role;