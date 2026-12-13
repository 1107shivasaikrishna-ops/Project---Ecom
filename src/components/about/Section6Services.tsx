"use client";

import { motion } from "framer-motion";
import { Monitor, Laptop, Wrench, Network, Camera, ShieldCheck, Server, Settings } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const services = [
  {
    icon: Monitor,
    title: "Computer Sales",
    description: "Premium enterprise pcs and custom-built workstations tailored to high-performance computing requirements.",
  },
  {
    icon: Laptop,
    title: "Laptop Sales",
    description: "Authorized partnerships with HP, Dell, and Lenovo to provide robust laptops for mobility and productivity.",
  },
  {
    icon: Wrench,
    title: "Repairs & Maintenance",
    description: "Precision diagnostics and board-level repairs conducted by our certified team of hardware technicians.",
  },
  {
    icon: Network,
    title: "Networking Solutions",
    description: "End-to-end design and deployment of secure, high-speed corporate networking infrastructures.",
  },
  {
    icon: Camera,
    title: "CCTV Installation",
    description: "Advanced surveillance systems and biometric access controls to guarantee total physical security.",
  },
  {
    icon: ShieldCheck,
    title: "Data Security",
    description: "Enterprise data encryption, cybersecurity protocols, and security audits ensuring total protection of critical digital assets.",
  },
  {
    icon: Server,
    title: "Enterprise IT Solutions",
    description: "Comprehensive server deployment, cloud integration, and unified communications for large organizations.",
  },
  {
    icon: Settings,
    title: "AMC Services",
    description: "Proactive Annual Maintenance Contracts that guarantee operational uptime and priority enterprise support.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Section6Services() {
  return (
    <section className="py-24 lg:py-32 bg-[#0B0B0C]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        <div className="text-center mb-20">
          <span className="font-inter text-[10px] font-bold text-[var(--color-gold)] uppercase tracking-widest mb-3 block">
            WHAT WE DO
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-6">
            Comprehensive IT Solutions
          </h2>
          <div className="w-16 h-1 bg-[var(--color-gold)] mx-auto" />
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="group relative bg-[#111214] border border-[#23262D] rounded-sm p-8 transition-all duration-300 hover:bg-[#16181D] hover:border-[var(--color-gold)] flex flex-col justify-between"
              >
                <div>
                  <Icon className="w-8 h-8 text-[var(--color-gold)] mb-6 opacity-80 group-hover:opacity-100 transition-opacity" />
                  <h3 className="font-playfair text-xl font-bold text-white mb-3">
                    {service.title}
                  </h3>
                  <p className="font-source-sans text-sm text-[#A1A1AA] leading-relaxed mb-6">
                    {service.description}
                  </p>
                </div>
                
                <Link 
                  href="/services" 
                  className="inline-flex items-center gap-2 font-inter text-xs font-bold uppercase tracking-widest text-white group-hover:text-[var(--color-gold)] transition-colors"
                >
                  Learn More <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
