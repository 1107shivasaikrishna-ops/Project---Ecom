"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Globe, Monitor, Smartphone, Clock } from "lucide-react";

interface RealtimeEvent {
  id: string | number;
  event_name: string;
  event_props?: unknown;
  created_at: string;
}

export default function RealTimeAnalytics() {
  const supabase = createClient();
  const [activeUsers, setActiveUsers] = useState<number>(0);
  const [recentEvents, setRecentEvents] = useState<RealtimeEvent[]>([]);

  useEffect(() => {
    // Fetch initial state
    async function fetchInitial() {
      // Active users (pageviews in last 5 minutes)
      const fiveMinsAgo = new Date();
      fiveMinsAgo.setMinutes(fiveMinsAgo.getMinutes() - 5);
      
      const { data: active } = await supabase
        .from('analytics_pageviews')
        .select('session_id')
        .gte('created_at', fiveMinsAgo.toISOString());
        
      if (active) {
        const unique = new Set(active.map(a => a.session_id));
        setActiveUsers(unique.size);
      }

      // Recent events
      const { data: events } = await supabase
        .from('analytics_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
        
      if (events) setRecentEvents(events);
    }
    fetchInitial();

    // Subscribe to realtime
    const channel = supabase.channel('realtime-analytics')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'analytics_events' }, payload => {
        setRecentEvents(prev => [payload.new as RealtimeEvent, ...prev].slice(0, 10));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'analytics_pageviews' }, payload => {
        setActiveUsers(prev => prev + 1); // Simplistic active user increment
      })
      .subscribe();

    const interval = setInterval(fetchInitial, 60000); // refresh active users count accurately every minute

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            Right Now
          </h2>
          <p className="text-blue-100 text-sm mt-1">Active users on site (last 5 mins)</p>
        </div>
        <div className="text-6xl font-black tabular-nums tracking-tighter mt-4 md:mt-0">
          {activeUsers}
        </div>
      </div>

      <div className="bg-white dark:bg-[#111214] border border-gray-100 dark:border-[#1F2023] rounded-xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-500" />
          Live Event Stream
        </h3>
        <div className="space-y-3">
          <AnimatePresence>
            {recentEvents.length === 0 && <p className="text-sm text-gray-500">Waiting for live events...</p>}
            {recentEvents.map((event) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F2023] rounded-lg border border-gray-100 dark:border-gray-800"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{event.event_name}</p>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                      {JSON.stringify(event.event_props)}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(event.created_at).toLocaleTimeString()}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}