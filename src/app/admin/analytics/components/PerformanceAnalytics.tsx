"use client";

import React, { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import { motion } from "framer-motion";
import { Zap, AlertTriangle, AlertCircle, Clock, MousePointer2 } from "lucide-react";

interface PerfRow {
  metric_name: string;
  metric_value: number | string;
}

interface ErrorRow {
  id: string | number;
  created_at: string;
  error_type: string;
  error_message: string;
  url?: string | null;
}

export default function PerformanceAnalytics() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  
  const [perfData, setPerfData] = useState<PerfRow[]>([]);
  const [errorData, setErrorData] = useState<ErrorRow[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [perfRes, errRes] = await Promise.all([
          supabase.from("analytics_performance").select("*").order("created_at", { ascending: false }).limit(1000),
          supabase.from("analytics_errors").select("*").order("created_at", { ascending: false }).limit(200)
        ]);

        if (perfRes.data) setPerfData(perfRes.data);
        if (errRes.data) setErrorData(errRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const metrics = useMemo(() => {
    const lcp = perfData.filter(d => d.metric_name === 'LCP');
    const cls = perfData.filter(d => d.metric_name === 'CLS');
    const inp = perfData.filter(d => d.metric_name === 'INP' || d.metric_name === 'FID'); // Fallback to FID if INP is missing

    return {
      avgLCP: lcp.length ? lcp.reduce((acc, d) => acc + Number(d.metric_value), 0) / lcp.length : 0,
      avgCLS: cls.length ? cls.reduce((acc, d) => acc + Number(d.metric_value), 0) / cls.length : 0,
      avgINP: inp.length ? inp.reduce((acc, d) => acc + Number(d.metric_value), 0) / inp.length : 0,
      totalErrors: errorData.length
    };
  }, [perfData, errorData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg LCP", value: `${metrics.avgLCP.toFixed(0)}ms`, icon: Clock, color: "text-blue-500", bg: "bg-blue-500/10", note: "Should be < 2500ms" },
          { label: "Avg CLS", value: (metrics.avgCLS / 1000).toFixed(3), icon: Zap, color: "text-purple-500", bg: "bg-purple-500/10", note: "Should be < 0.1" },
          { label: "Avg INP", value: `${metrics.avgINP.toFixed(0)}ms`, icon: MousePointer2, color: "text-emerald-500", bg: "bg-emerald-500/10", note: "Should be < 200ms" },
          { label: "Total Errors", value: metrics.totalErrors, icon: AlertCircle, color: "text-red-500", bg: "bg-red-500/10", note: "Recent log" }
        ].map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] p-4 rounded-xl shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-semibold text-gray-500 dark:text-[#A1A1AA]">{kpi.label}</p>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.bg}`}>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{kpi.value}</h3>
            <p className="text-[10px] text-gray-400 mt-2">{kpi.note}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm overflow-hidden">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          Recent Errors
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-[#1F2023]">
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wider">Time</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wider">Type</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wider">Message</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wider">URL</th>
              </tr>
            </thead>
            <tbody>
              {errorData.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-sm text-gray-500">No errors logged.</td>
                </tr>
              )}
              {errorData.slice(0, 10).map((err) => (
                <tr key={err.id} className="border-b border-gray-50 dark:border-[#1F2023]/50 hover:bg-gray-50 dark:hover:bg-[#1F2023]/50 transition-colors">
                  <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {new Date(err.created_at).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-sm font-medium text-red-500 dark:text-red-400 whitespace-nowrap">
                    {err.error_type}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-900 dark:text-gray-300 max-w-xs truncate">
                    {err.error_message}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-500 truncate max-w-[200px]">
                    {err.url || "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}