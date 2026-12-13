"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Maximize2,
  X,
  Cpu,
  Server,
  Camera,
  ShieldCheck,
  Banknote,
  Gamepad2,
  ArrowUpRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface GalleryCard {
  id: number;
  src: string;
  alt: string;
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
}

const galleryCards: GalleryCard[] = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=1200",
    alt: "AI Workstation & GPU Rig",
    title: "AI Workstations & Multi-GPU Rigs",
    category: "High-Performance Computing",
    description: "Liquid-cooled computational rigs tailored for deep learning, CAD engineering, and 8K rendering.",
    icon: Cpu,
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200",
    alt: "Enterprise Server Architecture",
    title: "Enterprise Server & Cable Racks",
    category: "Networking",
    description: "High-speed structured Cat6 cabling, server rack assembly, and corporate firewall management.",
    icon: Server,
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=1200",
    alt: "CCTV Security Control Center",
    title: "24/7 CCTV & Security Command Center",
    category: "Physical Security",
    description: "IP camera installations, NVR storage arrays, and biometric access integration.",
    icon: Camera,
  },
  {
    id: 4,
    src: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1200",
    alt: "Hardware Micro-Soldering Repair Lab",
    title: "Precision Lab & Micro-Soldering",
    category: "Hardware Lab",
    description: "Component-level motherboard diagnostic and chip repair by certified technicians.",
    icon: ShieldCheck,
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200",
    alt: "Cash Counter & Note Automation",
    title: "Currency Counter & Fake Note Detection",
    category: "Fintech Hardware",
    description: "Heavy-duty cash note counting machines with UV, MG, and IR counterfeit sensors.",
    icon: Banknote,
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200",
    alt: "Custom Gaming PC & Battle Station",
    title: "Custom Gaming PCs & Battle Stations",
    category: "Gaming & Esports",
    description: "Extreme liquid-cooled gaming rigs powered by NVIDIA RTX 4090 GPUs, Intel i9, and high-refresh OLED displays.",
    icon: Gamepad2,
  },
];

export default function Section12Gallery() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeModal, setActiveModal] = useState<GalleryCard | null>(null);

  const categories = [
    "All",
    "High-Performance Computing",
    "Networking",
    "Physical Security",
    "Hardware Lab",
    "Fintech Hardware",
    "Gaming & Esports",
  ];

  const filteredCards = galleryCards.filter(
    (card) => selectedCategory === "All" || card.category === selectedCategory
  );

  return (
    <section className="py-24 lg:py-32 bg-[#0A0C10] relative overflow-hidden border-y border-white/5">
      {/* Background Accent Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[var(--color-gold)]/5 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Title & Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 text-[var(--color-gold)] text-xs uppercase tracking-widest font-semibold mb-4"
          >
            <Sparkles className="w-3.5 h-3.5" />
            INSIDE SRINIVASA COMPUTERS
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-playfair text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Life at the <span className="text-[var(--color-gold)] italic">Forefront of Tech</span>
          </motion.h2>

          <div className="w-16 h-1 bg-[var(--color-gold)] mx-auto mb-6 rounded-full" />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-source-sans text-gray-400 text-base md:text-lg leading-relaxed"
          >
            A showcase of our technical diagnostic lab, enterprise server setups, custom workstation builds, and retail showroom in Nizamabad.
          </motion.p>
        </div>

        {/* Filter Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-inter font-bold tracking-widest uppercase transition-all duration-300 ${
                selectedCategory === cat
                  ? "bg-[var(--color-gold)] text-black shadow-lg shadow-[var(--color-gold)]/25 scale-105"
                  : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Pristine 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => setActiveModal(card)}
                className="group relative bg-[#11161D] rounded-2xl overflow-hidden border border-white/10 hover:border-[var(--color-gold)]/60 transition-all duration-500 shadow-xl cursor-pointer flex flex-col h-[380px]"
              >
                {/* Image Container */}
                <div className="relative w-full h-full overflow-hidden">
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C10] via-[#0A0C10]/40 to-transparent" />

                  {/* Top Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/70 backdrop-blur-md border border-white/15 rounded-full text-[10px] font-bold text-[var(--color-gold)] uppercase tracking-widest">
                      <Icon className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                      {card.category}
                    </span>
                  </div>

                  {/* Top Right Expand Icon */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className="p-2.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white group-hover:text-[var(--color-gold)] group-hover:border-[var(--color-gold)] transition-all block">
                      <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                    </span>
                  </div>

                  {/* Card Content at Bottom */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                    <h3 className="font-playfair text-xl font-bold text-white mb-2 group-hover:text-[var(--color-gold)] transition-colors">
                      {card.title}
                    </h3>
                    <p className="font-source-sans text-xs text-gray-300 leading-relaxed line-clamp-2">
                      {card.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[#11161D] border border-[var(--color-gold)]/40 rounded-2xl overflow-hidden shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/70 text-white hover:text-[var(--color-gold)] transition-colors border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Image */}
              <div className="relative w-full h-[60vh] md:h-[70vh]">
                <Image
                  src={activeModal.src}
                  alt={activeModal.alt}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Modal Details */}
              <div className="p-6 bg-[#0E131A] border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="text-[var(--color-gold)] font-bold text-xs uppercase tracking-widest">
                    {activeModal.category}
                  </span>
                  <h3 className="font-playfair text-xl md:text-2xl text-white font-bold mt-1">
                    {activeModal.title}
                  </h3>
                </div>
                <p className="font-source-sans text-xs text-gray-300 max-w-md">
                  {activeModal.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}