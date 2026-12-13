"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, ArrowRight, Calendar, Clock, Tag, Sparkles } from "lucide-react";
import { blogPosts, BlogPost } from "@/data/blogPosts";

export default function BlogClientPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Technology", "Networking", "Business"];

  const filteredPosts = blogPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;
    const matchesQuery =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesQuery;
  });

  const featuredPost = blogPosts[0];

  return (
    <div className="relative overflow-hidden pt-28 pb-20 px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Background Glow Overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-[var(--color-gold)]/10 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto mb-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 text-[var(--color-gold)] text-xs uppercase tracking-widest font-semibold mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Hardware & Infrastructure Insights
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-playfair text-4xl md:text-6xl text-white font-bold tracking-tight mb-6"
        >
          Srinivasa <span className="text-[var(--color-gold)] italic">Blog & Tech Insights</span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-source-sans text-gray-400 text-lg md:text-xl leading-relaxed"
        >
          Stay updated with industry-leading analysis on enterprise workstations, network security, cash counter automation, and AMC support.
        </motion.p>
      </div>

      {/* Search & Filter Controls */}
      <div className="mb-12 flex flex-col md:flex-row gap-4 items-center justify-between relative z-10">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-inter font-bold tracking-widest uppercase transition-all duration-300 ${
                selectedCategory === cat
                  ? "bg-[var(--color-gold)] text-black shadow-lg shadow-[var(--color-gold)]/20"
                  : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search articles, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-gold)] focus:ring-1 focus:ring-[var(--color-gold)] transition-colors"
          />
        </div>
      </div>

      {/* Featured Article (when viewing 'All' and no search query) */}
      {selectedCategory === "All" && !searchQuery && featuredPost && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-16 relative group bg-[#11161D] rounded-xl border border-white/10 overflow-hidden shadow-2xl hover:border-[var(--color-gold)]/50 transition-all duration-500"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[350px] overflow-hidden">
              <Image
                src={featuredPost.image}
                alt={featuredPost.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
            </div>

            <div className="lg:col-span-5 p-8 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4 text-xs">
                <span className="px-3 py-1 bg-[var(--color-gold)]/20 text-[var(--color-gold)] font-bold uppercase tracking-widest rounded-full">
                  Featured
                </span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-400 font-medium uppercase tracking-widest">
                  {featuredPost.category}
                </span>
              </div>

              <h2 className="font-playfair text-2xl lg:text-3xl text-white font-bold mb-4 group-hover:text-[var(--color-gold)] transition-colors">
                <Link href={`/blog/${featuredPost.id}`}>
                  {featuredPost.title}
                </Link>
              </h2>

              <p className="font-source-sans text-gray-300 mb-6 leading-relaxed">
                {featuredPost.excerpt}
              </p>

              <div className="flex items-center gap-6 text-xs text-gray-400 mb-8">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                  {featuredPost.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                  {featuredPost.readTime}
                </span>
              </div>

              <Link
                href={`/blog/${featuredPost.id}`}
                className="inline-flex items-center gap-2 text-[var(--color-gold)] font-inter font-bold uppercase tracking-widest text-xs group-hover:translate-x-1 transition-all"
              >
                Read Featured Article <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Grid of Articles */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group flex flex-col bg-[#11161D]/80 rounded-lg border border-white/10 overflow-hidden hover:border-[var(--color-gold)]/50 transition-all duration-300"
            >
              <div className="relative w-full h-56 overflow-hidden">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-black/70 backdrop-blur-md border border-white/10 text-[var(--color-gold)] font-bold text-[10px] uppercase tracking-widest rounded-full">
                    {post.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {post.date}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.readTime}
                  </span>
                </div>

                <h3 className="font-playfair text-xl font-bold text-white mb-3 group-hover:text-[var(--color-gold)] transition-colors leading-snug">
                  <Link href={`/blog/${post.id}`}>
                    {post.title}
                  </Link>
                </h3>

                <p className="font-source-sans text-gray-400 text-sm leading-relaxed mb-6 flex-grow">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-[10px] text-gray-400"
                      >
                        <Tag className="w-2.5 h-2.5" />
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/blog/${post.id}`}
                    className="inline-flex items-center gap-1.5 text-white font-inter font-bold uppercase tracking-widest text-[11px] group-hover:text-[var(--color-gold)] transition-colors ml-auto"
                  >
                    Read More <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white/5 rounded-xl border border-white/10">
          <p className="font-playfair text-xl text-gray-300 mb-2">No articles found matching your criteria</p>
          <p className="text-sm text-gray-500 mb-6">Try adjusting your search query or category filter</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="px-6 py-2.5 bg-[var(--color-gold)] text-black text-xs font-bold uppercase tracking-widest rounded-full hover:bg-white transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* CTA Box */}
      <div className="mt-20 p-8 md:p-12 rounded-xl bg-gradient-to-r from-[#161D26] via-[#11161D] to-[#161D26] border border-[var(--color-gold)]/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-playfair text-2xl md:text-3xl text-white font-bold mb-2">
            Need Custom IT Solutions or AMC Support?
          </h3>
          <p className="font-source-sans text-gray-300 text-sm max-w-xl">
            Get in touch with Srinivasa Computers in Nizamabad for enterprise hardware procurement, CCTV setup, and dedicated maintenance contracts.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-8 py-3.5 bg-[var(--color-gold)] text-black font-inter font-bold text-xs uppercase tracking-widest rounded-full hover:bg-white transition-all shadow-lg shadow-[var(--color-gold)]/20 whitespace-nowrap"
        >
          Contact Support Team
        </Link>
      </div>
    </div>
  );
}
