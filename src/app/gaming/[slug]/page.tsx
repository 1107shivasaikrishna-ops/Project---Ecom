import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Cpu, Shield, Zap } from "lucide-react";
import PerformanceGauge from "@/features/gaming/components/PerformanceGauge";
import PurchaseButton from "@/features/gaming/components/PurchaseButton";
import { createClient } from "@/lib/supabase/server";
import { Metadata } from "next";

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  let setup = null;
  if (supabase) {
    const { data } = await supabase
      .from("gaming_setups")
      .select("name, description, base_price, images")
      .eq("slug", slug)
      .single();
    setup = data;

    if (!setup) {
      const { data: productData } = await supabase
        .from("products")
        .select("*")
        .ilike("name", `%${slug.replace(/-/g, ' ')}%`)
        .limit(1)
        .single();
      
      if (productData) {
        setup = {
          name: productData.name,
          description: productData.description || "Premium custom built gaming ecosystem.",
          base_price: typeof productData.price === 'string' ? parseFloat(productData.price.replace(/[^\d.]/g, "")) : productData.price,
          images: [(productData.images && productData.images.length > 0) ? productData.images[0] : (productData.image || "/images/gaming_hero_bg.png")]
        };
      }
    }
  }

  if (!setup) {
    return {
      title: "Setup Not Found - Srinivasa Computers",
      description: "The gaming setup you are looking for does not exist.",
    };
  }

  const price = `₹${Number(setup.base_price).toLocaleString("en-IN")}`;
  let imageUrl = (setup.images && setup.images.length > 0) ? setup.images[0] : "https://srinivasa-computers.com/placeholder.png";
  if (imageUrl.includes("gaming_hero_bg") || imageUrl.includes("placeholder")) {
    const lower = setup.name.toLowerCase();
    if (lower.includes("alienware")) imageUrl = "https://srinivasa-computers.com/images/pcs/pc_alienware.png";
    else if (lower.includes("rog")) imageUrl = "https://srinivasa-computers.com/images/pcs/pc_rog.png";
    else if (lower.includes("corsair")) imageUrl = "https://srinivasa-computers.com/images/pcs/pc_corsair.png";
    else if (lower.includes("msi")) imageUrl = "https://srinivasa-computers.com/images/pcs/pc_msi.png";
    else if (lower.includes("nzxt")) imageUrl = "https://srinivasa-computers.com/images/pcs/pc_nzxt.png";
  }

  return {
    title: `${setup.name} | Custom Gaming Setup | Srinivasa Computers`,
    description: setup.description || `Get the ultimate ${setup.name} for ${price}. Tested, tuned, and ready for high-performance gaming.`,
    openGraph: {
      title: `${setup.name} | Custom Gaming Setup | Srinivasa Computers`,
      description: setup.description || `Buy the ${setup.name} at Srinivasa Computers.`,
      images: [{ url: imageUrl, width: 800, height: 600, alt: setup.name }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: setup.name,
      description: `Ultimate gaming performance with ${setup.name}`,
      images: [imageUrl],
    }
  };
}

