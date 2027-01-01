-- Multi-counselor isolation, self-service counselor accounts, 15-Scout ownership,
-- and initials-only Scout records.
-- Apply this file to the live database only after Kelsey approves. Do not run it from CI.

-- Counselor profiles: troop number/name, council, and email for recovery lookup.
-- No Scout names are stored here.
CREATE TABLE public.counselors (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  troop_number text NOT NULL CHECK (char_length(troop_number) BETWEEN 1 AND 20),
  troop_name text NOT NULL CHECK (char_length(troop_name) BETWEEN 1 AND 80),
  council text NOT NULL CHECK (char_length(council) BETWEEN 1 AND 80),
  roster_slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.counselors TO authenticated;
GRANT ALL ON public.counselors TO service_role;
ALTER TABLE public.counselors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "counselor reads own profile" ON public.counselors FOR SELECT TO authenticated
  USING (id = auth.uid());

-- One-time recovery codes, stored only as SHA-256 hashes.
CREATE TABLE public.counselor_recovery_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  counselor_id uuid NOT NULL REFERENCES public.counselors(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.counselor_recovery_codes TO service_role;
ALTER TABLE public.counselor_recovery_codes ENABLE ROW LEVEL SECURITY;
CREATE INDEX counselor_recovery_codes_counselor_idx
  ON public.counselor_recovery_codes (counselor_id);

-- Backfill existing counselor accounts. This site currently has Troop 99 as the
-- only troop; council was never collected, so it is stored as "Not recorded"
-- until the counselor updates it. Email is copied from auth.users.
INSERT INTO public.counselors (id, email, troop_number, troop_name, council, roster_slug)
SELECT ur.user_id, lower(u.email), '99', 'Troop 99', 'Not recorded', encode(gen_random_bytes(12), 'hex')
FROM public.user_roles ur
JOIN auth.users u ON u.id = ur.user_id
WHERE ur.role = 'counselor'
  AND u.email IS NOT NULL
ON CONFLICT (id) DO NOTHING;

-- Existing Scouts still have long access-code passwords. After this migration,
-- counselors must Reset PIN for each Scout before those Scouts can sign in.

-- Own each Scout by the counselor who created the account.
ALTER TABLE public.scouts
  ADD COLUMN counselor_id uuid REFERENCES public.counselors(id);

CREATE INDEX scouts_counselor_id_idx ON public.scouts (counselor_id);

-- Backfill: if exactly one counselor exists, assign every current Scout to that
-- counselor (Kelsey's existing account and roster). If zero counselors exist,
-- leave counselor_id NULL. If more than one counselor already exists, also leave
-- counselor_id NULL so a human can assign owners; those rows will not appear on
-- any counselor roster until assigned.
DO $$
DECLARE
  counselor_count integer;
  only_counselor uuid;
BEGIN
  SELECT COUNT(*) INTO counselor_count
  FROM public.user_roles
  WHERE role = 'counselor';

  IF counselor_count = 1 THEN
    SELECT user_id INTO only_counselor
    FROM public.user_roles
    WHERE role = 'counselor'
    LIMIT 1;

    UPDATE public.scouts
    SET counselor_id = only_counselor
    WHERE counselor_id IS NULL;
  END IF;
END $$;

-- Initials only: first + last required, middle optional. Convert stored first
-- names to a single letter, then drop first_name so no full names remain.
ALTER TABLE public.scouts ADD COLUMN first_initial text;
ALTER TABLE public.scouts ADD COLUMN middle_initial text;

UPDATE public.scouts
SET first_initial = upper(substr(trim(first_name), 1, 1));

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.scouts
    WHERE first_initial IS NULL OR first_initial !~ '^[A-Z]$'
  ) THEN
    RAISE EXCEPTION 'Cannot convert first_name to first_initial; unexpected values remain';
  END IF;
END $$;

ALTER TABLE public.scouts ALTER COLUMN first_initial SET NOT NULL;
ALTER TABLE public.scouts
  ADD CONSTRAINT scouts_first_initial_check CHECK (first_initial ~ '^[A-Z]$');
ALTER TABLE public.scouts
  ADD CONSTRAINT scouts_middle_initial_check CHECK (middle_initial IS NULL OR middle_initial ~ '^[A-Z]$');
ALTER TABLE public.scouts DROP COLUMN first_name;

-- Per-IP rate limiting. Existing rows keep a NULL ip.
ALTER TABLE public.login_attempts ADD COLUMN ip text;
CREATE INDEX login_attempts_ip_time ON public.login_attempts (ip, created_at);

-- Helper: counselor owns this Scout. SECURITY DEFINER so child-table policies
-- can check ownership without depending on nested RLS evaluation.
CREATE OR REPLACE FUNCTION public.counselor_owns_scout(_scout_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.scouts
    WHERE id = _scout_id AND counselor_id = auth.uid()
  )
$$;
GRANT EXECUTE ON FUNCTION public.counselor_owns_scout(uuid) TO authenticated;

-- Tighten RLS. Scouts still see only their own rows. Counselors see only Scouts
-- they own. Existing scout-self access is preserved.
DROP POLICY IF EXISTS "read own roles" ON public.user_roles;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "scout reads self, counselor reads all" ON public.scouts;
CREATE POLICY "scout reads self, counselor reads own" ON public.scouts FOR SELECT TO authenticated
  USING (id = auth.uid() OR counselor_id = auth.uid());

DROP POLICY IF EXISTS "scout own responses read" ON public.responses;
CREATE POLICY "scout own responses read" ON public.responses FOR SELECT TO authenticated
  USING (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id));

DROP POLICY IF EXISTS "scout update own / counselor update" ON public.responses;
CREATE POLICY "scout update own / counselor update" ON public.responses FOR UPDATE TO authenticated
  USING (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id))
  WITH CHECK (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id));

DROP POLICY IF EXISTS "drafts read" ON public.code_drafts;
CREATE POLICY "drafts read" ON public.code_drafts FOR SELECT TO authenticated
  USING (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id));

DROP POLICY IF EXISTS "progress read" ON public.lesson_progress;
CREATE POLICY "progress read" ON public.lesson_progress FOR SELECT TO authenticated
  USING (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id));

DROP POLICY IF EXISTS "signoffs read" ON public.signoffs;
CREATE POLICY "signoffs read" ON public.signoffs FOR SELECT TO authenticated
  USING (scout_id = auth.uid() OR public.counselor_owns_scout(scout_id));

DROP POLICY IF EXISTS "signoffs counselor write" ON public.signoffs;
CREATE POLICY "signoffs counselor write" ON public.signoffs FOR ALL TO authenticated
  USING (public.counselor_owns_scout(scout_id))
  WITH CHECK (public.counselor_owns_scout(scout_id) AND signed_by = auth.uid());

DROP POLICY IF EXISTS "sessions counselor" ON public.sessions;
CREATE POLICY "sessions counselor" ON public.sessions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'counselor') AND created_by = auth.uid())
  WITH CHECK (public.has_role(auth.uid(), 'counselor') AND created_by = auth.uid());
