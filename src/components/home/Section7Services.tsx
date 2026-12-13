"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Wrench, ShieldCheck, Server, Database, Activity, Briefcase } from "lucide-react";

const services = [
  {
    id: "sales",
    title: "Premium Sales",
    description: "Expert consultation and procurement of high-end business laptops, gaming rigs, and industrial workstations.",
    icon: Briefcase,
    link: "/services#sales"
  },
  {
    id: "repairs",
    title: "Precision Repairs",
    description: "Certified technicians providing meticulous repair services for all major brands and hardware architectures.",
    icon: Wrench,
    link: "/services#repairs"
  },
  {
    id: "networking",
    title: "Enterprise Networking",
    description: "Design and deployment of robust, scalable, and secure networking infrastructures for modern businesses.",
    icon: Server,
    link: "/services#networking"
  },
  {
    id: "amc",
    title: "AMC Contracts",
    description: "Comprehensive Annual Maintenance Contracts ensuring zero downtime and continuous technological reliability.",
    icon: ShieldCheck,
    link: "/services#amc"
  },
  {
    id: "data-security",
    title: "Data Security",
    description: "Enterprise cybersecurity protocols, data encryption, and security audits to protect your digital assets.",
    icon: ShieldCheck,
    link: "/services#data-security"
  },
  {
    id: "diagnostics",
    title: "System Diagnostics",
    description: "In-depth performance analysis and optimization to keep your hardware running at peak efficiency.",
    icon: Activity,
    link: "/services#diagnostics"
  }
];

export default function Section7Services() {
  return (
    <section className="py-24 relative overflow-hidden border-b border-[var(--border-subtle)]">
      {/* Full Section Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-100"
        style={{ backgroundImage: "url('/images/enterprise_services_bg.png')" }}
      />
      {/* Adjusted Overlay for brightness */}
      <div className="absolute inset-0 z-0 bg-black/30" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <span className="font-source-sans text-xs uppercase tracking-widest text-[var(--color-gold)] mb-2 block">Our Solutions</span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-playfair text-4xl md:text-5xl text-white font-bold mb-4"
            >
              Enterprise <span className="text-[var(--color-gold)] italic">Services</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-source-sans text-gray-400 text-lg"
            >
              Beyond hardware, we deliver comprehensive IT solutions designed to empower and protect your operations.
            </motion.p>
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="group h-full flex flex-col p-10 bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-sm hover:border-[var(--color-gold)] transition-all duration-500 relative overflow-hidden transform hover:scale-[1.02]">
                  
                  {/* Subtle top border glow on hover */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-[var(--color-gold)] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
                  
                  <div className="mb-8">
                    <Icon className="w-10 h-10 text-[var(--color-gold)]" strokeWidth={1.5} />
                  </div>
                  
                  <h3 className="font-playfair text-2xl text-white mb-4">
                    {service.title}
                  </h3>
                  
                  <p className="font-source-sans text-gray-400 leading-relaxed mb-8 flex-grow">
                    {service.description}
                  </p>
                  
                  <Link
                    href={service.link}
                    className="inline-flex items-center gap-2 text-white font-inter font-bold uppercase tracking-widest text-xs transition-colors group-hover:text-[var(--color-gold)] mt-auto"
                  >
                    Learn More <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
