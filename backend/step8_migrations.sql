-- Step 8 Migrations: E-Commerce / Automation Triggers & Click-to-WhatsApp Ads (CTWA) Leads

CREATE TABLE IF NOT EXISTS public.integration_triggers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  platform text NOT NULL,
  trigger_key text NOT NULL UNIQUE,
  event_type text,
  message_text text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  hit_count integer NOT NULL DEFAULT 0,
  last_triggered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_integration_triggers_user
  ON public.integration_triggers (user_id);

ALTER TABLE public.integration_triggers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own integration_triggers" ON public.integration_triggers;
CREATE POLICY "Users can manage own integration_triggers"
  ON public.integration_triggers
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.ctwa_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  phone text NOT NULL,
  contact_name text,
  source_type text,
  source_id text,
  source_url text,
  headline text,
  body text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ctwa_leads_user
  ON public.ctwa_leads (user_id, created_at DESC);

ALTER TABLE public.ctwa_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own ctwa_leads" ON public.ctwa_leads;
CREATE POLICY "Users can manage own ctwa_leads"
  ON public.ctwa_leads
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
