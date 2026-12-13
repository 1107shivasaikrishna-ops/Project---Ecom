"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Globe, Laptop, Smartphone } from "lucide-react";

const COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];

interface ChartSlice {
  name: string;
  value: number;
}

export default function AudienceAnalytics() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  
  const [devices, setDevices] = useState<ChartSlice[]>([]);
  const [browsers, setBrowsers] = useState<ChartSlice[]>([]);
  const [os, setOs] = useState<ChartSlice[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const { data: visitors } = await supabase
          .from("analytics_visitors")
          .select("device_type, browser, os");

        if (visitors) {
          const devMap: Record<string, number> = {};
          const brMap: Record<string, number> = {};
          const osMap: Record<string, number> = {};

          visitors.forEach(v => {
            if (v.device_type) devMap[v.device_type] = (devMap[v.device_type] || 0) + 1;
            if (v.browser) brMap[v.browser] = (brMap[v.browser] || 0) + 1;
            if (v.os) osMap[v.os] = (osMap[v.os] || 0) + 1;
          });

          setDevices(Object.keys(devMap).map(name => ({ name, value: devMap[name] })));
          setBrowsers(Object.keys(brMap).map(name => ({ name, value: brMap[name] })).sort((a,b)=>b.value-a.value));
          setOs(Object.keys(osMap).map(name => ({ name, value: osMap[name] })).sort((a,b)=>b.value-a.value));
        }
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Device Types</h2>
        <div className="h-[250px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={devices} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {devices.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#111214', border: '1px solid #1F2023', borderRadius: '8px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-4 text-sm text-gray-500">
          {devices.map((d, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
              {d.name} ({d.value})
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Browsers</h2>
        <div className="h-[250px] w-full">
          <ResponsiveContainer>
            <BarChart data={browsers} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.1} />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#A1A1AA' }} />
              <Tooltip cursor={{ fill: '#374151', opacity: 0.1 }} contentStyle={{ backgroundColor: '#111214', border: '1px solid #1F2023', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Operating Systems</h2>
        <div className="h-[250px] w-full">
          <ResponsiveContainer>
            <BarChart data={os} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.1} />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#A1A1AA' }} />
              <Tooltip cursor={{ fill: '#374151', opacity: 0.1 }} contentStyle={{ backgroundColor: '#111214', border: '1px solid #1F2023', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}