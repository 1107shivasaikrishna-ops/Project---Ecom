"use client";

import React, { useState } from "react";
import { LayoutDashboard, Activity, Users, MousePointer2, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import OverviewAnalytics from "@/app/admin/analytics/components/OverviewAnalytics";
import RealTimeAnalytics from "@/app/admin/analytics/components/RealTimeAnalytics";
import AudienceAnalytics from "@/app/admin/analytics/components/AudienceAnalytics";
import BehaviorAnalytics from "@/app/admin/analytics/components/BehaviorAnalytics";
import PerformanceAnalytics from "@/app/admin/analytics/components/PerformanceAnalytics";

export default function AnalyticsContainer() {
  const [activeTab, setActiveTab] = useState<"overview" | "realtime" | "audience" | "behavior" | "perf">("overview");

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "realtime", label: "Real-Time", icon: Activity },
    { id: "audience", label: "Audience", icon: Users },
    { id: "behavior", label: "Behavior", icon: MousePointer2 },
    { id: "perf", label: "Performance", icon: Zap },
  ] as const;

  return (
    <div className="space-y-6 bg-[#F9FAFB] dark:bg-[#0B0B0C] min-h-screen pb-8">
      {/* Header and Tabs */}
      <div className="bg-white dark:bg-[#111214] border-b border-gray-200 dark:border-[#1F2023] p-4 rounded-b-xl shadow-sm flex flex-col xl:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-gray-900 dark:text-white flex items-center gap-2 tracking-tight">
            Enterprise Analytics
          </h1>
          <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">
            Real-time analytics across the entire platform
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-[#1F2023] p-1 rounded-lg overflow-x-auto w-full xl:w-auto scrollbar-hide">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-4 py-2 text-sm font-semibold rounded-md flex items-center gap-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-500 hover:text-gray-900 dark:text-[#A1A1AA] dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white dark:bg-[#2A2B30] rounded-md shadow-sm"
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <tab.icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10 hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "overview" && <OverviewAnalytics />}
            {activeTab === "realtime" && <RealTimeAnalytics />}
            {activeTab === "audience" && <AudienceAnalytics />}
            {activeTab === "behavior" && <BehaviorAnalytics />}
            {activeTab === "perf" && <PerformanceAnalytics />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
