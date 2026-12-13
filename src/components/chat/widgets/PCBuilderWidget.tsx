"use client";

import React from "react";
import { CheckCircle, AlertTriangle, Cpu, Zap, ShoppingCart } from "lucide-react";

export interface ComponentItem {
  name: string;
  price: number;
  specs?: string;
}

export interface PCBuildWidgetProps {
  cpu: ComponentItem;
  motherboard: ComponentItem;
  ram: ComponentItem;
  gpu?: ComponentItem;
  psu: ComponentItem;
  totalWattage: number;
  recommendedPSU: number;
  isCompatible: boolean;
  issues: string[];
  totalPrice: number;
}

export const PCBuilderWidget: React.FC<PCBuildWidgetProps> = ({
  cpu,
  motherboard,
  ram,
  gpu,
  psu,
  totalWattage,
  recommendedPSU,
  isCompatible,
  issues,
  totalPrice,
}) => {
  return (
    <div className="my-4 rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="flex items-center gap-2 text-lg font-bold text-sky-400">
          <Cpu className="h-5 w-5 text-sky-400" /> Custom Rig Configuration
        </h3>
        <span
          className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
            isCompatible ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-rose-950 text-rose-400 border border-rose-800"
          }`}
        >
          {isCompatible ? <CheckCircle className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
          {isCompatible ? "100% Compatible" : "Compatibility Conflict"}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-400">Processor:</span>
          <span className="font-medium">{cpu.name} (₹{cpu.price.toLocaleString("en-IN")})</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Motherboard:</span>
          <span className="font-medium">{motherboard.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Memory (RAM):</span>
          <span className="font-medium">{ram.name}</span>
        </div>
        {gpu && (
          <div className="flex justify-between">
            <span className="text-slate-400">Graphics Card:</span>
            <span className="font-medium">{gpu.name}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-slate-400">Power Supply:</span>
          <span className="font-medium">{psu.name}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-950 p-3 text-xs border border-slate-800">
        <div className="flex items-center gap-1.5 text-amber-400">
          <Zap className="h-4 w-4" />
          <span>Estimated Peak Power: <strong>{totalWattage}W</strong> (Rec. PSU: <strong>{recommendedPSU}W</strong>)</span>
        </div>
      </div>

      {!isCompatible && (
        <div className="mt-3 rounded-md bg-rose-950/60 p-3 text-xs text-rose-300 border border-rose-900">
          <p className="font-semibold">Issues Detected:</p>
          <ul className="mt-1 list-disc list-inside space-y-0.5">
            {issues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <span className="text-xs text-slate-400 block">Total Estimated Price</span>
          <span className="text-xl font-extrabold text-emerald-400">₹{totalPrice.toLocaleString("en-IN")}</span>
        </div>
        <button
          disabled={!isCompatible}
          onClick={() => alert("Added custom build to cart!")}
          className="flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors disabled:opacity-50"
        >
          <ShoppingCart className="h-4 w-4" /> Add Complete Rig to Cart
        </button>
      </div>
    </div>
  );
};
