-- Migration: Enterprise BI Schema & Data Restructuring
-- Note: This establishes the relational structure for the Enterprise BI upgrade.

-- Ensure existing tables have the required columns
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS product_name text;
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS subtotal numeric(10,2);
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS total_spent numeric(10,2) DEFAULT 0;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS order_count integer DEFAULT 0;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS last_active_at timestamp with time zone DEFAULT timezone('utc'::text, now());

-- ==========================================
-- 1. ORDERS DOMAIN
-- ==========================================

-- A. order_items
-- Extracts the JSONB items out of the orders table for fast analytics
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id text NOT NULL, -- References the text ID used in the legacy orders table
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  price_at_purchase numeric(10,2) NOT NULL,
  subtotal numeric(10,2) NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- B. payments & transactions
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id text UNIQUE NOT NULL,
  amount numeric(10,2) NOT NULL,
  payment_method text NOT NULL,
  status text NOT NULL DEFAULT 'Pending',
  transaction_id text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. CUSTOMERS DOMAIN
-- ==========================================

CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY, -- References auth.users
  email text UNIQUE NOT NULL,
  full_name text,
  phone text,
  total_spent numeric(10,2) DEFAULT 0,
  order_count integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  last_active_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.customers(id) ON DELETE CASCADE,
  address_line_1 text NOT NULL,
  address_line_2 text,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  is_default boolean DEFAULT false
);

-- ==========================================
-- 3. INVENTORY DOMAIN
-- ==========================================

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  quantity_change integer NOT NULL, -- Positive for restock, Negative for sales
  reason text NOT NULL, -- 'SALE', 'RESTOCK', 'RETURN', 'DAMAGE'
  reference_id text, -- order_id or batch_id
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 4. SUPPORT DOMAIN
-- ==========================================

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  subject text NOT NULL,
  status text DEFAULT 'Open', -- 'Open', 'In Progress', 'Resolved', 'Closed'
  priority text DEFAULT 'Medium', -- 'Low', 'Medium', 'High', 'Urgent'
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 5. ANALYTICS VIEWS
-- ==========================================

-- A. revenue_summary
CREATE OR REPLACE VIEW public.revenue_summary AS
SELECT 
  DATE_TRUNC('day', created_at) as date,
  SUM(total_amount) as total_revenue,
  COUNT(id) as total_orders
FROM public.orders
WHERE status != 'Cancelled'
GROUP BY DATE_TRUNC('day', created_at);

-- B. product_summary
CREATE OR REPLACE VIEW public.product_summary AS
SELECT 
  p.id,
  p.name,
  p.category,
  COALESCE(SUM(oi.quantity), 0) as total_sold,
  COALESCE(SUM(oi.subtotal), 0) as total_revenue
FROM public.products p
LEFT JOIN public.order_items oi ON p.id::text = oi.product_id
GROUP BY p.id, p.name, p.category;

-- C. customer_summary
CREATE OR REPLACE VIEW public.customer_summary AS
SELECT 
  COUNT(id) as total_customers,
  SUM(total_spent) as total_lifetime_value,
  AVG(total_spent) as average_ltv
FROM public.customers;

-- D. inventory_summary
CREATE OR REPLACE VIEW public.inventory_summary AS
SELECT 
  id as product_id,
  name,
  stock,
  category,
  CASE WHEN stock = 0 THEN 'Out of Stock'
       WHEN stock <= 5 THEN 'Low Stock'
       ELSE 'In Stock' END as status
FROM public.products;

-- E. gaming_summary
CREATE OR REPLACE VIEW public.gaming_summary AS
SELECT 
  DATE_TRUNC('day', created_at) as date,
  COUNT(id) as total_builds,
  SUM(total_price) as total_build_value
FROM public.gaming_setup_builds
GROUP BY DATE_TRUNC('day', created_at);

-- Set permissions for views
GRANT SELECT ON public.revenue_summary TO authenticated, anon;
GRANT SELECT ON public.product_summary TO authenticated, anon;
GRANT SELECT ON public.customer_summary TO authenticated, anon;
GRANT SELECT ON public.inventory_summary TO authenticated, anon;
GRANT SELECT ON public.gaming_summary TO authenticated, anon;
