-- Migration: Add B2B, AMC, RFQ, and Cart Sync Tables
-- --------------------------------------------------

-- 1. Extend customers table with B2B fields
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS is_corporate boolean DEFAULT false;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS gstin text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS company_name text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS b2b_discount_pct numeric DEFAULT 10.0;

-- 2. Create amc_contracts table
CREATE TABLE IF NOT EXISTS public.amc_contracts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  company_name text NOT NULL,
  gstin text,
  laptops_qty integer DEFAULT 0,
  desktops_qty integer DEFAULT 0,
  printers_qty integer DEFAULT 0,
  cctv_qty integer DEFAULT 0,
  duration_years integer DEFAULT 1,
  annual_rate numeric NOT NULL,
  total_rate numeric NOT NULL,
  status text DEFAULT 'Pending',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create quotes table (for RFQ)
CREATE TABLE IF NOT EXISTS public.quotes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  product_id text NOT NULL,
  quantity integer NOT NULL,
  company_name text NOT NULL,
  contact_phone text NOT NULL,
  contact_email text NOT NULL,
  special_requirements text,
  status text DEFAULT 'Pending',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create carts table (for abandoned cart tracking)
CREATE TABLE IF NOT EXISTS public.carts (
  customer_id uuid PRIMARY KEY REFERENCES public.customers(id) ON DELETE CASCADE,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.amc_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;

-- Policies for amc_contracts
CREATE POLICY "Users can view their own AMC requests" ON public.amc_contracts
  FOR SELECT USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM public.customers WHERE id = auth.uid() AND is_admin = true));

CREATE POLICY "Users can insert their own AMC requests" ON public.amc_contracts
  FOR INSERT WITH CHECK (customer_id = auth.uid() OR auth.uid() IS NULL);

CREATE POLICY "Admins can update AMC requests" ON public.amc_contracts
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.customers WHERE id = auth.uid() AND is_admin = true));

-- Policies for quotes
CREATE POLICY "Users can view their own quotes" ON public.quotes
  FOR SELECT USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM public.customers WHERE id = auth.uid() AND is_admin = true));

CREATE POLICY "Anyone can submit a quote request" ON public.quotes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update quotes" ON public.quotes
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.customers WHERE id = auth.uid() AND is_admin = true));

-- Policies for carts
CREATE POLICY "Users can manage their own cart sync" ON public.carts
  FOR ALL USING (customer_id = auth.uid());
