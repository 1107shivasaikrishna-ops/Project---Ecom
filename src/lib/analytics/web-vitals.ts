import { onCLS, onLCP, onTTFB, onINP } from "web-vitals";
import { tracker } from "./tracker";

export function reportWebVitals(url: string) {
  if (typeof window === "undefined") return;

  const handleMetric = (metric: any) => {
    tracker.trackPerformance(
      metric.name,
      Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
      url,
      metric.rating
    );
  };

  onCLS(handleMetric);
  onLCP(handleMetric);
  onTTFB(handleMetric);
  onINP(handleMetric);
}
