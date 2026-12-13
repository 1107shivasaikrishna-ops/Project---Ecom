"use client";

import React from "react";
import { Package, Truck, CheckCircle2, Clock, MapPin, Download } from "lucide-react";

export interface OrderTrackerProps {
  orderId: string;
  status: "PLACED" | "PROCESSING" | "SHIPPED" | "OUT_FOR_DELIVERY" | "DELIVERED";
  courierName: string;
  trackingNumber: string;
  estimatedDelivery: string;
  totalAmount: number;
  items: Array<{ name: string; quantity: number; price: number }>;
  downloadInvoiceUrl?: string;
}

export const OrderTrackerWidget: React.FC<OrderTrackerProps> = ({
  orderId,
  status,
  courierName,
  trackingNumber,
  estimatedDelivery,
  totalAmount,
  items,
  downloadInvoiceUrl,
}) => {
  const steps = [
    { key: "PLACED", label: "Order Placed" },
    { key: "PROCESSING", label: "Packed" },
    { key: "SHIPPED", label: "In Transit" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { key: "DELIVERED", label: "Delivered" },
  ];

  const currentStepIdx = steps.findIndex((s) => s.key === status);

  return (
    <div className="my-4 rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-emerald-400" />
          <span className="font-bold text-slate-200">Order #{orderId.substring(0, 8)}</span>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
          {status.replace(/_/g, " ")}
        </span>
      </div>

      {/* Logistics Progress Bar */}
      <div className="mt-5 grid grid-cols-5 gap-1 text-center">
        {steps.map((step, idx) => {
          const isDone = idx <= (currentStepIdx >= 0 ? currentStepIdx : 1);
          return (
            <div key={step.key} className="flex flex-col items-center">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDone ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-500"
                }`}
              >
                {isDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
              </div>
              <span className={`mt-1 text-[10px] ${isDone ? "text-emerald-400 font-medium" : "text-slate-500"}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Courier metadata */}
      <div className="mt-5 rounded-lg bg-slate-950 p-3 text-xs space-y-1.5 border border-slate-800">
        <div className="flex justify-between">
          <span className="text-slate-400 flex items-center gap-1"><Truck className="h-3.5 w-3.5" /> Courier Partner:</span>
          <span className="font-semibold">{courierName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Tracking AWB:</span>
          <span className="font-mono text-sky-400">{trackingNumber || "DEL-98472019"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400 flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Expected Arrival:</span>
          <span className="font-semibold text-emerald-400">{estimatedDelivery || "Tomorrow by 5:00 PM"}</span>
        </div>
      </div>

      {/* Items list */}
      <div className="mt-4 space-y-1 text-xs border-t border-slate-800 pt-3">
        <span className="text-slate-400 font-medium">Order Items:</span>
        {items.map((item, i) => (
          <div key={i} className="flex justify-between text-slate-300">
            <span>{item.quantity}x {item.name}</span>
            <span>₹{item.price.toLocaleString("en-IN")}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center justify-between pt-2">
        <span className="text-sm font-bold text-emerald-400">Total: ₹{totalAmount.toLocaleString("en-IN")}</span>
        {downloadInvoiceUrl && (
          <a
            href={downloadInvoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-sky-300 border border-slate-700 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Download Invoice PDF
          </a>
        )}
      </div>
    </div>
  );
};
