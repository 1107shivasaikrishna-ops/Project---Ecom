"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X,
  Package
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AdminProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  cost_price: number;
  stock: number;
  image_url: string | null;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState<Partial<AdminProduct>>({});
  const supabase = createClient();

  const loadProducts = () =>
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

  const applyProducts = ({ data, error }: { data: AdminProduct[] | null; error: unknown }) => {
    if (error) {
      console.error("Error fetching products:", error);
    } else {
      setProducts(data || []);
    }
    setIsLoading(false);
  };

  const fetchProducts = async () => {
    setIsLoading(true);
    applyProducts(await loadProducts());
  };

  useEffect(() => {
    loadProducts().then(applyProducts);
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All Categories" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ["All Categories", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const handleOpenModal = (product?: AdminProduct) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
    } else {
      setEditingProduct(null);
      setFormData({
        name: "",
        brand: "",
        category: "Laptops",
        price: 0,
        cost_price: 0,
        stock: 0,
        image_url: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingProduct) {
        // Update
        const { error } = await supabase
          .from("products")
          .update({
            name: formData.name,
            brand: formData.brand,
            category: formData.category,
            price: Number(formData.price || 0),
            cost_price: Number(formData.cost_price || 0),
            stock: Number(formData.stock || 0),
            image_url: formData.image_url || "",
          })
          .eq("id", editingProduct.id);

        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase
          .from("products")
          .insert([{
            name: formData.name,
            brand: formData.brand,
            category: formData.category,
            price: Number(formData.price || 0),
            cost_price: Number(formData.cost_price || 0),
            stock: Number(formData.stock || 0),
            image_url: formData.image_url || "",
          }]);

        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
      alert("Failed to save. (Check Row Level Security policies!)");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete. (Check Row Level Security policies!)");
      } else {
        fetchProducts();
      }
    }
  };

  return (
    <div className="space-y-6 pb-12 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products Catalog</h1>
          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">Manage {products.length} products, pricing, and inventory</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-[#C8A96B] hover:bg-[#D4AF37] text-[#121212] px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-[#A1A1AA]" />
          <input 
            type="text" 
            placeholder="Search by name or brand..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:text-[#A1A1AA] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-[#C8A96B] transition-colors"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-sm text-gray-900 dark:text-white rounded-md px-3 py-2 outline-none w-full md:w-auto"
          >
            {categories.map((cat, i) => (
              <option key={i} value={cat as string}>{cat as string}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[#1F2023] bg-gray-50 dark:bg-[#0B0B0C]/50">
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Product</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Brand</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Price</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Stock</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[#1F2023]">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-[#A1A1AA]">Loading products...</td>
                </tr>
              ) : filteredProducts.map((product) => (
                <tr key={product.id} className="transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] flex items-center justify-center p-1 shrink-0">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="object-contain w-full h-full" />
                        ) : (
                          <Package className="w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[200px]">{product.name}</p>
                        <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">{product.brand}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                    {"\u20B9"}{Number(product.price).toLocaleString("en-IN")}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${product.stock <= 5 ? 'text-orange-500' : 'text-gray-900 dark:text-white'}`}>
                      {product.stock} Units
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(product)} className="w-8 h-8 rounded-md flex items-center justify-center bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="w-8 h-8 rounded-md flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-[#A1A1AA]">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No products found matching &quot;{searchTerm}&quot;</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-50 dark:bg-[#0B0B0C]/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-200 dark:border-[#1F2023] flex justify-between items-center bg-gray-50 dark:bg-[#0B0B0C] shrink-0">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-widest border-b border-gray-200 dark:border-[#1F2023] pb-2">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Product Name</label>
                      <input 
                        type="text" 
                        value={formData.name || ""}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Brand</label>
                      <input 
                        type="text" 
                        value={formData.brand || ""}
                        onChange={(e) => setFormData({...formData, brand: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Category</label>
                      <input 
                        type="text" 
                        value={formData.category || ""}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Image URL</label>
                      <input 
                        type="text" 
                        value={formData.image_url || ""}
                        onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing & Inventory */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-widest border-b border-gray-200 dark:border-[#1F2023] pb-2">Pricing & Inventory</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Selling Price ({"\u20B9"})</label>
                      <input 
                        type="number" 
                        value={formData.price || 0}
                        onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Cost Price ({"\u20B9"})</label>
                      <input 
                        type="number" 
                        value={formData.cost_price || 0}
                        onChange={(e) => setFormData({...formData, cost_price: Number(e.target.value)})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-[#A1A1AA] mb-1">Stock Quantity</label>
                      <input 
                        type="number" 
                        value={formData.stock || 0}
                        onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                        className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                  </div>
                </div>

              </div>

              <div className="p-6 border-t border-gray-200 dark:border-[#1F2023] bg-gray-50 dark:bg-[#0B0B0C] flex justify-end gap-3 shrink-0">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white bg-gray-100 dark:bg-[#1F2023] hover:bg-[#27272A] rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 text-sm font-medium text-[#121212] bg-[#C8A96B] hover:bg-[#D4AF37] rounded-md transition-colors"
                >
                  Save Product
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}