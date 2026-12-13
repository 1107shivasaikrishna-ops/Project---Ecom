"use client";

import { useState, useEffect } from "react";
import { Plus, Search, MoreHorizontal, Edit, Trash2, X, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

interface GamingSetup {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  price: number;
  stock: number;
}

export default function AdminGamingSetupsPage() {
  const [setups, setSetups] = useState<GamingSetup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSetup, setEditingSetup] = useState<GamingSetup | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState<Partial<GamingSetup>>({});
  const supabase = createClient();

  const loadSetups = () =>
    supabase
      .from("products")
      .select("*")
      .ilike("category", "%Gaming%")
      .order("created_at", { ascending: false });

  const applySetups = ({ data, error }: { data: GamingSetup[] | null; error: unknown }) => {
    if (error) {
      console.error("Error fetching gaming setups:", error);
    } else {
      setSetups(data || []);
    }
    setIsLoading(false);
  };

  const fetchSetups = async () => {
    setIsLoading(true);
    applySetups(await loadSetups());
  };

  useEffect(() => {
    loadSetups().then(applySetups);
  }, []);

  const filteredSetups = setups.filter(s => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (setup?: GamingSetup) => {
    if (setup) {
      setEditingSetup(setup);
      setFormData({ ...setup });
    } else {
      setEditingSetup(null);
      setFormData({
        name: "",
        description: "",
        price: 150000,
        stock: 5,
        category: "Gaming Setups",
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingSetup) {
        // Update
        const { error } = await supabase
          .from("products")
          .update({
            name: formData.name,
            description: formData.description,
            price: formData.price,
            stock: formData.stock,
          })
          .eq("id", editingSetup.id);

        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase
          .from("products")
          .insert([{
            name: formData.name,
            description: formData.description,
            price: formData.price,
            stock: formData.stock,
            category: formData.category,
          }]);

        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchSetups();
    } catch (err) {
      console.error("Error saving setup:", err);
      alert("Failed to save. (Check Row Level Security policies!)");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this gaming setup?")) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        console.error("Error deleting setup:", error);
        alert("Failed to delete. (Check Row Level Security policies!)");
      } else {
        fetchSetups();
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white font-orbitron tracking-wider">GAMING SETUPS</h1>
          <p className="text-[#A1A1AA] text-sm mt-1">Manage premium gaming ecosystems and custom builds</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-[#C8A96B] hover:bg-[#D4AF37] text-[#121212] px-4 py-2 rounded-md font-bold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Setup
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#111214] p-4 rounded-xl border border-[#1F2023]">
        <div className="relative w-full md:w-96 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input 
            type="text" 
            placeholder="Search gaming setups..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0B0B0C] border border-[#1F2023] text-sm text-white placeholder:text-[#A1A1AA] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-[#C8A96B] transition-colors"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-[#111214] border border-[#1F2023] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#1F2023] bg-[#0B0B0C]/50">
                <th className="px-6 py-4 text-xs font-medium text-[#A1A1AA]">Setup Name</th>
                <th className="px-6 py-4 text-xs font-medium text-[#A1A1AA]">Description</th>
                <th className="px-6 py-4 text-xs font-medium text-[#A1A1AA]">Price</th>
                <th className="px-6 py-4 text-xs font-medium text-[#A1A1AA]">Stock</th>
                <th className="px-6 py-4 text-xs font-medium text-[#A1A1AA] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2023]">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#A1A1AA]">Loading setups...</td>
                </tr>
              ) : filteredSetups.map((setup) => (
                <tr key={setup.id} className="hover:bg-[#1F2023]/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-[#0B0B0C] border border-[#1F2023] flex items-center justify-center p-1 shrink-0 text-[#C8A96B]">
                        <Monitor className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white truncate max-w-[200px]">{setup.name}</p>
                        <p className="text-xs text-[#A1A1AA]">{setup.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#A1A1AA] truncate max-w-[250px]">
                    {setup.description || "Premium custom built ecosystem."}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-white">
                    ₹{Number(setup.price).toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                      {setup.stock} In Stock
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(setup)} className="w-8 h-8 rounded-md flex items-center justify-center bg-[#1F2023] text-[#A1A1AA] hover:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(setup.id)} className="w-8 h-8 rounded-md flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && filteredSetups.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#A1A1AA]">
                    <Monitor className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No gaming setups found matching &quot;{searchTerm}&quot;</p>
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
              className="absolute inset-0 bg-[#0B0B0C]/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#111214] border border-[#1F2023] shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-[#1F2023] flex justify-between items-center bg-[#0B0B0C] shrink-0">
                <h2 className="text-lg font-bold text-white font-orbitron">{editingSetup ? 'EDIT SETUP' : 'NEW GAMING SETUP'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#1F2023] text-[#A1A1AA] hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Setup Name</label>
                    <input 
                      type="text" 
                      value={formData.name || ""}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-[#0B0B0C] border border-[#1F2023] text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Description (Specs / Theme)</label>
                    <textarea 
                      value={formData.description || ""}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={3}
                      className="w-full bg-[#0B0B0C] border border-[#1F2023] text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Price (₹)</label>
                      <input 
                        type="number" 
                        value={formData.price || 0}
                        onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                        className="w-full bg-[#0B0B0C] border border-[#1F2023] text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Stock</label>
                      <input 
                        type="number" 
                        value={formData.stock || 0}
                        onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                        className="w-full bg-[#0B0B0C] border border-[#1F2023] text-white rounded-md px-3 py-2 text-sm focus:border-[#C8A96B] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-[#1F2023] bg-[#0B0B0C] flex justify-end gap-3 shrink-0">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#1F2023] hover:bg-[#27272A] rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 text-sm font-medium text-[#121212] bg-[#C8A96B] hover:bg-[#D4AF37] rounded-md transition-colors font-bold"
                >
                  Save Setup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}