"use client";

import { motion } from "framer-motion";
import ScrollReveal from "@/shared/components/ui/ScrollReveal";

const partners = [
  "HP",
  "Dell",
  "Lenovo",
  "ASUS",
  "Acer",
  "Intel",
  "Microsoft",
  "AMD",
  "Cisco",
  "NVIDIA",
];

export default function Section10Partners() {
  // Quadruple so the loop is seamless at any screen size
  const ticker = [...partners, ...partners, ...partners, ...partners];

  return (
    <section className="py-24 bg-[#111214] border-t border-[#23262D] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        <ScrollReveal direction="up">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl font-bold text-white mb-4">
              Certified Infrastructure Partners
            </h2>
            <p className="font-source-sans text-[#A1A1AA] max-w-2xl mx-auto">
              We collaborate with global technology leaders to deliver uncompromising hardware quality and certified architectural integrations.
            </p>
          </div>
        </ScrollReveal>

      </div>

      {/* Infinite Scrolling Ticker — full bleed */}
      <div className="relative w-full overflow-hidden">
        {/* Left / Right Fade Masks */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#111214] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#111214] to-transparent z-10 pointer-events-none" />

        {/* Forward scrolling row */}
        <motion.div
          className="flex gap-16 md:gap-24 whitespace-nowrap w-max mb-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            ease: "linear",
            duration: 28,
            repeat: Infinity,
          }}
        >
          {ticker.map((partner, index) => (
            <span
              key={`fwd-${index}`}
              className="flex-shrink-0 font-inter font-black text-2xl md:text-3xl text-gray-500 tracking-tighter select-none hover:text-[var(--color-gold)] hover:opacity-100 opacity-50 transition-all duration-300 cursor-default"
            >
              {partner}
            </span>
          ))}
        </motion.div>

        {/* Reverse scrolling row for depth effect */}
        <motion.div
          className="flex gap-16 md:gap-24 whitespace-nowrap w-max"
          animate={{ x: ["-50%", "0%"] }}
          transition={{
            ease: "linear",
            duration: 32,
            repeat: Infinity,
          }}
        >
          {ticker.map((partner, index) => (
            <span
              key={`rev-${index}`}
              className="flex-shrink-0 font-inter font-black text-xl md:text-2xl text-gray-700 tracking-tighter select-none hover:text-white hover:opacity-100 opacity-30 transition-all duration-300 cursor-default"
            >
              {partner}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
