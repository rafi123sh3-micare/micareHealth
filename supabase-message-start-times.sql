-- Per-account, per-date override for the "Send Message" starting time.
-- Only rows for days where the user changed the start time are created;
-- unchanged days fall back to the default session start time.

CREATE TABLE IF NOT EXISTS public.message_start_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (account, date)
);

-- Match the rest of the app (RLS disabled in this project).
ALTER TABLE public.message_start_times DISABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_message_start_times_account_date
  ON public.message_start_times (account, date);