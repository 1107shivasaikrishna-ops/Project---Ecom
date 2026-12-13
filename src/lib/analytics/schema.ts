import { z } from "zod";

export const VisitorSchema = z.object({
  visitor_id: z.string().uuid(),
  country: z.string().optional(),
  city: z.string().optional(),
  os: z.string().optional(),
  browser: z.string().optional(),
  device_type: z.string().optional(),
  screen_resolution: z.string().optional(),
});

export const SessionSchema = z.object({
  session_id: z.string().uuid(),
  visitor_id: z.string().uuid(),
  referrer: z.string().optional(),
  landing_page: z.string().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional(),
});

export const PageviewSchema = z.object({
  url: z.string(),
  scroll_depth: z.number().int().min(0).max(100).default(0),
  time_on_page: z.number().int().min(0).default(0),
  is_exit: z.boolean().default(false),
});

export const EventSchema = z.object({
  event_name: z.string(),
  event_props: z.record(z.string(), z.any()).default({}),
  event_version: z.string().default("1.0"),
  schema_version: z.string().default("1.0"),
  sdk_version: z.string().default("1.0"),
});

export const PerformanceSchema = z.object({
  url: z.string(),
  metric_name: z.string(),
  metric_value: z.number(),
  metric_rating: z.string().optional(),
});

export const ErrorSchema = z.object({
  url: z.string().optional(),
  error_type: z.string(),
  error_message: z.string(),
  stack_trace: z.string().optional(),
});

export const IngestionPayloadSchema = z.object({
  visitor: VisitorSchema.optional(),
  session: SessionSchema.optional(),
  pageviews: z.array(PageviewSchema).optional(),
  events: z.array(EventSchema).optional(),
  performance: z.array(PerformanceSchema).optional(),
  errors: z.array(ErrorSchema).optional(),
});

export type AnalyticsPayload = z.infer<typeof IngestionPayloadSchema>;
