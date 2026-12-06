-- ============================================================================
-- ReBot by Maru Jeeva — Production SQL Database Schema (PostgreSQL / Supabase)
-- Supports 1,000+ users, wallet points, QR transfers, kiosk sessions,
-- recycling submissions, rewards, e-books, habits & notes.
-- ============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.rebot_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  user_type TEXT NOT NULL DEFAULT 'Normal' CHECK (user_type IN ('Admin', 'Normal', 'Advertisement', 'Bin Management')),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  qr_token TEXT UNIQUE NOT NULL,
  referral_code TEXT UNIQUE NOT NULL,
  points_balance INTEGER NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  total_bottles_recycled INTEGER NOT NULL DEFAULT 0,
  account_pin TEXT,
  personal_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rebot_users_email ON public.rebot_users(email);
CREATE INDEX IF NOT EXISTS idx_rebot_users_qr_token ON public.rebot_users(qr_token);

-- 2. RECYCLING MACHINES (KIOSKS)
CREATE TABLE IF NOT EXISTS public.recycling_machines (
  machine_id TEXT PRIMARY KEY,
  location_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'online' CHECK (status IN ('online', 'busy', 'offline')),
  fill_percent INTEGER NOT NULL DEFAULT 0 CHECK (fill_percent BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MACHINE LINK SESSIONS
CREATE TABLE IF NOT EXISTS public.machine_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  machine_id TEXT NOT NULL REFERENCES public.recycling_machines(machine_id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  extensions_used INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_machine_sessions_user ON public.machine_sessions(user_email, is_active);

-- 4. RECYCLING SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.recycling_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  machine_id TEXT NOT NULL REFERENCES public.recycling_machines(machine_id),
  bottle_count INTEGER NOT NULL CHECK (bottle_count > 0),
  points_awarded INTEGER NOT NULL CHECK (points_awarded >= 0),
  status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_user ON public.recycling_submissions(user_email, created_at DESC);

-- 5. POINTS LEDGER TRANSACTIONS (WALLET & QR TRANSFERS)
CREATE TABLE IF NOT EXISTS public.ledger_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  counterparty_email TEXT,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('recycle_credit', 'qr_send', 'qr_receive', 'reward_redeem', 'referral_bonus')),
  title TEXT NOT NULL,
  points_delta INTEGER NOT NULL,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ledger_user ON public.ledger_transactions(user_email, created_at DESC);

-- 6. REWARDS & REDEMPTIONS
CREATE TABLE IF NOT EXISTS public.reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  reward_id TEXT NOT NULL,
  reward_title TEXT NOT NULL,
  points_spent INTEGER NOT NULL CHECK (points_spent > 0),
  voucher_code TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. HABITS & E-BOOK PROGRESS
CREATE TABLE IF NOT EXISTS public.user_habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  title TEXT NOT NULL,
  completed_today BOOLEAN NOT NULL DEFAULT FALSE,
  streak_days INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_completed_books (
  user_email TEXT NOT NULL REFERENCES public.rebot_users(email) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_email, book_id)
);

-- 8. SEED DEFAULT KIOSKS
INSERT INTO public.recycling_machines (machine_id, location_name, status, fill_percent)
VALUES
  ('MARUJEEVA-MCH-01', 'Main Atrium Kiosk 01', 'online', 34),
  ('MARUJEEVA-MCH-02', 'Food Court Kiosk 02', 'online', 52)
ON CONFLICT (machine_id) DO NOTHING;

-- 9. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.rebot_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machine_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recycling_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_completed_books ENABLE ROW LEVEL SECURITY;


-- Enforce single-owner Admin restriction at the PostgreSQL layer
ALTER TABLE public.rebot_users
  DROP CONSTRAINT IF EXISTS chk_owner_only_admin;

ALTER TABLE public.rebot_users
  ADD CONSTRAINT chk_owner_only_admin
  CHECK (
    role = 'user'
    OR (role = 'admin' AND lower(email) IN ('sanketh@example.com', 'sankethgowda04@gmail.com'))
  );
