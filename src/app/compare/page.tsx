"use client";

import { useState, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { allProducts, Product } from "@/lib/products";
import { X, ArrowLeft, Star, ShoppingCart, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";

function subscribeToCompare(onChange: () => void) {
  window.addEventListener("sc_compare_changed", onChange);
  return () => window.removeEventListener("sc_compare_changed", onChange);
}

function getCompareSnapshot() {
  return localStorage.getItem("sc_compare_list") || "[]";
}

function getServerCompareSnapshot() {
  return "[]";
}

export default function ComparePage() {
  const { addToCart } = useCart();
  const rawList = useSyncExternalStore(subscribeToCompare, getCompareSnapshot, getServerCompareSnapshot);
  const compareItems = useMemo(() => {
    const list: string[] = JSON.parse(rawList);
    return list
      .map((id) => allProducts.find((p) => String(p.id) === id))
      .filter(Boolean) as Product[];
  }, [rawList]);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const handleRemove = (id: string) => {
    let list = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
    list = list.filter((item: string) => item !== id);
    localStorage.setItem("sc_compare_list", JSON.stringify(list));
    window.dispatchEvent(new Event("sc_compare_changed"));
  };

  const handleClear = () => {
    localStorage.removeItem("sc_compare_list");
    window.dispatchEvent(new Event("sc_compare_changed"));
  };

  const handleAddToCart = (product: Product) => {
    const parsedPrice = typeof product.price === 'number' 
      ? product.price 
      : product.price === "Call for Price" ? 0 : parseFloat(String(product.price).replace(/[^\d.]/g, "")) || 0;

    addToCart({
      id: product.id,
      name: product.name,
      price: parsedPrice,
      quantity: 1,
      image: product.image || "/ease-1000.png"
    });
    setAddedIds(prev => ({ ...prev, [String(product.id)]: true }));
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [String(product.id)]: false }));
    }, 2000);
  };

  return (
    <div className="relative min-h-screen pt-24 pb-20 text-white overflow-hidden bg-[#121212]">
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src="/images/categories-bg.png"
          alt="Background"
          fill
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#121212]/80 via-[#121212]/30 to-[#121212]/80 z-10" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-4">
              Products / Comparison
            </p>
            <h1 className="text-4xl md:text-5xl font-playfair font-bold text-white mb-2 drop-shadow-lg">
              Compare Products
            </h1>
          </div>
          {compareItems.length > 0 && (
            <button
              onClick={handleClear}
              className="px-6 py-3 border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs font-inter font-bold uppercase tracking-widest rounded-sm transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-inter font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4" /> Return To Catalog
        </Link>

        {compareItems.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-16 flex flex-col items-center justify-center text-center rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
            <h2 className="text-2xl font-playfair font-bold text-white mb-4">No products selected for comparison</h2>
            <p className="text-gray-400 mb-8 max-w-sm font-source-sans">
              Go back to the catalog and click &quot;+ Compare&quot; on any products to compare them side-by-side.
            </p>
            <Link
              href="/products"
              className="px-8 py-4 bg-[var(--color-gold)] text-black font-inter text-xs font-bold uppercase tracking-widest transition-colors hover:bg-white rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.15)]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-6 text-xs font-inter font-bold text-gray-400 uppercase tracking-widest w-1/4">Specs / Attributes</th>
                    {compareItems.map((item) => (
                      <th key={item.id} className="p-6 w-1/4 relative group min-w-[200px]">
                        <button
                          onClick={() => handleRemove(String(item.id))}
                          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="relative w-32 h-32 mx-auto mb-4 bg-white/5 rounded-lg flex items-center justify-center p-3">
                          <Image
                            src={item.image || "/ease-1000.png"}
                            alt={item.name}
                            fill
                            className="object-contain p-2"
                          />
                        </div>
                        <h3 className="font-playfair font-bold text-sm text-center text-white line-clamp-2 min-h-[40px] mb-2">{item.name}</h3>
                        <p className="text-[10px] text-gray-500 font-inter text-center uppercase tracking-widest font-bold mb-4">
                          {item.brand || "Generic"}
                        </p>
                        <div className="flex justify-center">
                          <button
                            onClick={() => handleAddToCart(item)}
                            disabled={addedIds[String(item.id)]}
                            className={`w-full py-2.5 px-4 flex items-center justify-center gap-2 text-[10px] font-inter font-bold uppercase tracking-widest transition-colors rounded ${
                              addedIds[String(item.id)]
                                ? "bg-green-600 text-white"
                                : "bg-[var(--color-gold)] text-black hover:bg-white"
                            }`}
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            {addedIds[String(item.id)] ? "Added" : "Add To Cart"}
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 font-source-sans text-sm">
                  {/* Price */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Price</td>
                    {compareItems.map((item) => {
                      const numPrice = parseFloat(String(item.price).replace(/[^\d.]/g, ""));
                      const displayPrice = !isNaN(numPrice) && numPrice > 0 
                        ? `₹${numPrice.toLocaleString("en-IN")}` 
                        : item.price;
                      return (
                        <td key={item.id} className="p-6 font-playfair font-bold text-[var(--color-gold)] text-lg">
                          {displayPrice}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Brand */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Brand</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-6 text-white font-bold">{item.brand || "Generic"}</td>
                    ))}
                  </tr>

                  {/* Category */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Category</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-6 text-white font-bold">{item.category}</td>
                    ))}
                  </tr>

                  {/* Rating */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Rating</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-6">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-[var(--color-gold)] text-[var(--color-gold)]" />
                          <span className="font-bold text-white">{item.rating || 4.5}</span>
                          <span className="text-xs text-gray-500">({item.reviews || 10})</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Stock Status */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Stock Availability</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-6">
                        {item.inStock ? (
                          <span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-bold rounded-sm uppercase tracking-wider">
                            In Stock
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-bold rounded-sm uppercase tracking-wider">
                            Out of Stock
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Key Specifications */}
                  <tr>
                    <td className="p-6 font-bold text-gray-400">Specifications</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="p-6">
                        <ul className="space-y-2 list-disc list-inside text-gray-300">
                          {item.specs && item.specs.length > 0 ? (
                            item.specs.map((spec, index) => (
                              <li key={index} className="text-xs leading-relaxed">{spec}</li>
                            ))
                          ) : (
                            <li className="text-xs text-gray-500 list-none">No specifications available.</li>
                          )}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}