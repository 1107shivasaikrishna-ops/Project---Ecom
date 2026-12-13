"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Star,
  Filter,
} from "lucide-react";
import { allProducts, Product } from "@/lib/products";

function CompareToggle({ productId }: { productId: string | number }) {
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
    setIsChecked(list.includes(String(productId)));

    const handleUpdate = () => {
      const currentList = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
      setIsChecked(currentList.includes(String(productId)));
    };
    window.addEventListener("sc_compare_changed", handleUpdate);
    return () => window.removeEventListener("sc_compare_changed", handleUpdate);
  }, [productId]);

  const handleToggle = () => {
    let list = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
    const idStr = String(productId);
    if (list.includes(idStr)) {
      list = list.filter((id: string) => id !== idStr);
      localStorage.setItem("sc_compare_list", JSON.stringify(list));
      window.dispatchEvent(new Event("sc_compare_changed"));
    } else {
      if (list.length >= 3) {
        alert("You can compare up to 3 products at a time.");
        return;
      }
      list.push(idStr);
      localStorage.setItem("sc_compare_list", JSON.stringify(list));
      window.dispatchEvent(new Event("sc_compare_changed"));
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`text-[10px] font-inter font-bold uppercase tracking-wider px-2 py-1 rounded border transition-colors flex items-center gap-1 ${
        isChecked
          ? "bg-[var(--color-gold)] border-[var(--color-gold)] text-black"
          : "bg-transparent border-white/20 text-gray-400 hover:text-white hover:border-white"
      }`}
    >
      {isChecked ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}

function ProductCard({ product }: { product: Product }) {
  const displayPrice = product.price;

  return (
    <div 
      className="group relative bg-[#1A1A1A] border border-white/5 hover:border-[var(--color-gold)] transition-colors overflow-hidden flex flex-col"
    >
      <Link 
        href={`/products/${product.id}`}
        className="relative bg-[#121212] border-white/5 flex items-center justify-center p-6 w-full h-56 border-b"
      >
        <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105">
          <Image
            alt={product.name}
            src={product.image || "/ease-1000.png"}
            fill
            sizes="(max-width: 768px) 300px, 400px"
            className="object-contain filter drop-shadow-md"
          />
        </div>
      </Link>

      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3 h-3 ${i < Math.floor(product.rating || 5) ? 'fill-[var(--color-gold)] text-[var(--color-gold)]' : 'fill-gray-700 text-gray-700'}`}
            />
          ))}
          <span className="text-[10px] text-gray-500 ml-2 font-source-sans font-bold">
            ({product.reviews || 0})
          </span>
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="text-lg md:text-xl font-playfair font-bold text-white mb-1 group-hover:text-[var(--color-gold)] transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <p className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-4">
          {product.brand || "Generic"} • {product.category || "Uncategorized"}
        </p>

        <div className="mt-auto flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div className="text-xl font-playfair font-bold text-[var(--color-gold)]">
              {displayPrice}
            </div>
            <CompareToggle productId={product.id} />
          </div>
          <Link 
            href={`/products/${product.id}`}
            className="w-full md:w-auto px-6 py-2.5 bg-transparent border border-white/20 text-white font-inter text-xs font-bold uppercase tracking-widest text-center hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors rounded-sm"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

function CompareBar() {
  const [compareList, setCompareList] = useState<string[]>([]);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
    setCompareList(list);

    const handleUpdate = () => {
      const currentList = JSON.parse(localStorage.getItem("sc_compare_list") || "[]");
      setCompareList(currentList);
    };
    window.addEventListener("sc_compare_changed", handleUpdate);
    return () => window.removeEventListener("sc_compare_changed", handleUpdate);
  }, []);

  const handleClear = () => {
    localStorage.removeItem("sc_compare_list");
    window.dispatchEvent(new Event("sc_compare_changed"));
  };

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1A1A1A]/90 border border-[var(--color-gold)]/40 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-6 max-w-md w-full backdrop-blur-md">
      <div className="flex-1">
        <h4 className="text-xs font-inter font-bold uppercase tracking-wider text-white">Compare Products</h4>
        <p className="text-[10px] text-gray-400 font-source-sans">{compareList.length} of 3 selected</p>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={handleClear}
          className="text-[10px] font-inter font-bold uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
        >
          Clear All
        </button>
        <Link
          href="/compare"
          className="px-4 py-2 bg-[var(--color-gold)] text-black text-xs font-inter font-bold uppercase tracking-wider hover:bg-white transition-all rounded"
        >
          Compare Now
        </Link>
      </div>
    </div>
  );
}

function ProductsContent() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  // Filter state
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Extract unique categories and brands for the sidebar dynamically
  const categories = useMemo(() => {
    const cats = new Set(allProducts.map(p => p.category).filter(Boolean));
    return Array.from(cats) as string[];
  }, []);

  const brands = useMemo(() => {
    const relevantProducts = selectedCategories.length > 0 
      ? allProducts.filter(p => p.category && selectedCategories.includes(p.category))
      : allProducts;
    const brs = new Set(relevantProducts.map(p => p.brand).filter(Boolean));
    return Array.from(brs) as string[];
  }, [selectedCategories]);

  useEffect(() => {
    if (categoryParam) {
      // eslint-disable-next-line
      setSelectedCategories([categoryParam]);
    }
  }, [categoryParam]);

  const router = useRouter();

  const handleCategoryToggle = (category: string) => {
    if (category === "Gaming Setups") {
      router.push("/gaming");
      return;
    }
    setSelectedCategories(prev => 
      prev.includes(category) ? [] : [category]
    );
  };

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSearchQuery("");
  };

  const filteredProducts = useMemo(() => {
    return allProducts.filter(product => {
      // Search
      if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Category
      if (selectedCategories.length > 0 && (!product.category || !selectedCategories.includes(product.category))) {
        return false;
      }
      // Brand
      if (selectedBrands.length > 0 && (!product.brand || !selectedBrands.includes(product.brand))) {
        return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategories, selectedBrands]);

  const getBackgroundImage = (category: string | undefined) => {
    switch (category) {
      case "Currency Counters": return "/images/bg-currency-counters.png";
      case "Laptops": return "/images/bg-laptops.png";
      case "PCs": return "/images/bg-pcs.png";
      case "CCTV": return "/images/bg-cctv.png";
      case "Accessories": return "/images/bg-accessories.png";
      case "Printers": return "/images/bg-printers.png";
      default: return "";
    }
  };

  const bgImage = selectedCategories.length === 1 ? getBackgroundImage(selectedCategories[0]) : "";

  return (
    <div className="bg-[#121212] min-h-screen text-white pt-24 pb-20 relative transition-colors duration-1000">
      {bgImage ? (
        <>
          <div 
            className={`fixed inset-0 w-full h-full z-0 bg-cover bg-center pointer-events-none ${selectedCategories[0] === 'PCs' ? 'opacity-60 brightness-125' : 'opacity-30'}`}
            style={{ backgroundImage: `url('${bgImage}')` }}
          />
          <div className={`fixed inset-0 w-full h-full z-0 pointer-events-none ${selectedCategories[0] === 'PCs' ? 'bg-black/30' : 'bg-black/40'}`} />
        </>
      ) : (
        <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-[#1A1A1A] to-transparent pointer-events-none z-0 transition-opacity duration-1000"></div>
      )}

      <div className="max-w-[1400px] mx-auto px-6 relative z-10">
        
        {/* Header */}
        <div className="mb-12 border-b border-white/10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-inter font-bold text-[var(--color-gold)] uppercase tracking-widest mb-3">
              Catalog
            </p>
            <h1 className="text-4xl md:text-5xl font-playfair font-bold text-white">
              Enterprise Solutions
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 border border-white/20 text-xs font-inter font-bold uppercase tracking-widest rounded-sm"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-10 items-start">
          
          {/* Filters Top Bar */}
          <div className={`w-full space-y-6 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-white/10 p-3.5 pl-10 rounded-sm text-sm outline-none focus:border-[var(--color-gold)] text-white font-source-sans transition-colors"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            </div>

            <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-sm relative overflow-hidden">
              <div className="absolute inset-0 z-0 pointer-events-none opacity-10 bg-gradient-to-r from-white/5 to-transparent">
              </div>

              <div className="relative z-10 flex items-center justify-between mb-6">
                <h3 className="text-sm font-playfair font-bold text-white uppercase tracking-widest">Filters</h3>
                {(selectedCategories.length > 0 || selectedBrands.length > 0 || searchQuery) && (
                  <button onClick={clearFilters} className="text-[10px] font-inter text-gray-400 hover:text-[var(--color-gold)] uppercase tracking-widest transition-colors">
                    Clear
                  </button>
                )}
              </div>

              <div className="relative z-10 flex flex-col md:flex-row gap-8">

              {/* Categories Filter */}
              <div className="flex-1">
                <h4 className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-4 border-b border-white/5 pb-2">Category</h4>
                <div className="flex flex-wrap gap-6">
                  {categories.map((cat) => (
                    <label key={cat} onClick={() => handleCategoryToggle(cat)} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${selectedCategories.includes(cat) ? 'bg-[var(--color-gold)] border-[var(--color-gold)]' : 'border-gray-600 group-hover:border-gray-400'}`}>
                        {selectedCategories.includes(cat) && <div className="w-2 h-2 bg-[#121212] rounded-sm" />}
                      </div>
                      <span className={`text-sm font-source-sans transition-colors ${selectedCategories.includes(cat) ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>
                        {cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brands Filter */}
              <div className="flex-1">
                <h4 className="text-[10px] font-inter font-bold text-gray-500 uppercase tracking-widest mb-4 border-b border-white/5 pb-2">Brand</h4>
                <div className="flex flex-wrap gap-6">
                  {brands.map((brand) => (
                    <label key={brand} onClick={() => handleBrandToggle(brand)} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${selectedBrands.includes(brand) ? 'bg-[var(--color-gold)] border-[var(--color-gold)]' : 'border-gray-600 group-hover:border-gray-400'}`}>
                        {selectedBrands.includes(brand) && <div className="w-2 h-2 bg-[#121212] rounded-sm" />}
                      </div>
                      <span className={`text-sm font-source-sans transition-colors ${selectedBrands.includes(brand) ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>
                        {brand}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </div>
          </div>

          {/* Product Grid */}
          <div className="flex-grow w-full">
            <div className="mb-6 text-sm text-gray-400 font-source-sans">
              Showing <span className="text-white font-bold">{filteredProducts.length}</span> results
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-[#1A1A1A] border border-white/5 p-16 text-center rounded-sm">
                <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h3 className="text-2xl font-playfair font-bold text-white mb-2">No products found</h3>
                <p className="text-gray-400 text-sm font-source-sans">Try adjusting your filters or search query.</p>
                <button 
                  onClick={clearFilters}
                  className="mt-6 px-6 py-2.5 bg-transparent border border-white/20 text-white font-inter text-xs font-bold uppercase tracking-widest hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors rounded-sm"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <CompareBar />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div>
      <Suspense fallback={
        <div className="min-h-screen bg-[#121212] flex justify-center items-center">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-[var(--color-gold)] rounded-full animate-spin"></div>
        </div>
      }>
        <ProductsContent />
      </Suspense>
    </div>
  );
}

