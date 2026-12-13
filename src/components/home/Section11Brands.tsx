"use client";

import { useRef } from "react";
import { motion } from "framer-motion";

const brands = [
  "HP",
  "DELL",
  "LENOVO",
  "ASUS",
  "ACER",
  "INTEL",
  "AMD",
  "NVIDIA",
  "CISCO",
  "MICROSOFT",
];

export default function Section11Brands() {
  // Quadruple so the loop is seamless at any screen size
  const ticker = [...brands, ...brands, ...brands, ...brands];

  return (
    <section className="py-16 bg-[#0A0A0A] border-y border-white/5 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-10 text-center">
        <h3 className="font-source-sans text-gray-500 text-sm uppercase tracking-widest font-bold">
          Trusted Global Partners
        </h3>
      </div>

      <div className="relative w-full overflow-hidden">
        {/* Left / Right Fade Masks */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0A0A0A] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0A0A0A] to-transparent z-10 pointer-events-none" />

        {/* Scrolling Track */}
        <motion.div
          className="flex gap-16 md:gap-24 whitespace-nowrap w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            ease: "linear",
            duration: 30,
            repeat: Infinity,
          }}
        >
          {ticker.map((brand, index) => (
            <span
              key={index}
              className="flex-shrink-0 font-inter font-black text-2xl md:text-3xl text-gray-700 tracking-tighter select-none hover:text-[var(--color-gold)] hover:opacity-100 transition-all duration-300 cursor-default opacity-50"
            >
              {brand}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
