"use client";

import Link from "next/link";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";

export default function CheckoutFailurePage() {
  return (
    <div className="bg-[#121212] min-h-screen pt-32 pb-20 px-6 font-source-sans">
      <div className="bg-[#1A1A1A] border border-red-500/20 p-12 text-center rounded-sm max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-5 pointer-events-none mix-blend-overlay" style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, red 0%, transparent 50%)',
          backgroundSize: '100% 100%'
        }}></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 bg-[#121212] border border-red-500/30 rounded-full flex items-center justify-center mb-8 relative">
            <div className="absolute inset-0 bg-red-500 opacity-10 rounded-full animate-ping"></div>
            <XCircle className="w-12 h-12 text-red-500 relative z-10" />
          </div>

          <h1 className="text-3xl font-playfair font-bold text-white mb-4">Payment Failed</h1>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Unfortunately, your transaction could not be completed. Your account has not been charged. Please try again or use a different payment method.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              href="/checkout"
              className="px-8 py-4 flex items-center justify-center gap-3 bg-[var(--color-gold)] text-[#121212] font-inter text-xs font-bold uppercase tracking-widest transition-colors hover:bg-white rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.15)] w-full sm:w-auto"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </Link>
            <Link
              href="/checkout"
              className="px-8 py-4 flex items-center justify-center gap-3 bg-transparent border border-white/20 text-white font-inter text-xs font-bold uppercase tracking-widest hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors rounded-sm w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4" /> Edit Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
