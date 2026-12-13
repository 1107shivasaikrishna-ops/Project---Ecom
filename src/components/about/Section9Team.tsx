"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Share2, MessageCircle, Mail } from "lucide-react";
import Link from "next/link";

const team = [
  {
    name: "Srinivas",
    position: "Founder & CEO",
    experience: "20+ Years in Enterprise IT",
    bio: "Visionary leader with a profound background in corporate infrastructure and business development.",
    image: "/images/team-srinivas.png",
  },
  {
    name: "Sumalatha",
    position: "Accountant and head of financial",
    experience: "15+ Years in Operations",
    bio: "Driving operational excellence and ensuring every enterprise partner receives proactive support.",
    image: "/images/team-sumalatha.png",
  },
  {
    name: "Shiva Sai Krishna",
    position: "Chief Technology Officer",
    experience: "10+ Years in Network Engineering",
    bio: "Architecting zero-downtime networks and leading our advanced surveillance and data security divisions.",
    image: "/images/team-shiva.jpg",
  },
  {
    name: "Siddarth",
    position: "Lead Hardware Architect",
    experience: "12+ Years in Hardware Diagnostics",
    bio: "Certified expert in component-level repair and custom high-performance server deployments.",
    image: "/images/team-siddarth.png",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Section9Team() {
  return (
    <section className="py-24 lg:py-32 bg-[#0B0B0C]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div>
            <span className="font-inter text-[10px] font-bold text-[var(--color-gold)] uppercase tracking-widest mb-3 block">
              OUR LEADERSHIP
            </span>
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-white leading-tight">
              The Minds Behind <br className="hidden md:block" />
              <span className="italic text-[#A1A1AA]">the Technology</span>
            </h2>
          </div>
          <p className="font-source-sans text-[#A1A1AA] max-w-md text-lg">
            Our success is driven by a team of certified engineers, visionary leaders, and dedicated support specialists who refuse to compromise on quality.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {team.map((member, index) => (
            <motion.div key={index} variants={itemVariants} className="group relative overflow-hidden rounded-sm">
              <div className="relative w-full h-[400px] overflow-hidden">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/40 to-transparent opacity-80" />

                {/* Hover Glass Overlay */}
                <div className="absolute inset-0 bg-[#C8A96B]/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-6">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      if (navigator.share) {
                        navigator.share({
                          title: member.name,
                          text: `Check out ${member.name}, ${member.position} at Srinivasa Computers!`,
                          url: window.location.href,
                        }).catch(console.error);
                      }
                    }}
                    className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Share2 className="w-5 h-5 text-[#0B0B0C]" />
                  </button>
                  <a href={`https://wa.me/919440502488?text=Hi, I would like to speak with ${member.name}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform">
                    <MessageCircle className="w-5 h-5 text-[#0B0B0C]" />
                  </a>
                  <a href={`mailto:srinivasacomputers@hotmail.com?subject=Contacting ${member.name}`} className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform">
                    <Mail className="w-5 h-5 text-[#0B0B0C]" />
                  </a>
                </div>
              </div>

              <div className="pt-6 relative z-10 bg-[#0B0B0C]">
                <h3 className="font-playfair text-2xl font-bold text-white mb-1 group-hover:text-[var(--color-gold)] transition-colors">
                  {member.name}
                </h3>
                <p className="font-inter text-xs text-[var(--color-gold)] font-bold uppercase tracking-widest mb-3">
                  {member.position}
                </p>
                <div className="w-full h-px bg-[#23262D] mb-4" />
                <p className="font-source-sans text-sm text-[#A1A1AA] mb-2 font-semibold">
                  {member.experience}
                </p>
                <p className="font-source-sans text-sm text-gray-500 line-clamp-3">
                  {member.bio}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
