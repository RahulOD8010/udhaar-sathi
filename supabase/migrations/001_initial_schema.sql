-- Udhaar Sathi — Milestone 2 Initial Schema & Row-Level Security
-- Run this in Supabase Dashboard -> SQL Editor

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Shops (one owner per shop in v1)
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  owner_name TEXT NOT NULL CHECK (char_length(trim(owner_name)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Customers (scoped to a shop)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  phone TEXT NOT NULL DEFAULT '',
  client_request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT customers_id_shop_unique UNIQUE (id, shop_id),
  CONSTRAINT customers_shop_client_req_unique UNIQUE (shop_id, client_request_id)
);

-- 3. Transactions (credits and payments stored as integer paise)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('credit', 'payment')),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  items TEXT NOT NULL DEFAULT '',
  payment_mode TEXT CHECK (payment_mode IS NULL OR payment_mode IN ('Cash', 'UPI', 'Other')),
  entry_date DATE NOT NULL,
  expected_payment_date DATE,
  note TEXT NOT NULL DEFAULT '',
  client_request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT transactions_customer_shop_fk
    FOREIGN KEY (customer_id, shop_id)
    REFERENCES public.customers(id, shop_id)
    ON DELETE CASCADE,
  CONSTRAINT transactions_shop_client_req_unique
    UNIQUE (shop_id, client_request_id)
);

CREATE INDEX IF NOT EXISTS idx_customers_shop_id
  ON public.customers (shop_id);

CREATE INDEX IF NOT EXISTS idx_transactions_shop_customer_date
  ON public.transactions (shop_id, customer_id, entry_date, created_at);

-- 4. Row-Level Security: each shopkeeper can access ONLY their own shop's records
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shops_select_own" ON public.shops;
CREATE POLICY "shops_select_own"
  ON public.shops FOR SELECT
  USING (owner_id = auth.uid());

DROP POLICY IF EXISTS "shops_insert_own" ON public.shops;
CREATE POLICY "shops_insert_own"
  ON public.shops FOR INSERT
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "shops_update_own" ON public.shops;
CREATE POLICY "shops_update_own"
  ON public.shops FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "shops_delete_own" ON public.shops;
CREATE POLICY "shops_delete_own"
  ON public.shops FOR DELETE
  USING (owner_id = auth.uid());

DROP POLICY IF EXISTS "customers_own_shop_all" ON public.customers;
CREATE POLICY "customers_own_shop_all"
  ON public.customers FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = customers.shop_id AND s.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = customers.shop_id AND s.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "transactions_own_shop_all" ON public.transactions;
CREATE POLICY "transactions_own_shop_all"
  ON public.transactions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = transactions.shop_id AND s.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = transactions.shop_id AND s.owner_id = auth.uid()
    )
  );
