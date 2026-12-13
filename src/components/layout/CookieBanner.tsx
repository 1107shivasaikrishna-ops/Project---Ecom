"use client";

import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Check, X } from "lucide-react";

export function getConsentState(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("sc_analytics_consent") === "true";
}

export function setConsentState(granted: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem("sc_analytics_consent", granted ? "true" : "false");
  window.dispatchEvent(new Event("analytics_consent_changed"));
}

function subscribeToConsent(onChange: () => void) {
  window.addEventListener("analytics_consent_changed", onChange);
  return () => window.removeEventListener("analytics_consent_changed", onChange);
}

function getBannerSnapshot() {
  return localStorage.getItem("sc_analytics_consent") === null;
}

function getServerBannerSnapshot() {
  return false;
}

export default function CookieBanner() {
  const isVisible = useSyncExternalStore(subscribeToConsent, getBannerSnapshot, getServerBannerSnapshot);

  const handleAccept = () => {
    setConsentState(true);
  };

  const handleDecline = () => {
    setConsentState(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl shadow-2xl p-4 z-[9999]"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg shrink-0">
              <ShieldAlert className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">We Value Your Privacy</h3>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-1 leading-relaxed">
                We use anonymous tracking to improve your shopping experience. No persistent device fingerprinting is used.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={handleAccept}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Accept
            </button>
            <button
              onClick={handleDecline}
              className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-[#1F2023] dark:hover:bg-[#2A2B30] text-gray-900 dark:text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Decline
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}