import { v4 as uuidv4 } from "uuid";
import type { z } from "zod";
import { getConsentState } from "@/components/layout/CookieBanner";
import type { IngestionPayloadSchema } from "./schema";

// Input type: what the browser sends BEFORE the server fills in defaults
type AnalyticsPayload = z.input<typeof IngestionPayloadSchema>;

type PageviewItem = NonNullable<AnalyticsPayload["pageviews"]>[number];
type EventItem = NonNullable<AnalyticsPayload["events"]>[number];
type PerformanceItem = NonNullable<AnalyticsPayload["performance"]>[number];
type ErrorItem = NonNullable<AnalyticsPayload["errors"]>[number];

const DB_NAME = "SC_Analytics_DB";
const STORE_NAME = "pending_events";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject("No window");
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function savePayload(payload: AnalyticsPayload) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).add({ payload, timestamp: Date.now() });
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = reject;
    });
  } catch (e) {
    console.error("IndexedDB save error", e);
  }
}

async function getSavedPayloads(): Promise<{ id: number; payload: AnalyticsPayload }[]> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = reject;
    });
  } catch (e) {
    return [];
  }
}

async function deleteSavedPayload(id: number) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
  } catch (e) {
    console.error("IndexedDB delete error", e);
  }
}

// Singleton Tracker Instance
export class AnalyticsTracker {
  private static instance: AnalyticsTracker;
  private visitorId: string | null = null;
  private sessionId: string | null = null;
  private endpoint = "/api/analytics/ingest";
  
  private pageviewQueue: PageviewItem[] = [];
  private eventQueue: EventItem[] = [];
  private performanceQueue: PerformanceItem[] = [];
  private errorQueue: ErrorItem[] = [];
  
