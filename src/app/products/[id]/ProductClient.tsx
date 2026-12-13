"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import {
  ChevronRight,
  ShoppingCart,
  ShieldCheck,
  Truck,
  ArrowLeft,
  Star,
  Check,
  X,
  FileText,
  Mail
} from "lucide-react";
import { Product } from "@/types/schema";

// Shape of the catalog product used on the product detail page
export interface ProductDetail {
  id: number | string;
  name: string;
  brand?: string;
  category?: string;
  price?: number | string;
  image?: string;
  images?: string[];
  description?: string;
  rating?: number;
  reviews?: number;
  tag?: string;
  tagColor?: string;
  specs?: string[];
}

interface ProductClientProps {
  product: ProductDetail;
  relatedProducts: ProductDetail[];
  bgImage: string;
}

export default function ProductClient({ product, relatedProducts, bgImage }: ProductClientProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const supabase = createClient();

  const [user, setUser] = useState<{ id: string } | null>(null);
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [rfqQty, setRfqQty] = useState(10);
  const [rfqCompany, setRfqCompany] = useState("");
  const [rfqPhone, setRfqPhone] = useState("");
  const [rfqEmail, setRfqEmail] = useState("");
  const [rfqSpecs, setRfqSpecs] = useState("");
  const [rfqLoading, setRfqLoading] = useState(false);
  const [rfqMessage, setRfqMessage] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        setRfqEmail(user.email || "");
        
        // Fetch phone and company from customers table if they exist
        const { data: profile } = await supabase
          .from("customers")
          .select("phone, company_name")
          .eq("id", user.id)
          .single();
          
        if (profile) {
          setRfqPhone(profile.phone || "");
          setRfqCompany(profile.company_name || "");
        } else {
          // Check cached B2B info
          const cached = localStorage.getItem("sc_b2b_fallback");
          if (cached) {
            try {
              const b2b = JSON.parse(cached);
              setRfqCompany(b2b.company_name || "");
            } catch {}
          }
        }
      }
    };
    loadUser();
  }, []);

  const handleAddToCart = () => {
    const priceStr = typeof product.price === 'string' ? product.price : String(product.price || "0");
    const parsedPrice = priceStr === "Call for Price" ? 0 : parseFloat(priceStr.replace(/[^\d.]/g, "")) || 0;

    addToCart({
      id: product.id,
      name: product.name,
      price: parsedPrice,
      quantity: 1,
      image: (product.images && product.images[0]) || product.image || "/ease-1000.png"
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleRfqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqCompany) {
      setRfqMessage("Error: Company Name is required");
      return;
    }
    setRfqLoading(true);
    setRfqMessage("");

    const rfqData = {
      customer_id: user?.id || null,
      product_id: String(product.id),
      quantity: rfqQty,
      company_name: rfqCompany,
      contact_phone: rfqPhone,
      contact_email: rfqEmail,
      special_requirements: rfqSpecs || null,
      status: "Pending",
    };

    try {
      const { error } = await supabase.from("quotes").insert([rfqData]);
      if (error) {
        console.warn("RFQ DB insert skipped/failed, falling back to local storage:", error.message);
        const storedQuotes = JSON.parse(localStorage.getItem("sc_rfq_quotes") || "[]");
        storedQuotes.push({ ...rfqData, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() });
        localStorage.setItem("sc_rfq_quotes", JSON.stringify(storedQuotes));
      }
      setRfqMessage("Success: Bulk quote request submitted! Our corporate sales team will contact you shortly.");
    } catch (err) {
      setRfqMessage("Error: Unable to submit request. Please try again.");
    } finally {
      setRfqLoading(false);
    }
  };

  const displayPrice = typeof product.price === 'number'
    ? `₹${product.price.toLocaleString("en-IN")}`
    : product.price || "Call for Price";

  const productImage = (product.images && product.images[0]) || product.image || "/ease-1000.png";

  return (
    <div className="bg-[#121212] min-h-screen text-white pt-24 pb-20 relative transition-colors duration-1000">
      {bgImage ? (
        <>
          <div
            className="fixed inset-0 w-full h-full z-0 bg-cover bg-center opacity-30 pointer-events-none"
            style={{ backgroundImage: `url('${bgImage}')` }}
          />
          <div className="fixed inset-0 w-full h-full z-0 bg-black/40 pointer-events-none" />
        </>
      ) : (
        <div className="absolute top-0 right-0 w-1/2 h-[500px] bg-gradient-to-b from-[#1A1A1A] to-transparent pointer-events-none z-0 transition-opacity duration-1000"></div>
      )}

      <div className="max-w-[1200px] mx-auto px-6 relative z-10">

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-[10px] font-inter font-bold uppercase tracking-widest text-gray-500 mb-8">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/products" className="hover:text-white transition-colors">Products</Link>
          {product.category && (
            <>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-400">{product.category}</span>
            </>
          )}
          <ChevronRight className="w-3 h-3" />
          <span className="text-[var(--color-gold)] truncate">{product.name}</span>
        </div>

        <Link href="/products" className="inline-flex items-center gap-2 text-xs font-inter font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors mb-12">
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>

        <div className="flex flex-row gap-8 lg:gap-20">

          {/* Image Gallery */}
          <div className="w-1/3 order-last shrink-0">
            <div className="bg-[#1A1A1A] border border-white/5 h-[300px] md:h-[400px] relative rounded-sm flex items-center justify-center p-4 sticky top-32">
              {product.tag && (
                <div
                  className="absolute top-6 left-6 z-10 text-[10px] font-inter font-bold text-[#121212] px-4 py-1.5 uppercase tracking-widest shadow-lg"
                  style={{ backgroundColor: product.tagColor || "var(--color-gold)" }}
                >
                  {product.tag}
                </div>
              )}

              <div className="relative w-full h-full">
                <Image
                  src={productImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-contain filter drop-shadow-xl"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="w-2/3 order-first flex flex-col pt-0 md:pt-4">

            <div className="mb-6">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] font-inter font-bold text-[var(--color-gold)] uppercase tracking-widest border border-[var(--color-gold)] px-2 py-1 rounded-sm">
                  {product.brand || "Premium"}
                </span>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(product.rating || 5) ? 'fill-[var(--color-gold)] text-[var(--color-gold)]' : 'fill-gray-700 text-gray-700'}`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-400 ml-2 font-source-sans">
                  ({product.reviews || 0} Reviews)
                </span>
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-playfair font-bold text-white mb-2 leading-tight">
              {product.name}
            </h1>

            <p className="text-sm font-inter font-bold text-gray-400 uppercase tracking-widest mb-8">
              {product.brand ? `By ${product.brand}` : "Generic"}
            </p>

            <div className="text-3xl md:text-4xl font-playfair font-bold text-[var(--color-gold)] mb-8">
              {displayPrice}
            </div>

            <p className="text-sm text-gray-300 font-source-sans leading-relaxed mb-10 max-w-2xl">
              {product.description || `Discover unparalleled performance and reliability with the ${product.name}. Designed for enterprise environments, this high-end solution guarantees efficiency and durability. Experience top-tier specifications and flawless integration with your existing workflow.`}
            </p>

            {/* Specs */}
            {product.specs && product.specs.length > 0 && (
              <div className="mb-12">
                <h3 className="text-xs font-inter font-bold uppercase tracking-widest text-white mb-6 pb-2 border-b border-white/10">Key Specifications</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                  {product.specs.map((spec: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="mt-1 flex-shrink-0 text-[var(--color-gold)]">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-source-sans text-gray-300 leading-relaxed">{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <button
                onClick={handleAddToCart}
                disabled={added}
                className={`flex-1 flex items-center justify-center gap-3 px-8 py-4 font-inter text-sm font-bold uppercase tracking-widest transition-colors rounded-sm ${added
                  ? 'bg-green-600 text-white border border-green-500'
                  : 'bg-[var(--color-gold)] text-[#121212] hover:bg-white border border-[var(--color-gold)] hover:border-white'
                  }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {added ? 'Added to Cart' : 'Add to Cart'}
              </button>
              <a
                href="https://wa.me/919440502488"
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center px-8 py-4 bg-[#1A1A1A] border border-white/10 text-white font-inter text-sm font-bold uppercase tracking-widest hover:border-white/30 transition-colors rounded-sm text-center"
              >
                WhatsApp Inquiry
              </a>
              <button
                onClick={() => setIsRfqOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-transparent border border-[var(--color-gold)] text-[var(--color-gold)] hover:bg-[var(--color-gold)] hover:text-black font-inter text-sm font-bold uppercase tracking-widest transition-colors rounded-sm"
              >
                <FileText className="w-5 h-5" /> Request Bulk Quote
              </button>
            </div>

            {/* Trust Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 p-4 bg-[#1A1A1A] hover:bg-[#222222] border border-white/5 hover:border-[var(--color-gold)]/30 rounded-sm transition-all duration-300">
                <ShieldCheck className="w-8 h-8 text-[var(--color-gold)]" />
                <div>
                  <div className="text-xs font-inter font-bold uppercase tracking-widest text-white mb-1">Authentic Product</div>
                  <div className="text-xs font-source-sans text-gray-400">100% Genuine Guarantee</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-[#1A1A1A] hover:bg-[#222222] border border-white/5 hover:border-[var(--color-gold)]/30 rounded-sm transition-all duration-300">
                <Truck className="w-8 h-8 text-[var(--color-gold)]" />
                <div>
                  <div className="text-xs font-inter font-bold uppercase tracking-widest text-white mb-1">Secure Shipping</div>
                  <div className="text-xs font-source-sans text-gray-400">Insured Delivery Network</div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 border-t border-white/10 pt-16">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-playfair font-bold text-white">Recommended for You</h3>
              <Link href={`/products?category=${encodeURIComponent(product.category || '')}`} className="text-[10px] font-inter font-bold text-gray-400 hover:text-[var(--color-gold)] uppercase tracking-widest transition-colors flex items-center gap-1">
                View More <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(related => {
                const relatedImg = (related.images && related.images[0]) || related.image || "/ease-1000.png";
                return (
                  <Link href={`/products/${related.id}`} key={related.id} className="group bg-[#1A1A1A] border border-white/5 p-4 rounded-sm flex flex-col hover:border-[var(--color-gold)]/50 transition-colors">
                    <div className="w-full aspect-square relative mb-4 bg-white/5 rounded-sm p-4 flex items-center justify-center">
                      <Image
                        src={relatedImg}
                        alt={related.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                      />
                    </div>
                    <div className="mt-auto">
                      <div className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-1">{related.brand}</div>
                      <h4 className="text-white font-playfair font-bold truncate group-hover:text-[var(--color-gold)] transition-colors">{related.name}</h4>
                      <div className="text-sm font-inter text-gray-300 mt-2">
                        {typeof related.price === 'number' ? `₹${(related.price as number).toLocaleString('en-IN')}` : related.price}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

      </div>

      {/* RFQ Bulk Quote Modal */}
      {isRfqOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-lg rounded-lg shadow-2xl p-8 relative">
            <button
              onClick={() => {
                setIsRfqOpen(false);
                setRfqMessage("");
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-playfair font-bold text-white mb-2 flex items-center gap-2">
              <FileText className="text-[var(--color-gold)] w-6 h-6" /> Bulk Quote Request
            </h3>
            <p className="text-xs text-gray-400 font-inter uppercase tracking-wider mb-6">
              Request wholesale pricing for {product.name}
            </p>

            <form onSubmit={handleRfqSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Target Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={rfqQty}
                    onChange={(e) => setRfqQty(Math.max(1, parseInt(e.target.value) || 1))}
                    required
                    className="w-full bg-[#121212] border border-white/10 rounded py-2 px-3 text-white text-sm focus:border-[var(--color-gold)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Company Name</label>
                  <input
                    type="text"
                    value={rfqCompany}
                    onChange={(e) => setRfqCompany(e.target.value)}
                    required
                    placeholder="Company Ltd"
                    className="w-full bg-[#121212] border border-white/10 rounded py-2 px-3 text-white text-sm focus:border-[var(--color-gold)] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Contact Phone</label>
                  <input
                    type="tel"
                    value={rfqPhone}
                    onChange={(e) => setRfqPhone(e.target.value)}
                    required
                    placeholder="94405XXXXX"
                    className="w-full bg-[#121212] border border-white/10 rounded py-2 px-3 text-white text-sm focus:border-[var(--color-gold)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Contact Email</label>
                  <input
                    type="email"
                    value={rfqEmail}
                    onChange={(e) => setRfqEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                    className="w-full bg-[#121212] border border-white/10 rounded py-2 px-3 text-white text-sm focus:border-[var(--color-gold)] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Special Requirements / Custom Specs</label>
                <textarea
                  rows={3}
                  value={rfqSpecs}
                  onChange={(e) => setRfqSpecs(e.target.value)}
                  placeholder="Describe customization, delivery timeline, or additional hardware needed..."
                  className="w-full bg-[#121212] border border-white/10 rounded py-2 px-3 text-white text-sm focus:border-[var(--color-gold)] outline-none resize-none"
                />
              </div>

              {rfqMessage && (
                <div className={`p-3 font-bold text-xs rounded-sm text-center ${rfqMessage.includes("Error") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                  {rfqMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={rfqLoading}
                className="w-full py-3 bg-[var(--color-gold)] text-black font-inter text-xs font-bold uppercase tracking-widest hover:bg-white disabled:opacity-50 transition-colors rounded-sm"
              >
                {rfqLoading ? "Submitting..." : "Submit Quote Request"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}