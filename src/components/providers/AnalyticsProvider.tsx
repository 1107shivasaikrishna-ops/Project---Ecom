"use client";

import React, { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { tracker } from "@/lib/analytics/tracker";
import { reportWebVitals } from "@/lib/analytics/web-vitals";

export default function AnalyticsProvider() {
  useEffect(() => {
    tracker.init();
    
    // Global fetch interceptor to catch API errors
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
      try {
        const response = await originalFetch.apply(this, args);
        if (!response.ok && !args[0].toString().includes('/api/analytics')) {
          tracker.trackError("api_error", `HTTP ${response.status} on ${args[0]}`);
        }
        return response;
      } catch (err: unknown) {
        if (!args[0].toString().includes('/api/analytics')) {
          if (err instanceof Error) {
            tracker.trackError("api_failure", err.message, err.stack);
          } else {
            tracker.trackError("api_failure", String(err));
          }
        }
        throw err;
      }
    };
    
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <React.Suspense fallback={null}>
      <SuspensionTracker />
    </React.Suspense>
  );
}

function SuspensionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname) {
      const qs = searchParams?.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      tracker.trackPageview(url);
      reportWebVitals(url);
    }
  }, [pathname, searchParams]);

  return null;
}