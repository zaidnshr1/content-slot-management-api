CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'INFLUENCER' CHECK (role IN ('INFLUENCER', 'ADMIN')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  company_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE rate_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  package_name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('INSTAGRAM', 'TIKTOK', 'YOUTUBE', 'TWITTER', 'OTHER')),
  price NUMERIC(14,2) NOT NULL CHECK (price >= 0),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE content_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  client_id UUID NOT NULL REFERENCES clients(id),
  rate_card_id UUID REFERENCES rate_cards(id),
  title TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('INSTAGRAM', 'TIKTOK', 'YOUTUBE', 'TWITTER', 'OTHER')),
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  pipeline_status TEXT NOT NULL DEFAULT 'BRIEF_RECEIVED' CHECK (
    pipeline_status IN ('BRIEF_RECEIVED', 'SCRIPT_CREATED', 'IN_REVISION', 'READY_TO_POST', 'COMPLETED')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  client_id UUID NOT NULL REFERENCES clients(id),
  content_slot_id UUID NOT NULL REFERENCES content_slots(id),
  rate_card_id UUID NOT NULL REFERENCES rate_cards(id),
  invoice_number TEXT NOT NULL UNIQUE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
  status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('UNPAID', 'PAID', 'CANCELLED')),
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_clients_user_id ON clients (user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_rate_cards_user_id ON rate_cards (user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_content_slots_user_id ON content_slots (user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_content_slots_status ON content_slots (pipeline_status) WHERE deleted_at IS NULL;
CREATE INDEX idx_content_slots_scheduled_date ON content_slots (scheduled_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_content_slots_overlap_check ON content_slots (platform, scheduled_date, scheduled_time) WHERE deleted_at IS NULL;
CREATE INDEX idx_invoices_user_id ON invoices (user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_invoices_status ON invoices (status) WHERE deleted_at IS NULL;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_self_access ON users
  FOR ALL USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY clients_owner_access ON clients
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY rate_cards_owner_access ON rate_cards
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY content_slots_owner_access ON content_slots
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY invoices_owner_access ON invoices
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
