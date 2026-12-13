"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Share2,
  CheckCircle2,
  Quote,
  ArrowRight,
  Copy,
  Check,
  Tag,
  Sparkles,
} from "lucide-react";
import { BlogPost, getRelatedBlogPosts } from "@/data/blogPosts";

interface Props {
  post: BlogPost;
}

export default function BlogPostDetailClient({ post }: Props) {
  const [copied, setCopied] = useState(false);
  const relatedPosts = getRelatedBlogPosts(post.id);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareTitle = encodeURIComponent(post.title);
  const currentUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";

  return (
    <div className="pt-28 pb-20 px-6 lg:px-8 max-w-4xl mx-auto relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-gradient-to-b from-[var(--color-gold)]/10 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-inter font-bold uppercase tracking-widest text-gray-400 hover:text-[var(--color-gold)] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Insights
        </Link>
      </motion.div>

      {/* Article Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mb-10"
      >
        <div className="flex items-center gap-3 mb-6">
          <span className="px-3.5 py-1 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 text-[var(--color-gold)] text-xs font-bold uppercase tracking-widest">
            {post.category}
          </span>
        </div>

        <h1 className="font-playfair text-3xl md:text-5xl text-white font-bold leading-tight mb-8">
          {post.title}
        </h1>

        {/* Metadata & Author Bar */}
        <div className="flex flex-wrap items-center justify-between gap-6 py-6 border-y border-white/10">
          <div className="flex items-center gap-4">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[var(--color-gold)]/40">
              <Image
                src={post.author.avatar}
                alt={post.author.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-playfair text-white font-bold text-sm">
                {post.author.name}
              </p>
              <p className="font-source-sans text-gray-400 text-xs">
                {post.author.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--color-gold)]" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--color-gold)]" />
              {post.readTime}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Main Image */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="relative w-full h-[320px] md:h-[480px] rounded-xl overflow-hidden mb-12 border border-white/10 shadow-2xl"
      >
        <Image
          src={post.image}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-60" />
      </motion.div>

      {/* Key Takeaways Box */}
      {post.content.keyTakeaways && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-12 p-6 md:p-8 rounded-xl bg-[#11161D] border border-[var(--color-gold)]/40 relative overflow-hidden shadow-xl"
        >
          <div className="flex items-center gap-2 text-[var(--color-gold)] font-bold text-xs uppercase tracking-widest mb-4">
            <Sparkles className="w-4 h-4" />
            Key Executive Takeaways
          </div>
          <ul className="space-y-3">
            {post.content.keyTakeaways.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-gray-200">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-gold)] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Article Content */}
      <motion.article
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="prose prose-invert max-w-none mb-12"
      >
        {/* Intro */}
        <p className="font-source-sans text-lg md:text-xl text-gray-300 leading-relaxed mb-8 italic border-l-2 border-[var(--color-gold)] pl-4">
          {post.content.intro}
        </p>

        {/* Sections */}
        {post.content.sections.map((section, idx) => (
          <div key={idx} className="mb-10">
            <h2 className="font-playfair text-2xl md:text-3xl text-white font-bold mb-4 mt-8">
              {section.heading}
            </h2>
            {section.body.map((paragraph, pIdx) => (
              <p
                key={pIdx}
                className="font-source-sans text-gray-300 text-base leading-relaxed mb-4"
              >
                {paragraph}
              </p>
            ))}

            {section.quote && (
              <blockquote className="my-8 p-6 bg-white/5 rounded-lg border-l-4 border-[var(--color-gold)] text-gray-200 italic font-playfair text-lg relative">
                <Quote className="w-8 h-8 text-[var(--color-gold)]/30 absolute top-4 right-4" />
                &ldquo;{section.quote}&rdquo;
              </blockquote>
            )}
          </div>
        ))}

        {/* Conclusion */}
        <div className="mt-10 p-6 rounded-lg bg-white/5 border border-white/10">
          <h3 className="font-playfair text-xl text-[var(--color-gold)] font-bold mb-2">
            Conclusion & Next Steps
          </h3>
          <p className="font-source-sans text-gray-300 text-base leading-relaxed">
            {post.content.conclusion}
          </p>
        </div>
      </motion.article>

      {/* Tags & Social Share Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-6 border-y border-white/10 mb-16">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold mr-2">
            Tags:
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300"
            >
              <Tag className="w-3 h-3 text-[var(--color-gold)]" />
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-widest">
            Share Article:
          </span>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--color-gold)]" />
                Copy Link
              </>
            )}
          </button>
          <a
            href={`https://api.whatsapp.com/send?text=${shareTitle}%20${currentUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 bg-white/5 hover:bg-emerald-500/20 border border-white/10 rounded-full text-xs text-gray-300 hover:text-emerald-400 transition-colors"
            title="Share on WhatsApp"
          >
            <Share2 className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Related Articles Section */}
      {relatedPosts.length > 0 && (
        <div className="mt-16 pt-12 border-t border-white/10">
          <h3 className="font-playfair text-2xl md:text-3xl text-white font-bold mb-8">
            Related <span className="text-[var(--color-gold)] italic">Articles</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {relatedPosts.map((relPost) => (
              <div
                key={relPost.id}
                className="group bg-[#11161D] rounded-lg border border-white/10 overflow-hidden hover:border-[var(--color-gold)]/50 transition-all duration-300 flex flex-col"
              >
                <div className="relative w-full h-48 overflow-hidden">
                  <Image
                    src={relPost.image}
                    alt={relPost.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <span className="text-[var(--color-gold)] text-[10px] font-bold uppercase tracking-widest mb-2">
                    {relPost.category}
                  </span>
                  <h4 className="font-playfair text-lg text-white font-bold mb-3 group-hover:text-[var(--color-gold)] transition-colors">
                    <Link href={`/blog/${relPost.id}`}>
                      {relPost.title}
                    </Link>
                  </h4>
                  <p className="font-source-sans text-gray-400 text-xs leading-relaxed mb-4 line-clamp-2 flex-grow">
                    {relPost.excerpt}
                  </p>
                  <Link
                    href={`/blog/${relPost.id}`}
                    className="inline-flex items-center gap-1.5 text-xs text-white font-bold uppercase tracking-widest group-hover:text-[var(--color-gold)] transition-colors"
                  >
                    Read Article <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commercial Inquiry CTA */}
      <div className="mt-16 p-8 rounded-xl bg-gradient-to-r from-[#161D26] to-[#0E131A] border border-[var(--color-gold)]/30 text-center">
        <h3 className="font-playfair text-2xl text-white font-bold mb-3">
          Have Questions About Enterprise Hardware or AMC?
        </h3>
        <p className="font-source-sans text-gray-300 text-sm max-w-lg mx-auto mb-6">
          Our technical engineering team in Nizamabad is available to discuss custom workstation builds, network deployments, and warranty services.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[var(--color-gold)] text-black font-inter font-bold text-xs uppercase tracking-widest rounded-full hover:bg-white transition-all shadow-lg shadow-[var(--color-gold)]/20"
        >
          Contact Nizamabad Showroom
        </Link>
      </div>
    </div>
  );
}
