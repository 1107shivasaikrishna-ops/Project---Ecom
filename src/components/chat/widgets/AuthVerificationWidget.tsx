"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Smartphone, ArrowRight, CheckCircle2 } from "lucide-react";

export interface AuthVerificationWidgetProps {
  actionName: string;
  userPhoneOrEmail?: string;
  onVerificationSuccess: (token: string) => void;
}

export const AuthVerificationWidget: React.FC<AuthVerificationWidgetProps> = ({
  actionName,
  userPhoneOrEmail = "+91 944******8",
  onVerificationSuccess,
}) => {
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleSendOTP = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setOtpSent(true);
    }, 800);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setVerified(true);
      onVerificationSuccess(`STEPUP_JWT_${Date.now()}`);
    }, 1000);
  };

  return (
    <div className="my-4 rounded-xl border border-sky-800/80 bg-slate-900 p-5 text-slate-100 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <ShieldCheck className="h-5 w-5 text-sky-400" />
        <div>
          <h4 className="text-sm font-bold text-slate-200">Security Verification Required</h4>
          <p className="text-[11px] text-slate-400">Action: {actionName.replace(/_/g, " ")}</p>
        </div>
      </div>

      {verified ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-950 p-3 text-xs text-emerald-400 border border-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Identity Verified. Unlocking secure data...
        </div>
      ) : !otpSent ? (
        <div className="mt-4 text-xs space-y-3">
          <p className="text-slate-300">
            To view private account information or execute account updates, please verify your mobile number via OTP sent to <strong>{userPhoneOrEmail}</strong>.
          </p>
          <button
            onClick={handleSendOTP}
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors disabled:opacity-50"
          >
            <Smartphone className="h-4 w-4" /> Send OTP Verification Code
          </button>
        </div>
      ) : (
        <form onSubmit={handleVerifyOTP} className="mt-4 text-xs space-y-3">
          <p className="text-slate-300">Enter the 6-digit OTP code sent to {userPhoneOrEmail}:</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="123456"
              className="w-32 rounded-md bg-slate-950 border border-slate-700 px-3 py-1.5 font-mono text-center text-sm text-sky-300 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={isSubmitting || otpCode.length < 4}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" /> Verify & Unlock <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
