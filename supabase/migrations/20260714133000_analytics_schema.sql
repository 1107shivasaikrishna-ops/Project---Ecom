-- Drop existing tables if they exist to prevent schema conflict
DROP TABLE IF EXISTS public.analytics_errors CASCADE;
DROP TABLE IF EXISTS public.analytics_performance CASCADE;
DROP TABLE IF EXISTS public.analytics_events CASCADE;
DROP TABLE IF EXISTS public.analytics_pageviews CASCADE;
DROP TABLE IF EXISTS public.analytics_sessions CASCADE;
DROP TABLE IF EXISTS public.analytics_visitors CASCADE;

-- Analytics Visitors Table (Tracks unique devices/browsers)
CREATE TABLE IF NOT EXISTS public.analytics_visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id TEXT UNIQUE NOT NULL, -- Client generated UUID stored in localStorage
    country TEXT,
    city TEXT,
    state TEXT,
    browser TEXT,
    os TEXT,
    device TEXT,
    screen_resolution TEXT,
    language TEXT,
    timezone TEXT,
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics Sessions Table
CREATE TABLE IF NOT EXISTS public.analytics_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT UNIQUE NOT NULL, -- Client generated UUID per session (expires after 30 mins inactivity)
    visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    duration_seconds INTEGER DEFAULT 0,
    referrer TEXT,
    traffic_source TEXT,
    campaign TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_term TEXT,
    utm_content TEXT,
    entry_page TEXT,
    exit_page TEXT,
    bounced BOOLEAN DEFAULT true,
    page_views INTEGER DEFAULT 0
);

-- Analytics Page Views Table
CREATE TABLE IF NOT EXISTS public.analytics_pageviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL REFERENCES public.analytics_sessions(session_id) ON DELETE CASCADE,
    visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
    pathname TEXT NOT NULL,
    search_params TEXT,
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    time_on_page_seconds INTEGER DEFAULT 0,
    scroll_depth_percent INTEGER DEFAULT 0
);

-- Analytics Events Table (Clicks, Purchases, Custom Events)
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL REFERENCES public.analytics_sessions(session_id) ON DELETE CASCADE,
    visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
    event_name TEXT NOT NULL,
    event_category TEXT,
    event_label TEXT,
    event_value NUMERIC,
    metadata JSONB DEFAULT '{}'::jsonb,
    pathname TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics Performance Table (Core Web Vitals)
CREATE TABLE IF NOT EXISTS public.analytics_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL REFERENCES public.analytics_sessions(session_id) ON DELETE CASCADE,
    visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
    pathname TEXT NOT NULL,
    metric_name TEXT NOT NULL, -- LCP, FID, CLS, TTFB, INP
    metric_value NUMERIC NOT NULL,
    metric_rating TEXT, -- 'good', 'needs-improvement', 'poor'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics Errors Table
CREATE TABLE IF NOT EXISTS public.analytics_errors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT REFERENCES public.analytics_sessions(session_id) ON DELETE SET NULL,
    visitor_id TEXT REFERENCES public.analytics_visitors(visitor_id) ON DELETE SET NULL,
    pathname TEXT NOT NULL,
    error_type TEXT NOT NULL, -- 'js_error', 'api_error', '404', '500'
    error_message TEXT NOT NULL,
    stack_trace TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast querying
CREATE INDEX IF NOT EXISTS idx_visitors_visitor_id ON public.analytics_visitors(visitor_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON public.analytics_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON public.analytics_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_pageviews_pathname ON public.analytics_pageviews(pathname);
CREATE INDEX IF NOT EXISTS idx_pageviews_created_at ON public.analytics_pageviews(created_at);
CREATE INDEX IF NOT EXISTS idx_events_name_created_at ON public.analytics_events(event_name, created_at);
CREATE INDEX IF NOT EXISTS idx_performance_metric ON public.analytics_performance(metric_name, created_at);
CREATE INDEX IF NOT EXISTS idx_errors_created_at ON public.analytics_errors(created_at);

-- Row Level Security (RLS)
ALTER TABLE public.analytics_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_pageviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_errors ENABLE ROW LEVEL SECURITY;

-- Deny all client operations. The ingestion API will use the Service Role Key to insert.
-- We can safely drop existing policies to recreate them cleanly.
DROP POLICY IF EXISTS "Deny all client operations on visitors" ON public.analytics_visitors;
CREATE POLICY "Deny all client operations on visitors" ON public.analytics_visitors FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny all client operations on sessions" ON public.analytics_sessions;
CREATE POLICY "Deny all client operations on sessions" ON public.analytics_sessions FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny all client operations on pageviews" ON public.analytics_pageviews;
CREATE POLICY "Deny all client operations on pageviews" ON public.analytics_pageviews FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny all client operations on events" ON public.analytics_events;
CREATE POLICY "Deny all client operations on events" ON public.analytics_events FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny all client operations on performance" ON public.analytics_performance;
CREATE POLICY "Deny all client operations on performance" ON public.analytics_performance FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny all client operations on errors" ON public.analytics_errors;
CREATE POLICY "Deny all client operations on errors" ON public.analytics_errors FOR ALL USING (false);
