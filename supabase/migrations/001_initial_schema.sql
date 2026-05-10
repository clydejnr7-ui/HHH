-- ============================================================
-- PropFirmPassing – Initial Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- prop_firms (editable by admin)
CREATE TABLE IF NOT EXISTS prop_firms (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

-- submissions (user's account submission)
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  firm_id INT REFERENCES prop_firms(id),
  account_number TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- phases (each submission can have many phases)
CREATE TABLE IF NOT EXISTS phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE NOT NULL,
  phase_number INT NOT NULL DEFAULT 1,
  status TEXT DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment', 'active', 'passed', 'failed', 'expired')),
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  payment_id TEXT,
  amount DECIMAL(10,2),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Trigger: auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Seed: default prop firms
-- ============================================================
INSERT INTO prop_firms (name) VALUES
  ('FTMO'),
  ('MyFundedFX'),
  ('TopStep'),
  ('The Funded Trader'),
  ('FundedNext'),
  ('Apex Trader Funding'),
  ('True Forex Funds'),
  ('E8 Markets'),
  ('Lux Trading Firm'),
  ('Maven Trading')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE prop_firms ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE phases ENABLE ROW LEVEL SECURITY;

-- profiles: users can read/update their own; admins can read all
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- prop_firms: anyone authenticated can read; only admins can write
CREATE POLICY "Anyone can view prop firms" ON prop_firms
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Service role manages prop firms" ON prop_firms
  FOR ALL USING (auth.role() = 'service_role');

-- submissions: users can read/create their own
CREATE POLICY "Users can view own submissions" ON submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own submissions" ON submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role manages submissions" ON submissions
  FOR ALL USING (auth.role() = 'service_role');

-- phases: users can view phases for their submissions
CREATE POLICY "Users can view own phases" ON phases
  FOR SELECT USING (
    submission_id IN (
      SELECT id FROM submissions WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Service role manages phases" ON phases
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================================
-- To make a user an admin, run:
-- UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
-- ============================================================
