-- Step 7 Migrations: Drip / Automated Follow-up Sequences

CREATE TABLE IF NOT EXISTS public.drip_sequences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  trigger_tag text,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_drip_sequences_user
  ON public.drip_sequences (user_id);

ALTER TABLE public.drip_sequences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own drip_sequences" ON public.drip_sequences;
CREATE POLICY "Users can manage own drip_sequences"
  ON public.drip_sequences
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.drip_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  sequence_id uuid NOT NULL REFERENCES public.drip_sequences(id) ON DELETE CASCADE,
  phone text NOT NULL,
  contact_name text,
  current_step integer NOT NULL DEFAULT 0,
  next_run_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (sequence_id, phone)
);

CREATE INDEX IF NOT EXISTS idx_drip_enrollments_due
  ON public.drip_enrollments (status, next_run_at);

ALTER TABLE public.drip_enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own drip_enrollments" ON public.drip_enrollments;
CREATE POLICY "Users can manage own drip_enrollments"
  ON public.drip_enrollments
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
