"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { blogPosts } from "@/data/blogPosts";

export default function Section13Insights() {
  const posts = blogPosts.slice(0, 3);
  return (
    <section className="py-24 relative overflow-hidden bg-[#0A0A0A] border-b border-white/5">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-50"
        style={{ backgroundImage: "url('/images/insights-bg.png')" }}
      />
      <div className="absolute inset-0 z-0 bg-[#0B0F14]/60" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-playfair text-4xl md:text-5xl text-white font-bold mb-4"
            >
              News & <span className="text-[var(--color-gold)] italic">Insights</span>
            </motion.h2>
          </div>
          <Link
            href="/blog"
            className="group hidden md:flex items-center gap-2 text-[var(--color-gold)] font-inter font-bold uppercase tracking-widest text-sm transition-all hover:text-white"
          >
            View All Articles
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
          {posts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col h-full"
            >
              <div className="relative w-full h-64 md:h-80 rounded-sm overflow-hidden mb-6">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 group-hover:opacity-100"
                />
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <span className="font-source-sans text-[var(--color-gold)] font-bold text-xs uppercase tracking-widest">
                  {post.category}
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-600" />
                <span className="font-source-sans text-gray-500 text-xs uppercase tracking-widest">
                  {post.date}
                </span>
              </div>
              
              <h3 className="font-playfair text-2xl text-white mb-3 group-hover:text-[var(--color-gold)] transition-colors duration-300">
                <Link href={`/blog/${post.id}`}>
                  {post.title}
                </Link>
              </h3>
              
              <p className="font-source-sans text-gray-400 leading-relaxed mb-6 flex-grow">
                {post.excerpt}
              </p>
              
              <Link
                href={`/blog/${post.id}`}
                className="inline-flex items-center gap-2 text-white font-inter font-bold uppercase tracking-widest text-xs transition-colors group-hover:text-[var(--color-gold)] mt-auto"
              >
                Read More <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.article>
          ))}
        </div>
        
        <Link
          href="/blog"
          className="group mt-12 md:hidden flex items-center justify-center gap-2 text-[var(--color-gold)] font-inter font-bold uppercase tracking-widest text-sm transition-all"
        >
          View All Articles
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
