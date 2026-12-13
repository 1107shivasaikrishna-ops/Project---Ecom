"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Product } from "@/types/schema";
import { Share2, Check } from "lucide-react";
import PerformanceGauge from "./PerformanceGauge";
import Image from "next/image";
import { validateSetupCompatibility } from "../utils/compatibility";
import { gamingAnalytics } from "../services/gamingAnalytics";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

const getComponentImage = (product: Product) => {
  if (product.images && product.images.length > 0) return product.images[0];
  const n = product.name.toLowerCase();
  const cat = (product.category || "").toLowerCase();
  
  if (n.includes('asus rog strix z790-f')) return '/images/components/mb1.png';
  if (n.includes('gigabyte x670e')) return '/images/components/mb2.png';
  if (n.includes('msi meg z790')) return '/images/components/mb3.png';
  if (n.includes('asus rog maximus')) return '/images/components/mb_maximus.png';
  if (n.includes('msi mag b650')) return '/images/components/mb3.png';
  if (cat.includes('motherboard') || n.includes('motherboard')) return '/images/components/mb1.png';
  
  if (n.includes('intel core i9-14900k') || n.includes('intel core i9-13900k')) return '/images/components/cpu1.png';
  if (n.includes('amd ryzen 9 7950x3d') || n.includes('amd ryzen 7 7800x3d')) return '/images/components/cpu2.png';
  if (n.includes('intel core i7-14700k')) return '/images/components/cpu3.png';
  if (cat.includes('cpu') || n.includes('processor')) return '/images/components/cpu1.png';
  
  if (n.includes('rtx 4090')) return '/images/components/gpu1.png';
  if (n.includes('rtx 4080')) return '/images/components/gpu2.png';
  if (n.includes('rx 7900')) return '/images/components/gpu3.png';
  if (cat.includes('gpu') || n.includes('rtx') || n.includes('radeon')) return '/images/components/gpu1.png';
  
  if (n.includes('corsair dominator') || n.includes('corsair vengeance')) return '/images/components/ram1.png';
  if (n.includes('g.skill trident')) return '/images/components/ram2.png';
  if (cat.includes('ram') || n.includes('ddr5')) return '/images/components/ram1.png';
  
  if (n.includes('alienware 34')) return '/images/components/mon1.png';
  if (n.includes('asus rog swift 27')) return '/images/components/mon2.png';
  if (cat.includes('monitor') || n.includes('monitor')) return '/images/components/mon1.png';
  
  if (n.includes('wooting') || n.includes('g915')) return '/images/components/kb1.png';
  if (n.includes('corsair k100')) return '/images/components/kb2.png';
  if (cat.includes('keyboard') || n.includes('keyboard')) return '/images/components/kb1.png';
  
  if (n.includes('finalmouse') || n.includes('deathadder')) return '/images/components/mouse1.png';
  if (n.includes('superlight')) return '/images/components/mouse2.png';
  if (cat.includes('mouse') || n.includes('mouse')) return '/images/components/mouse1.png';
  
  return '/placeholder.png';
};

// Some products (like the mock ones) carry a plain `price` that is not part of
// the Product type. Read it safely without using `any`.
const getLegacyPrice = (product: Product): number | string | undefined => {
  const raw = (product as unknown as { price?: unknown }).price;
  return typeof raw === "number" || typeof raw === "string" ? raw : undefined;
};

interface SetupBuilderProps {
  availableProducts: Record<string, Product[]>;
}

