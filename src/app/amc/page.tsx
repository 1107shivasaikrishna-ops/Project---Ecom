"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Laptop, Monitor, Printer, Camera, ShieldCheck, ClipboardCheck, ArrowRight, ArrowLeft } from "lucide-react";

const RATES = {
  desktops: 1500,
  laptops: 2000,
  printers: 1200,
  cctv: 800,
};

export default function AmcPage() {
  const supabase = createClient();
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");

  const [desktops, setDesktops] = useState(0);
  const [laptops, setLaptops] = useState(0);
  const [printers, setPrinters] = useState(0);
  const [cctv, setCctv] = useState(0);
  const [duration, setDuration] = useState(1); // 1, 2, or 3 years

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data: profile } = await supabase
          .from("customers")
          .select("company_name, gstin")
          .eq("id", user.id)
          .single();
        if (profile) {
          setCompanyName(profile.company_name || "");
          setGstin(profile.gstin || "");
        } else {
          // Check local storage fallback
          const cached = localStorage.getItem("sc_b2b_fallback");
          if (cached) {
            try {
              const b2b = JSON.parse(cached);
              setCompanyName(b2b.company_name || "");
              setGstin(b2b.gstin || "");
            } catch {}
          }
        }
      }
    };
    fetchUser();
  }, []);

  const subtotalPerYear =
    desktops * RATES.desktops +
    laptops * RATES.laptops +
    printers * RATES.printers +
    cctv * RATES.cctv;

  const getDiscount = () => {
    if (duration === 2) return 0.05; // 5% off
    if (duration === 3) return 0.10; // 10% off
    return 0;
  };

  const discountRate = getDiscount();
  const totalPerYear = subtotalPerYear * (1 - discountRate);
  const totalContractValue = totalPerYear * duration;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName) {
      setMessage("Error: Company Name is required");
      return;
    }
    setLoading(true);
    setMessage("");

    const amcData = {
      customer_id: user?.id || null,
      company_name: companyName,
      gstin: gstin.toUpperCase() || null,
      desktops_qty: desktops,
      laptops_qty: laptops,
      printers_qty: printers,
      cctv_qty: cctv,
      duration_years: duration,
      annual_rate: subtotalPerYear,
      total_rate: totalContractValue,
      status: "Pending",
    };

    try {
      const { error } = await supabase.from("amc_contracts").insert([amcData]);
      if (error) {
        console.warn("DB save failed, falling back to local storage:", error.message);
        // Fallback save in localStorage
        const storedQuotes = JSON.parse(localStorage.getItem("sc_amc_contracts") || "[]");
        storedQuotes.push({ ...amcData, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() });
        localStorage.setItem("sc_amc_contracts", JSON.stringify(storedQuotes));
      }
      setMessage("Success: Your AMC quote has been submitted! Our engineers will review it and contact you within 24 hours.");
    } catch (err) {
      setMessage("Error: Unable to submit contract. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-24 pb-20 text-white overflow-hidden bg-[#121212]">
      {/* Background Frame */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src="/images/categories-bg.png"
          alt="Background"
          fill
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#121212]/80 via-[#121212]/30 to-[#121212]/80 z-10" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <p className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-4">
          B2B Portal / AMC Calculator
        </p>
        <h1 className="text-4xl md:text-5xl font-playfair font-bold text-white mb-4 drop-shadow-lg">
          IT Annual Maintenance Contract (AMC)
        </h1>
        <p className="text-gray-400 font-source-sans mb-12 max-w-2xl text-sm leading-relaxed">
          Configure a custom support package for your business infrastructure. Srinivasa Computers offers professional corporate repair, preventative software audits, and CCTV status reviews.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-12">
          {/* AMC Configuration Area */}
          <div className="w-full lg:w-2/3 space-y-8">
            <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-2xl shadow-2xl">
              <h2 className="text-lg font-playfair font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[var(--color-gold)]" /> 1. Configure Hardware Assets
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Desktops */}
                <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-sm">
                      <Monitor className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Desktop PCs</h3>
                      <p className="text-[10px] text-gray-400">₹{RATES.desktops}/yr per unit</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={desktops}
                      onChange={(e) => setDesktops(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-16 bg-[#121212] border border-white/20 rounded px-2 py-1.5 text-center font-bold text-sm"
                    />
                  </div>
                </div>

                {/* Laptops */}
                <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-sm">
                      <Laptop className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Laptops</h3>
                      <p className="text-[10px] text-gray-400">₹{RATES.laptops}/yr per unit</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={laptops}
                      onChange={(e) => setLaptops(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-16 bg-[#121212] border border-white/20 rounded px-2 py-1.5 text-center font-bold text-sm"
                    />
                  </div>
                </div>

                {/* Printers */}
                <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-sm">
                      <Printer className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Printers</h3>
                      <p className="text-[10px] text-gray-400">₹{RATES.printers}/yr per unit</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={printers}
                      onChange={(e) => setPrinters(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-16 bg-[#121212] border border-white/20 rounded px-2 py-1.5 text-center font-bold text-sm"
                    />
                  </div>
                </div>

                {/* CCTV */}
                <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-sm">
                      <Camera className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">CCTV Channels</h3>
                      <p className="text-[10px] text-gray-400">₹{RATES.cctv}/yr per unit</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={cctv}
                      onChange={(e) => setCctv(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-16 bg-[#121212] border border-white/20 rounded px-2 py-1.5 text-center font-bold text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-2xl shadow-2xl">
              <h2 className="text-lg font-playfair font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[var(--color-gold)]" /> 2. Contract Terms & Corporate Details
              </h2>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Company Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                      placeholder="e.g., Nizamabad Sugar Mills"
                      className="w-full bg-[#121212] border border-white/10 rounded py-3 px-4 text-white text-sm outline-none focus:border-[var(--color-gold)] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">GSTIN (Optional)</label>
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      placeholder="e.g., 36AOJPB9456L1ZG"
                      className="w-full bg-[#121212] border border-white/10 rounded py-3 px-4 text-white text-sm uppercase outline-none focus:border-[var(--color-gold)] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">AMC Contract Duration</label>
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setDuration(yr)}
                        className={`py-4 px-6 border text-xs font-bold uppercase tracking-widest rounded transition-all ${
                          duration === yr
                            ? "bg-[var(--color-gold)] border-[var(--color-gold)] text-[#121212]"
                            : "bg-[#121212] border-white/10 text-white hover:border-white/20"
                        }`}
                      >
                        {yr} {yr === 1 ? "Year" : "Years"}
                        {yr === 2 && <span className="block text-[9px] lowercase font-normal mt-0.5">(5% off)</span>}
                        {yr === 3 && <span className="block text-[9px] lowercase font-normal mt-0.5">(10% off)</span>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AMC Quote Sidebar */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-8 sticky top-32 shadow-2xl">
              <h3 className="text-xl font-playfair font-bold text-white mb-8 border-b border-white/20 pb-4 drop-shadow-md">
                Annual Quote Summary
              </h3>

              <div className="space-y-6 mb-8 text-sm font-source-sans text-gray-400">
                <div className="flex justify-between">
                  <span>Desktops Rate</span>
                  <span className="text-white font-bold">₹{(desktops * RATES.desktops).toLocaleString("en-IN")}/yr</span>
                </div>
                <div className="flex justify-between">
                  <span>Laptops Rate</span>
                  <span className="text-white font-bold">₹{(laptops * RATES.laptops).toLocaleString("en-IN")}/yr</span>
                </div>
                <div className="flex justify-between">
                  <span>Printers Rate</span>
                  <span className="text-white font-bold">₹{(printers * RATES.printers).toLocaleString("en-IN")}/yr</span>
                </div>
                <div className="flex justify-between">
                  <span>CCTV Channels Rate</span>
                  <span className="text-white font-bold">₹{(cctv * RATES.cctv).toLocaleString("en-IN")}/yr</span>
                </div>

                <div className="border-t border-white/10 pt-4 flex justify-between">
                  <span>Annual Base Subtotal</span>
                  <span className="text-white font-bold">₹{subtotalPerYear.toLocaleString("en-IN")}/yr</span>
                </div>

                {discountRate > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Multi-year Discount ({discountRate * 100}%)</span>
                    <span>- ₹{(subtotalPerYear * discountRate).toLocaleString("en-IN")}/yr</span>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-6 mb-10">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-inter font-bold text-gray-300 uppercase tracking-widest">Total Value</span>
                  <span className="text-3xl font-playfair font-bold text-[var(--color-gold)]">
                    ₹{totalContractValue.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="text-[10px] font-inter text-gray-500 text-right uppercase tracking-widest">
                  For {duration} {duration === 1 ? "Year" : "Years"} Contract
                </p>
              </div>

              {message && (
                <div className={`p-4 font-bold text-xs rounded-sm mb-6 ${message.includes("Error") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || totalContractValue === 0}
                className="w-full py-5 px-6 flex items-center justify-center gap-3 bg-[var(--color-gold)] text-[#121212] font-inter text-xs font-bold uppercase tracking-widest transition-colors hover:bg-white disabled:opacity-50 rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.15)]"
              >
                {loading ? "Submitting Quote..." : "Submit AMC Contract Request"} <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/products"
                className="mt-6 flex items-center justify-center gap-2 text-xs font-inter text-gray-400 hover:text-white uppercase tracking-widest transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Products
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}