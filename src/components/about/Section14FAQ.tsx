"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import ScrollReveal from "@/shared/components/ui/ScrollReveal";

const faqs = [
  {
    question: "What specific IT services do you provide for enterprises?",
    answer: "We provide end-to-end IT infrastructure solutions, including bulk high-performance hardware procurement (pcs/servers), secure networking design, biometric access control, comprehensive CCTV surveillance, and specialized enterprise data security.",
  },
  {
    question: "Do you offer warranties on the hardware you sell?",
    answer: "Absolutely. As authorized partners for HP, Dell, Lenovo, and ASUS, all our hardware comes with complete official manufacturer warranties. Furthermore, our in-house team assists directly with RMAs and warranty claims to minimize your downtime.",
  },
  {
    question: "How does your Annual Maintenance Contract (AMC) work?",
    answer: "Our AMC is a proactive service agreement. Instead of waiting for hardware to fail, we conduct regular system diagnostics, network health checks, and physical maintenance. If an issue does arise, AMC clients receive priority, rapid-response support.",
  },
  {
    question: "Do you sell 100% genuine products?",
    answer: "Yes, without exception. We source directly from authorized national distributors. Every single component, from enterprise servers down to individual cables, is guaranteed 100% genuine and traceable.",
  },
  {
    question: "How can customers contact your support team?",
    answer: "Enterprise clients can reach our dedicated support desk via our 24/7 hotline or email. We also assign dedicated account managers to our AMC corporate clients to ensure instantaneous communication during critical incidents.",
  },
];

export default function Section14FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24 lg:py-32 bg-[#111214] border-t border-[#23262D]">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        
        <ScrollReveal direction="up">
          <div className="text-center mb-16">
            <span className="font-inter text-[10px] font-bold text-[var(--color-gold)] uppercase tracking-widest mb-3 block">
              CLARITY & TRANSPARENCY
            </span>
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6">
              Frequently Asked Questions
            </h2>
          </div>
        </ScrollReveal>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <ScrollReveal key={index} direction="up" delay={index * 0.1}>
                <div 
                  className={`border border-[#23262D] rounded-sm overflow-hidden transition-colors duration-300 ${isOpen ? 'bg-[#16181D] border-[var(--color-gold)]/50' : 'bg-[#0B0B0C] hover:border-[#A1A1AA]/30'}`}
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                  >
                    <span className="font-playfair text-xl font-bold text-white pr-8">
                      {faq.question}
                    </span>
                    <ChevronDown 
                      className={`w-5 h-5 text-[var(--color-gold)] transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} 
                    />
                  </button>
                  
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                      >
                        <div className="px-6 pb-6 text-[#A1A1AA] font-source-sans leading-relaxed border-t border-[#23262D] pt-4 mt-2">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}
