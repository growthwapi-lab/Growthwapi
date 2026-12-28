-- Step 6 Migrations: CRM Custom Fields, Agent Chat Assignment & Internal Team Notes

-- 1. Add custom_fields JSONB column to public.contacts
ALTER TABLE public.contacts
ADD COLUMN IF NOT EXISTS custom_fields jsonb DEFAULT '{}'::jsonb;

-- 2. Create conversation_metadata table for Agent Chat Assignment
CREATE TABLE IF NOT EXISTS public.conversation_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  phone text NOT NULL,
  assigned_to text,
  assigned_name text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, phone)
);

CREATE INDEX IF NOT EXISTS idx_conversation_meta_user_phone
  ON public.conversation_metadata (user_id, phone);

ALTER TABLE public.conversation_metadata ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own conversation_metadata" ON public.conversation_metadata;
CREATE POLICY "Users can manage own conversation_metadata"
  ON public.conversation_metadata
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Create internal_notes table for Internal Team Notes (never sent to WhatsApp)
CREATE TABLE IF NOT EXISTS public.internal_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  phone text NOT NULL,
  author_name text,
  author_email text,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_internal_notes_user_phone
  ON public.internal_notes (user_id, phone);

ALTER TABLE public.internal_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own internal_notes" ON public.internal_notes;
CREATE POLICY "Users can manage own internal_notes"
  ON public.internal_notes
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
