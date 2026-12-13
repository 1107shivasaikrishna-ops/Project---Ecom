"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Order } from "@/types/schema";
import { adaptOrder } from "@/lib/adapters";
import { Search, Filter, Loader2, MoreHorizontal, FileText, CheckCircle, Eye, X, Package, Navigation } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";

const LocationMap = dynamic(() => import("@/components/checkout/LocationMap"), { ssr: false });

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const supabase = createClient();

  const handleAcceptPayment = async (orderId: string) => {
    // Update order status in Supabase
    const { error } = await supabase
      .from("orders")
      .update({ status: "Processing" })
      .eq("id", orderId);
      
    if (error) {
      alert("Failed to update order status.");
      console.error(error);
      return;
    }
    
    // Update local state
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: "Processing" } : o));
  };

  useEffect(() => {
    async function fetchOrders() {
      const { data: dbProducts } = await supabase.from("products").select("id, name");

      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*), customers(*)")
        .order("created_at", { ascending: false });
        
      if (data) {
        setOrders(data.map(order => adaptOrder(order, dbProducts || [])));
      }
      setLoading(false);
      
      // Auto-approve if query param is present
      const params = new URLSearchParams(window.location.search);
      const approveId = params.get("approve");
      if (approveId) {
        handleAcceptPayment(approveId);
        // Remove param from URL to prevent infinite approval loop on refresh
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: Order["orderStatus"]) => {
    // Update order status in Supabase
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);
      
    if (error) {
      alert("Failed to update order status.");
      console.error(error);
      return;
    }
    
    // Update local state
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: newStatus } : o));
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: Order["orderStatus"]) => {
    switch(status) {
      case "Delivered": return "bg-[#22C55E]/10 text-[#22C55E]";
      case "Shipped": return "bg-blue-500/10 text-blue-500";
      case "Processing": return "bg-purple-500/10 text-purple-500";
      case "Pending": return "bg-orange-500/10 text-orange-500";
      case "Cancelled": return "bg-red-500/10 text-red-500";
      default: return "bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA]";
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#C8A96B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">Manage and track all {orders.length} store orders</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-[#A1A1AA]" />
          <input 
            type="text" 
            placeholder="Search by Order ID or Customer..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:text-[#A1A1AA] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-[#C8A96B] transition-colors"
          />
        </div>
        <button className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-gray-900 dark:text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 hover:bg-gray-100 dark:bg-[#1F2023] transition-colors">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[#1F2023] bg-gray-50 dark:bg-[#0B0B0C]/50">
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Order ID</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Date</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Customer</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Total</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Payment</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Status</th>
                <th className="px-4 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[#1F2023]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#C8A96B]/8 transition-colors group">
                  <td className="px-4 py-4">
                    <span className="text-sm font-bold text-gray-900 dark:text-white uppercase">#{order.id.substring(0, 8)}</span>
                    <p className="text-xs text-gray-400 dark:text-[#71717A] mt-0.5">{order.totalItems} items</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">
                    {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{order.customer.name}</p>
                    <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{order.shipping.city}, {order.shipping.state}</p>
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-gray-900 dark:text-white">{"\u20B9"}{order.pricing.totalAmount.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${order.payment.status === 'Paid' ? 'bg-[#22C55E]' : 'bg-orange-500'}`}></div>
                      {order.payment.method}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as Order["orderStatus"])}
                      className={`outline-none cursor-pointer px-2 py-1 rounded-full text-xs font-medium text-gray-900 dark:text-white border border-transparent hover:border-[#3F3F46] focus:border-[#C8A96B] transition-colors ${getStatusColor(order.orderStatus)}`}
                    >
                      <option value="Pending" className="bg-white dark:bg-[#111214] text-gray-900 dark:text-white">Pending</option>
                      <option value="Processing" className="bg-white dark:bg-[#111214] text-gray-900 dark:text-white">Processing</option>
                      <option value="Shipped" className="bg-white dark:bg-[#111214] text-gray-900 dark:text-white">Shipped</option>
                      <option value="Delivered" className="bg-white dark:bg-[#111214] text-gray-900 dark:text-white">Delivered</option>
                      <option value="Cancelled" className="bg-white dark:bg-[#111214] text-gray-900 dark:text-white">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {order.orderStatus === "Pending" && order.payment.method === "UPI" && (
                        <button 
                          onClick={() => handleAcceptPayment(order.id)}
                          className="bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
                          title="Accept WhatsApp Payment"
                        >
                          <CheckCircle className="w-3 h-3" /> Accept
                        </button>
                      )}
                      <a 
                        href={`/api/orders/${order.id}/invoice`}
                        target="_blank"
                        className="w-8 h-8 rounded-md inline-flex items-center justify-center bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors"
                        title="Download GST Invoice"
                      >
                        <FileText className="w-4 h-4" />
                      </a>
                      <a 
                        href={`/api/orders/${order.id}/shipping-label`}
                        target="_blank"
                        className="w-8 h-8 rounded-md inline-flex items-center justify-center bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-colors"
                        title="Download Shipping Label"
                      >
                        <Package className="w-4 h-4" />
                      </a>
                      <button 
                        onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }}
                        className="w-8 h-8 rounded-md inline-flex items-center justify-center bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors"
                        title="View Order Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-[#A1A1AA]">No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedOrder && (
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
              className="relative w-full max-w-2xl bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-200 dark:border-[#1F2023] flex justify-between items-center bg-gray-50 dark:bg-[#0B0B0C] shrink-0">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Details</h2>
                  <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">#{selectedOrder.id.substring(0, 8).toUpperCase()} • {selectedOrder.customer.name}</p>
                  <div className="flex gap-2 mt-2">
                    <a
                      href={`/api/orders/${selectedOrder.id}/invoice`}
                      target="_blank"
                      className="px-2.5 py-1 bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" /> GST Invoice
                    </a>
                    <a
                      href={`/api/orders/${selectedOrder.id}/shipping-label`}
                      target="_blank"
                      className="px-2.5 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                    >
                      <Package className="w-3.5 h-3.5" /> Shipping Label
                    </a>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto bg-white dark:bg-[#111214]">
                <div className="space-y-6">
                  
                  {/* Address & Payment Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] rounded-lg p-4">
                      <p className="text-xs font-bold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-widest mb-2">Shipping Details</p>
                      <p className="text-sm text-gray-900 dark:text-white">{selectedOrder.customer.name}</p>
                      <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">{selectedOrder.shipping.address}</p>
                      <p className="text-sm text-gray-500 dark:text-[#A1A1AA]">{selectedOrder.shipping.city}, {selectedOrder.shipping.state} {selectedOrder.shipping.pincode}</p>
                      <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-2">📞 {selectedOrder.customer.phone}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] rounded-lg p-4">
                      <p className="text-xs font-bold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-widest mb-2">Payment Details</p>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">Method</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{selectedOrder.payment.method}</span>
                      </div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">Status</span>
                        <span className={`text-sm font-medium ${selectedOrder.payment.status === 'Paid' ? 'text-[#22C55E]' : 'text-orange-500'}`}>{selectedOrder.payment.status}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-200 dark:border-[#1F2023]">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">Total Paid</span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{"\u20B9"}{selectedOrder.pricing.totalAmount.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer GPS Location */}
                  {selectedOrder.shipping.latitude && selectedOrder.shipping.longitude && (
                    <div className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] rounded-lg p-4 mt-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Navigation className="w-4 h-4 text-[#C8A96B]" />
                        <span className="text-xs font-bold text-gray-500 dark:text-[#A1A1AA] uppercase tracking-widest">Customer Location</span>
                      </div>
                      <LocationMap 
                        lat={selectedOrder.shipping.latitude} 
                        lng={selectedOrder.shipping.longitude} 
                        address={selectedOrder.shipping.address} 
                      />
                      <p className="text-xs text-gray-400 dark:text-[#71717A] mt-2 text-center">
                        📍 Lat: {selectedOrder.shipping.latitude.toFixed(6)}, Lng: {selectedOrder.shipping.longitude.toFixed(6)}
                      </p>
                    </div>
                  )}

                  {/* Products List */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Ordered Items ({selectedOrder.totalItems})</h3>
                    <div className="space-y-3">
                      {selectedOrder.products.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-md bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] flex items-center justify-center p-1 shrink-0">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="object-contain w-full h-full" />
                              ) : (
                                <Package className="w-6 h-6 text-gray-500 dark:text-[#A1A1AA]" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.name}</p>
                              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-0.5">{item.quantity} x {"\u20B9"}{item.price.toLocaleString("en-IN")}</p>
                            </div>
                          </div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white shrink-0">{"\u20B9"}{item.subtotal.toLocaleString("en-IN")}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
