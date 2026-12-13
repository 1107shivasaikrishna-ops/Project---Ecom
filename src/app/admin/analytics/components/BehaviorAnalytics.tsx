
"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";

interface TopPage {
  path: string;
  views: number;
}

interface ExitPage {
  path: string;
  exits: number;
}

export default function BehaviorAnalytics() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [exitPages, setExitPages] = useState<ExitPage[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const { data: pageviews } = await supabase
          .from("analytics_pageviews")
          .select("url, is_exit")
          .order("created_at", { ascending: false })
          .limit(5000);

        if (pageviews) {
          const map: Record<string, number> = {};
          const exitMap: Record<string, number> = {};

          pageviews.forEach(pv => {
            const path = new URL(pv.url, "http://localhost").pathname;
            map[path] = (map[path] || 0) + 1;
            if (pv.is_exit) {
              exitMap[path] = (exitMap[path] || 0) + 1;
            }
          });

          setTopPages(Object.keys(map).map(path => ({ path, views: map[path] })).sort((a,b)=>b.views-a.views).slice(0, 10));
          setExitPages(Object.keys(exitMap).map(path => ({ path, exits: exitMap[path] })).sort((a,b)=>b.exits-a.exits).slice(0, 10));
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Top Pages</h2>
        <div className="space-y-4">
          {topPages.map((page, i) => (
            <div key={i} className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-[#1F2023] last:border-0 last:pb-0">
              <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[250px]">{page.path}</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{page.views} views</span>
            </div>
          ))}
          {topPages.length === 0 && <p className="text-sm text-gray-500">No data.</p>}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h2 className="text-md font-bold text-gray-900 dark:text-white mb-4">Top Exit Pages</h2>
        <div className="space-y-4">
          {exitPages.map((page, i) => (
            <div key={i} className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-[#1F2023] last:border-0 last:pb-0">
              <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[250px]">{page.path}</span>
              <span className="text-sm font-semibold text-red-500 dark:text-red-400">{page.exits} exits</span>
            </div>
          ))}
          {exitPages.length === 0 && <p className="text-sm text-gray-500">No data.</p>}
        </div>
      </motion.div>
    </div>
  );
}