  private flushTimeout: NodeJS.Timeout | null = null;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): AnalyticsTracker {
    if (!AnalyticsTracker.instance) {
      AnalyticsTracker.instance = new AnalyticsTracker();
    }
    return AnalyticsTracker.instance;
  }

  public init() {
    if (this.isInitialized || typeof window === "undefined") return;
    
    // Ensure we respect consent early
    if (!getConsentState()) {
      window.addEventListener("analytics_consent_changed", () => {
        if (getConsentState() && !this.isInitialized) this.initializeSession();
      });
      return;
    }
    
    this.initializeSession();
  }

  private initializeSession() {
    let vid = localStorage.getItem("sc_visitor_id");
    if (!vid) {
      vid = uuidv4();
      localStorage.setItem("sc_visitor_id", vid);
    }
    this.visitorId = vid;

    let sid = sessionStorage.getItem("sc_session_id");
    if (!sid) {
      sid = uuidv4();
      sessionStorage.setItem("sc_session_id", sid);
    }
    this.sessionId = sid;
    
    this.isInitialized = true;
    
    // Attempt to flush anything stuck in IndexedDB from previous offline sessions
    this.flushOfflineQueue();

    // Initial payload to register visitor/session
    this.flush(true);

    // Setup generic error tracking
    window.addEventListener("error", (e) => {
      this.trackError("js_error", e.message, e.error?.stack);
    });

    window.addEventListener("unhandledrejection", (e) => {
      this.trackError("unhandled_promise", e.reason?.message || "Unknown", e.reason?.stack);
    });

    window.addEventListener("beforeunload", () => {
      this.flush(true);
    });

    window.addEventListener("online", () => {
      this.flushOfflineQueue();
    });
  }

  private scheduleFlush() {
    if (this.flushTimeout) clearTimeout(this.flushTimeout);
    this.flushTimeout = setTimeout(() => this.flush(), 2000);
  }

  private async flush(immediate = false) {
    if (!this.visitorId || !this.sessionId || !getConsentState()) return;
    
    const hasData = this.pageviewQueue.length > 0 || 
                    this.eventQueue.length > 0 || 
                    this.performanceQueue.length > 0 || 
                    this.errorQueue.length > 0;
                    
    if (!hasData && !immediate) return;

    const payload: AnalyticsPayload = {
      visitor: immediate ? this.getVisitorData() : undefined,
      session: immediate ? this.getSessionData() : undefined,
      pageviews: this.pageviewQueue.length ? [...this.pageviewQueue] : undefined,
      events: this.eventQueue.length ? [...this.eventQueue] : undefined,
      performance: this.performanceQueue.length ? [...this.performanceQueue] : undefined,
      errors: this.errorQueue.length ? [...this.errorQueue] : undefined,
    };

    this.pageviewQueue = [];
    this.eventQueue = [];
    this.performanceQueue = [];
    this.errorQueue = [];

    await this.sendPayload(payload, immediate);
  }

  private async sendPayload(payload: AnalyticsPayload, immediate = false, retryCount = 0) {
    if (!navigator.onLine) {
      await savePayload(payload);
      return;
    }

    try {
      if (typeof navigator !== "undefined" && navigator.sendBeacon && immediate) {
        const success = navigator.sendBeacon(this.endpoint, JSON.stringify(payload));
        if (!success) throw new Error("sendBeacon returned false");
      } else {
        const response = await fetch(this.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: immediate
        });
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      }
    } catch (e) {
      console.error("Analytics flush failed, retrying or queueing...", e);
      if (retryCount < 3 && navigator.onLine) {
        setTimeout(() => this.sendPayload(payload, immediate, retryCount + 1), 1000 * Math.pow(2, retryCount));
      } else {
        await savePayload(payload);
      }
    }
  }

  private async flushOfflineQueue() {
    if (!navigator.onLine) return;
    const pending = await getSavedPayloads();
    for (const item of pending) {
      try {
        await this.sendPayload(item.payload, false, 0); // Reset retry count for offline items
        await deleteSavedPayload(item.id);
      } catch (e) {
        break; // Stop if network fails again
      }
    }
  }

  private getVisitorData() {
    return {
      visitor_id: this.visitorId!,
      country: Intl.DateTimeFormat().resolvedOptions().timeZone,
      browser: this.getBrowser(),
      os: this.getOS(),
      device_type: /Mobi|Android/i.test(navigator.userAgent) ? "Mobile" : "Desktop",
      screen_resolution: `${window.screen.width}x${window.screen.height}`,
    };
  }

  private getSessionData() {
    const params = new URLSearchParams(window.location.search);
    return {
      session_id: this.sessionId!,
      visitor_id: this.visitorId!,
      referrer: document.referrer || undefined,
      utm_source: params.get("utm_source") || undefined,
      utm_medium: params.get("utm_medium") || undefined,
      utm_campaign: params.get("utm_campaign") || undefined,
      utm_term: params.get("utm_term") || undefined,
      utm_content: params.get("utm_content") || undefined,
    };
  }

  private getBrowser() {
    const ua = navigator.userAgent;
    if (ua.includes("Chrome")) return "Chrome";
    if (ua.includes("Firefox")) return "Firefox";
    if (ua.includes("Safari")) return "Safari";
    if (ua.includes("Edge")) return "Edge";
    return "Other";
  }

  private getOS() {
    const ua = navigator.userAgent;
    if (ua.includes("Win")) return "Windows";
    if (ua.includes("Mac")) return "MacOS";
    if (ua.includes("Linux")) return "Linux";
    if (ua.includes("Android")) return "Android";
    if (ua.includes("iOS") || ua.includes("iPhone")) return "iOS";
    return "Other";
  }

  public trackPageview(url: string, searchParams?: string, title?: string) {
    if (!getConsentState()) return;
    this.pageviewQueue.push({ url, is_exit: false });
    this.scheduleFlush();
  }

  public trackEvent(eventName: string, eventProps?: EventItem["event_props"]) {
    if (!getConsentState()) return;
    this.eventQueue.push({ 
      event_name: eventName, 
      event_props: eventProps || {},
      event_version: "1.0",
      schema_version: "1.0",
      sdk_version: "1.0"
    });
    this.scheduleFlush();
  }

  public trackPerformance(metricName: string, metricValue: number, url: string, rating?: string) {
    if (!getConsentState()) return;
    this.performanceQueue.push({ metric_name: metricName, metric_value: metricValue, url, metric_rating: rating });
    this.scheduleFlush();
  }

  public trackError(errorType: string, errorMessage: string, stackTrace?: string) {
    if (!getConsentState()) return;
    this.errorQueue.push({ url: window.location.pathname, error_type: errorType, error_message: errorMessage, stack_trace: stackTrace });
    this.scheduleFlush();
  }

  // Retail specific helper functions
  public trackProductView(sku: string) {
    this.trackEvent("product_view", { sku });
  }

  public trackAddToCart(sku: string, price: number) {
    this.trackEvent("add_to_cart", { sku, price });
  }

  public trackEmiSelected(sku: string) {
    this.trackEvent("emi_option_selected", { sku });
  }

  public trackWhatsappOrderClick(sku: string) {
    this.trackEvent("whatsapp_order_click", { sku });
  }

  public trackCheckoutStart(cartTotal: number) {
    this.trackEvent("checkout_start", { total: cartTotal });
  }

  public trackPurchase(orderId: string, total: number) {
    this.trackEvent("purchase", { order_id: orderId, total });
  }
}

export const tracker = AnalyticsTracker.getInstance();