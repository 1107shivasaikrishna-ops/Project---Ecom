"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import { Users, MousePointer2, Activity, Clock, ShoppingCart, CreditCard } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DashboardOverview {
  total_visitors?: number;
  total_sessions?: number;
  total_pageviews?: number;
  avg_session_duration_seconds?: number;
}

interface FunnelData {
  product_view?: number;
  add_to_cart?: number;
  checkout_start?: number;
  purchase?: number;
}

interface TopProduct {
  sku: string;
  views: number;
  purchases: number;
}

export default function OverviewAnalytics() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [funnel, setFunnel] = useState<FunnelData | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30); // Last 30 days

        const startStr = start.toISOString();
        const endStr = end.toISOString();

        const [ovRes, fnRes, tpRes] = await Promise.all([
          supabase.rpc('get_dashboard_overview', { start_date: startStr, end_date: endStr }),
          supabase.rpc('get_funnel_conversion', { start_date: startStr, end_date: endStr }),
          supabase.rpc('get_top_products', { start_date: startStr, end_date: endStr })
        ]);

        if (ovRes.data) setOverview(ovRes.data);
        if (fnRes.data) setFunnel(fnRes.data);
        if (tpRes.data) setTopProducts(tpRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const funnelData = [
    { name: "Views", value: funnel?.product_view || 0 },
    { name: "Added to Cart", value: funnel?.add_to_cart || 0 },
    { name: "Checkout Started", value: funnel?.checkout_start || 0 },
    { name: "Purchases", value: funnel?.purchase || 0 }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Visitors (30d)", value: overview?.total_visitors || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Total Sessions", value: overview?.total_sessions || 0, icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10" },
          { label: "Pageviews", value: overview?.total_pageviews || 0, icon: MousePointer2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Avg Session", value: `${Math.round(overview?.avg_session_duration_seconds || 0)}s`, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" }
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
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
          <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Retail Funnel (30d)</h2>
          <div className="h-[250px] w-full">
            <ResponsiveContainer>
              <BarChart data={funnelData} layout="vertical" margin={{ left: 40, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.1} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#A1A1AA' }} />
                <Tooltip cursor={{ fill: '#374151', opacity: 0.1 }} contentStyle={{ backgroundColor: '#111214', border: '1px solid #1F2023', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Top Products */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
          <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Top Products (30d)</h2>
          <div className="space-y-4">
            {topProducts.length === 0 && <p className="text-sm text-gray-500">No product events tracked yet.</p>}
            {topProducts.slice(0, 5).map((p, i) => (
              <div key={i} className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-[#1F2023] last:border-0 last:pb-0">
                <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[200px] font-medium">{p.sku}</span>
                <div className="flex gap-4 text-sm">
                  <span className="flex items-center gap-1 text-gray-500"><Users className="w-3 h-3"/> {p.views}</span>
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold"><ShoppingCart className="w-3 h-3"/> {p.purchases}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}