export default function SetupBuilder({ availableProducts }: SetupBuilderProps) {
  const [selectedComponents, setSelectedComponents] = useState<Record<string, Product | null>>({
    Motherboard: null,
    CPU: null,
    GPU: null,
    RAM: null,
    Monitor: null,
    Keyboard: null,
    Mouse: null,
  });

  const categories = ["Motherboard", "CPU", "GPU", "RAM", "Monitor", "Keyboard", "Mouse"];
  const [activeCategory, setActiveCategory] = useState("Motherboard");
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [isAdded, setIsAdded] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const router = useRouter();
  
  const { addToCart } = useCart();

  const calculateScore = () => {
    let score = 50; // Base score
    if (selectedComponents.CPU) score += 15;
    if (selectedComponents.GPU) score += 20;
    if (selectedComponents.RAM) score += 5;
    if (selectedComponents.Monitor) score += 10;
    return Math.min(100, score);
  };

  const calculateTotalPrice = () => {
    return Object.values(selectedComponents).reduce((total, item) => {
      let itemPrice = 0;
      if (item) {
        const legacyPrice = getLegacyPrice(item);
        if (item.pricing && item.pricing.sellingPrice) {
          itemPrice = item.pricing.sellingPrice;
        } else if (typeof legacyPrice === 'number') {
          itemPrice = legacyPrice;
        } else if (typeof legacyPrice === 'string') {
          itemPrice = parseFloat(legacyPrice.replace(/[^\d.]/g, "")) || 0;
        }
      }
      return total + itemPrice;
    }, 0);
  };

  const handleSelect = (category: string, product: Product) => {
    setSelectedComponents((prev) => ({ ...prev, [category]: product }));
    // Auto-advance
    const currentIndex = categories.indexOf(category);
    if (currentIndex < categories.length - 1) {
      setActiveCategory(categories[currentIndex + 1]);
    }
  };

  const compatibilityReport = validateSetupCompatibility(selectedComponents);
  const score = calculateScore();
  const totalPrice = calculateTotalPrice();

  const handleShareBuild = () => {
    let shareText = "🔥 My Custom Dream PC Build (Srinivasa Computers)\n";
    shareText += `💰 Total: ₹${totalPrice.toLocaleString("en-IN")}\n\n`;
    categories.forEach(cat => {
      if (selectedComponents[cat]) {
        const emoji = cat === "Motherboard" ? "⚡" : cat === "CPU" ? "⚙️" : cat === "GPU" ? "🎮" : cat === "RAM" ? "💾" : cat === "Monitor" ? "🖥️" : cat === "Keyboard" ? "⌨️" : "🖱️";
        shareText += `${emoji} ${cat}: ${selectedComponents[cat]?.name}\n`;
      }
    });
    shareText += "\nBuild yours at: " + window.location.origin + "/gaming/build";
    
    navigator.clipboard.writeText(shareText);
    setIsShared(true);
    setTimeout(() => setIsShared(false), 2000);
  };

  const handleAddToCart = async () => {
    await gamingAnalytics.trackBuild(
      selectedComponents,
      totalPrice,
      compatibilityReport.totalWattage,
      compatibilityReport.isCompatible
    );
    
    // Add all selected components to the cart
    Object.values(selectedComponents).forEach((item) => {
      if (item) {
        const itemPrice = item.pricing?.sellingPrice || getLegacyPrice(item) || 0;
        addToCart({
          id: item.id,
          name: item.name,
          price: `₹${itemPrice.toLocaleString('en-IN')}`,
          image: getComponentImage(item),
        });
      }
    });

    setIsAdded(true);
    
    setTimeout(() => {
      router.push('/cart');
    }, 1500);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 min-h-[70vh]">
      {/* Left Sidebar: Categories & Selections */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-white font-orbitron uppercase tracking-widest mb-4">
          Configure
        </h2>
        {categories.map((cat) => {
          const isSelected = activeCategory === cat;
          const hasSelection = !!selectedComponents[cat];
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-left p-4 rounded-sm border transition-all duration-300 ${
                isSelected 
                  ? "bg-[var(--color-alienware-cyan)]/10 border-[var(--color-alienware-cyan)] shadow-[0_0_15px_rgba(0,229,255,0.2)]" 
                  : hasSelection 
                    ? "bg-[#1A1A1A] border-white/20 hover:border-white/40" 
                    : "bg-[#0A0A0C] border-white/5 hover:border-white/20 text-gray-500"
              }`}
            >
              <div className="flex justify-between items-center">
                <span className={`font-semibold uppercase tracking-wider ${isSelected || hasSelection ? "text-white" : ""}`}>
                  {cat}
                </span>
                {hasSelection && (
                  <span className="text-xs text-[var(--color-alienware-cyan)] font-bold">Selected</span>
                )}
              </div>
              {hasSelection && (
                <p className="text-sm text-gray-400 mt-2 truncate">
                  {selectedComponents[cat]?.name}
                </p>
              )}
            </button>
          );
        })}

        {/* Live Performance Stats & Compatibility */}
        <div className="mt-8 p-6 glass-panel rounded-lg">
          <h3 className="text-white text-lg font-bold mb-6 font-orbitron text-center">System Specs</h3>
          <div className="flex justify-center mb-6">
            <PerformanceGauge score={score} label="Gaming Grade" />
          </div>
          
          <div className="space-y-4 border-t border-white/10 pt-4 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Est. Wattage:</span>
              <span className="text-white font-bold">{compatibilityReport.totalWattage}W</span>
            </div>
            {compatibilityReport.recommendedPsuWattage > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Recommended PSU:</span>
                <span className="text-white font-bold">{Math.ceil(compatibilityReport.recommendedPsuWattage)}W+</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total Build Price:</span>
              <span className="text-[var(--color-gold)] font-bold font-orbitron text-lg">₹{totalPrice.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Compatibility Errors / Warnings */}
          {(!compatibilityReport.isCompatible || compatibilityReport.warnings.length > 0) && (
            <div className="mt-4 mb-4 text-xs p-3 rounded-sm bg-black/50 border border-white/10">
              {compatibilityReport.errors.map((err, idx) => (
                <div key={idx} className="text-[var(--color-rog-red)] mb-1 font-bold flex items-start gap-1">
                  <span>❌</span> <span>{err}</span>
                </div>
              ))}
              {compatibilityReport.warnings.map((warn, idx) => (
                <div key={idx} className="text-[var(--color-corsair-yellow)] mb-1 flex items-start gap-1">
                  <span>⚠️</span> <span>{warn}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2 mt-2">
            <button 
              disabled={!compatibilityReport.isCompatible || !selectedComponents.CPU || !selectedComponents.Motherboard || isAdded}
              onClick={handleAddToCart}
              className={`flex-1 py-3 font-bold uppercase tracking-widest rounded-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                isAdded 
                  ? "bg-[#22c55e] text-black shadow-[0_0_20px_rgba(34,197,94,0.5)]" 
                  : "bg-[var(--color-alienware-cyan)] text-black hover:bg-white"
              }`}
            >
              {isAdded ? "Added to Cart! Redirecting..." : "Add Setup To Cart"}
            </button>
            <button 
              onClick={handleShareBuild}
              className="w-14 flex items-center justify-center bg-[#151518] hover:bg-white/10 text-white rounded-sm border border-white/20 transition-all duration-300 hover:border-[var(--color-alienware-cyan)] hover:text-[var(--color-alienware-cyan)]"
              title="Copy build to clipboard"
            >
              {isShared ? <Check className="w-5 h-5 text-green-400" /> : <Share2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Right Content: Component Selection */}
      <div className="w-full md:w-2/3 glass-panel rounded-lg p-6 min-h-[500px] border-white/10">
        <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-4">
          Select {activeCategory}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {availableProducts[activeCategory]?.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }}
                onClick={() => setPreviewProduct(product)}
                className={`cursor-pointer bg-[#151518] rounded-sm overflow-hidden border transition-all duration-300 flex flex-col h-full ${
                  selectedComponents[activeCategory]?.id === product.id
                    ? "border-[var(--color-alienware-cyan)] shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                    : "border-white/5 hover:border-white/20"
                }`}
              >
                <div className="relative h-32 w-full bg-black/50 shrink-0">
                  <Image
                    src={getComponentImage(product)}
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-contain p-2"
                  />
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <h4 className="text-sm font-bold text-white line-clamp-2 mb-2">{product.name}</h4>
                  <div className="flex flex-col gap-1 mb-2 text-xs text-gray-400">
                    {product.compatibilityMetadata?.socketType && <span>Socket: {product.compatibilityMetadata.socketType}</span>}
                    {product.compatibilityMetadata?.ramType && <span>RAM: {product.compatibilityMetadata.ramType}</span>}
                    {product.compatibilityMetadata?.wattage && <span>TDP: {product.compatibilityMetadata.wattage}W</span>}
                  </div>
                  <div className="mt-auto">
                    <p className="text-[var(--color-alienware-cyan)] font-orbitron text-sm font-bold mb-3">
                      ₹{((product.pricing?.sellingPrice) || getLegacyPrice(product) || 0).toLocaleString("en-IN")}
                    </p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(activeCategory, product);
                      }}
                      className="w-full py-2 bg-white/5 border border-white/10 hover:bg-[var(--color-alienware-cyan)] hover:text-black hover:border-[var(--color-alienware-cyan)] text-white text-xs font-bold uppercase tracking-wider transition-colors rounded-sm"
                    >
                      {selectedComponents[activeCategory]?.id === product.id ? "Selected" : "Select Product"}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            {(!availableProducts[activeCategory] || availableProducts[activeCategory].length === 0) && (
              <div className="col-span-full py-12 text-center text-gray-500">
                No components available in this category.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Product Preview Modal */}
      <AnimatePresence>
        {previewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setPreviewProduct(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#151518] border border-[var(--color-alienware-cyan)] rounded-lg p-6 max-w-2xl w-full flex flex-col md:flex-row gap-6 shadow-[0_0_30px_rgba(0,229,255,0.2)]"
            >
              <div className="w-full md:w-1/2 h-64 relative bg-black/50 rounded-lg">
                <Image
                  src={getComponentImage(previewProduct)}
                  alt={previewProduct.name}
                  fill
                  unoptimized
                  className="object-contain p-4"
                />
              </div>
              <div className="w-full md:w-1/2 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-white font-orbitron">{previewProduct.name}</h3>
                  <button onClick={() => setPreviewProduct(null)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </div>
                <p className="text-sm text-gray-400 mb-4">{previewProduct.description || "Premium gaming component optimized for maximum performance and reliability."}</p>
                
                <div className="space-y-2 mb-6">
                  {previewProduct.compatibilityMetadata?.socketType && <div className="text-sm text-gray-300"><span className="text-[var(--color-alienware-cyan)]">Socket:</span> {previewProduct.compatibilityMetadata.socketType}</div>}
                  {previewProduct.compatibilityMetadata?.ramType && <div className="text-sm text-gray-300"><span className="text-[var(--color-alienware-cyan)]">RAM Type:</span> {previewProduct.compatibilityMetadata.ramType}</div>}
                  {previewProduct.compatibilityMetadata?.wattage && <div className="text-sm text-gray-300"><span className="text-[var(--color-alienware-cyan)]">Power Draw:</span> {previewProduct.compatibilityMetadata.wattage}W</div>}
                  {(!previewProduct.compatibilityMetadata?.socketType && !previewProduct.compatibilityMetadata?.ramType && !previewProduct.compatibilityMetadata?.wattage) && (
                    <div className="text-sm text-gray-300">Category: {previewProduct.category}</div>
                  )}
                </div>
                
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-2xl font-bold text-[var(--color-gold)] font-orbitron">
                    ₹{((previewProduct.pricing?.sellingPrice) || getLegacyPrice(previewProduct) || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}