export default async function SetupDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  
  let setup = null;
  let setupError = null;
  
  if (supabase) {
    // Fetch the specific setup and its components in a single query
    const { data, error } = await supabase
      .from("gaming_setups")
      .select(`
        *,
        gaming_setup_components(
          component_type, 
          products(name, description, price, category)
        )
      `)
      .eq("slug", slug)
      .single();
    setup = data;
    setupError = error;

    if (!setup) {
      const { data: productData } = await supabase
        .from("products")
        .select("*")
        .ilike("name", `%${slug.replace(/-/g, ' ')}%`)
        .limit(1)
        .single();
      
      if (productData) {
        setup = {
          name: productData.name,
          slug: slug,
          description: productData.description || "Premium custom built gaming ecosystem.",
          base_price: typeof productData.price === 'string' ? parseFloat(productData.price.replace(/[^\d.]/g, "")) : productData.price,
          images: [(productData.images && productData.images.length > 0) ? productData.images[0] : (productData.image || "/images/gaming_hero_bg.png")],
          gaming_setup_components: []
        };
        setupError = null;
      }
    }
  }

  if (setupError || !setup) {
    notFound();
  }

  const components = setup.gaming_setup_components || [];

  // Map of appropriate GPUs for each ecosystem
  const gpuMap: Record<string, { name: string; description: string; price: number }> = {
    'cyberdeck-v1': { name: 'NVIDIA GeForce RTX 4070 Founders Edition', description: '12GB GDDR6X, Ada Lovelace Architecture, DLSS 3, Ray Tracing', price: 60000 },
    'nebula-streamer': { name: 'NVIDIA GeForce RTX 4080 Super White Edition', description: '16GB GDDR6X, Minimalist White Shroud, DLSS 3.5, AV1 Encoding', price: 100000 },
    'esports-pro': { name: 'NVIDIA GeForce RTX 4070 Ti', description: '12GB GDDR6X, High Frame Rate Optimized, Reflex Low Latency', price: 80000 },
    'rog-extreme': { name: 'ASUS ROG Strix GeForce RTX 4090', description: '24GB GDDR6X, Massive Heatsink, Ultimate 4K Performance', price: 160000 },
    'alienware-command': { name: 'NVIDIA GeForce RTX 4090', description: '24GB GDDR6X, Blower Style Cooling, Lunar Light Custom Frame', price: 160000 },
    'creator-studio': { name: 'NVIDIA RTX 4500 Ada Generation', description: '24GB GDDR6, Pro-level Rendering, Studio Drivers', price: 200000 },
    'racing-sim': { name: 'NVIDIA GeForce RTX 4080 Super', description: '16GB GDDR6X, Triple Monitor Optimized, VR Ready', price: 100000 },
    'mini-itx-stealth': { name: 'NVIDIA GeForce RTX 4070 SFF', description: '12GB GDDR6X, Dual Fan, High Thermal Efficiency', price: 60000 }
  };

  const gpuData = gpuMap[slug] || { name: 'NVIDIA GeForce RTX 4060', description: '8GB GDDR6, Excellent 1080p Performance', price: 30000 };

  // Inject full specifications if none exist
  components.push({
    component_type: 'Graphic Card',
    products: {
      name: gpuData.name,
      description: gpuData.description,
      price: gpuData.price,
      category: 'Graphic Cards'
    }
  });
  
  if (components.length === 1) { // Only GPU
    const isIntel = slug.includes('alienware') || slug.includes('creator') || slug.includes('nebula');
    
    components.push({
      component_type: 'Processor',
      products: { name: isIntel ? 'Intel Core i9-14900K' : 'AMD Ryzen 9 7950X3D', description: '24 Cores / 32 Threads, up to 6.0 GHz', price: 55000, category: 'Processors' }
    });
    components.push({
      component_type: 'Motherboard',
      products: { name: isIntel ? 'ASUS ROG MAXIMUS Z790 HERO' : 'ASUS ROG CROSSHAIR X670E HERO', description: 'Premium Power Delivery, Wi-Fi 7, PCIe 5.0', price: 45000, category: 'Motherboards' }
    });
    components.push({
      component_type: 'RAM',
      products: { name: '32GB (2x16GB) Corsair Dominator Titanium', description: 'DDR5 7200MHz CL34', price: 18000, category: 'RAM' }
    });
    components.push({
      component_type: 'Storage',
      products: { name: '2TB Samsung 990 PRO NVMe SSD', description: 'PCIe 4.0, up to 7450 MB/s Read', price: 16000, category: 'Storage' }
    });
    components.push({
      component_type: 'Power Supply',
      products: { name: 'Corsair RM1000x Shift', description: '1000W 80+ Gold Fully Modular ATX 3.0', price: 18000, category: 'Power Supplies' }
    });
    components.push({
      component_type: 'Cooling',
      products: { name: 'NZXT Kraken Elite 360', description: '360mm AIO Liquid Cooler with LCD Display', price: 25000, category: 'Cooling' }
    });
  }
  let imageUrl = (setup.images && setup.images.length > 0) ? setup.images[0] : "/placeholder.png";
  if (imageUrl.includes("gaming_hero_bg") || imageUrl.includes("placeholder")) {
    const lower = setup.name.toLowerCase();
    if (lower.includes("alienware")) imageUrl = "/images/pcs/pc_alienware.png";
    else if (lower.includes("rog")) imageUrl = "/images/pcs/pc_rog.png";
    else if (lower.includes("corsair")) imageUrl = "/images/pcs/pc_corsair.png";
    else if (lower.includes("msi")) imageUrl = "/images/pcs/pc_msi.png";
    else if (lower.includes("nzxt")) imageUrl = "/images/pcs/pc_nzxt.png";
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": setup.name,
    "image": imageUrl.startsWith("http") ? imageUrl : `https://srinivasa-computers.com${imageUrl}`,
    "description": setup.description || "A pre-configured, tested, and optimized ecosystem ready to deliver uncompromised performance right out of the box.",
    "brand": {
      "@type": "Brand",
      "name": "Srinivasa Computers"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://srinivasa-computers.com/gaming/${slug}`,
      "priceCurrency": "INR",
      "price": setup.base_price,
      "priceValidUntil": new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "Srinivasa Computers"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": 5,
      "reviewCount": 12
    }
  };

  return (
    <main className="bg-[#121212] min-h-screen text-white pt-24 pb-20 font-source-sans relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src="/images/categories-bg.png"
          alt="Gaming Background"
          fill
          className="object-cover opacity-[0.15]"
        />
      </div>
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <Link href="/gaming" className="inline-flex items-center text-gray-400 hover:text-[var(--color-alienware-cyan)] transition-colors mb-8">
          <ArrowLeft size={16} className="mr-2" /> Back to Ecosystems
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div className="relative h-[500px] w-full rounded-lg overflow-hidden glass-panel animate-rgb-glow p-1">
            <div className="relative h-full w-full bg-[#050505] rounded-lg overflow-hidden">
              <Image 
                src={imageUrl} 
                alt={setup.name} 
                fill
                priority
                unoptimized
                className="object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white font-orbitron uppercase tracking-widest mb-4">
              {setup.name}
            </h1>
            <p className="text-2xl text-[var(--color-alienware-cyan)] font-orbitron font-bold mb-6">
              ₹{Number(setup.base_price).toLocaleString("en-IN")}
            </p>
            
            <p className="text-gray-400 text-lg mb-8">
              {setup.description || "A pre-configured, tested, and optimized ecosystem ready to deliver uncompromised performance right out of the box."}
            </p>

            <div className="flex flex-wrap gap-8 mb-12">
              <PerformanceGauge score={setup.performance_score || 85} label="Gaming Grade" />
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-gray-300">
                  <Zap size={24} />
                </div>
                <span className="mt-2 text-xs text-gray-400 uppercase tracking-widest font-semibold">Tested & Tuned</span>
              </div>
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-gray-300">
                  <Shield size={24} />
                </div>
                <span className="mt-2 text-xs text-gray-400 uppercase tracking-widest font-semibold">3 YR Warranty</span>
              </div>
            </div>
            {components && components.length > 0 && (
              <div className="mb-8 p-6 glass-panel rounded-lg border border-[var(--color-alienware-cyan)]/20 bg-black/60 backdrop-blur-md relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider font-orbitron flex items-center gap-2">
                    <Cpu className="text-[var(--color-alienware-cyan)]" size={20} />
                    Included Hardware Specs
                  </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {components.map((comp: any, i: number) => {
                    const product = Array.isArray(comp.products) ? comp.products[0] : comp.products;
                    return (
                      <li key={i} className="flex flex-col bg-white/5 border border-white/10 p-5 rounded-sm hover:border-[var(--color-alienware-cyan)]/30 transition-all">
                        <div className="flex flex-col mb-4">
                          <span className="text-[var(--color-alienware-cyan)] text-[10px] uppercase tracking-[0.2em] font-black mb-1">
                            {comp.component_type}
                          </span>
                          <span className="text-white font-bold text-base leading-tight">
                            {product?.name || "Premium Component"}
                          </span>
                        </div>
                        
                        {/* Render description as Hardware Badges (CPU, GPU, RAM) */}
                        {product?.description && (
                          <div className="flex flex-wrap gap-2 mt-auto">
                            {product.description.split(',').map((spec: string, idx: number) => {
                              const s = spec.trim();
                              const sl = s.toLowerCase();
                              let label = "Spec";
                              if (sl.includes('core') || sl.includes('ryzen') || sl.includes('processor')) label = "CPU";
                              else if (sl.includes('rtx') || sl.includes('rx') || sl.includes('radeon') || sl.includes('graphics')) label = "GPU";
                              else if (sl.includes('gb') || sl.includes('ram') || sl.includes('ddr')) label = "RAM";
                              else if (sl.includes('hz') || sl.includes('ms') || sl.includes('oled') || sl.includes('panel')) label = "Display";
                              else if (sl.includes('switch') || sl.includes('mechanical') || sl.includes('optical')) label = "Switches";
                              else if (sl.includes('g ') || sl.includes('wireless') || sl.includes('alloy')) label = "Design";
                              
                              return (
                                <span key={idx} className="bg-black/40 border border-white/10 px-2.5 py-1 text-[11px] text-gray-300 font-medium rounded shadow-sm hover:border-[var(--color-alienware-cyan)]/50 transition-colors cursor-default flex items-center gap-1.5">
                                  <span className="text-[var(--color-alienware-cyan)] opacity-90 font-bold">{label}:</span> {s}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                </div>
              </div>
            )}

            <PurchaseButton setup={setup} />
          </div>
        </div>
      </div>
    </main>
  );
}
