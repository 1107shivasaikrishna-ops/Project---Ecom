"use client";

import { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { Order } from "@/types/schema";
import { adaptOrder } from "@/lib/adapters";
import { Search, Loader2, User, Mail, Phone, MapPin, Eye, X, Package } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CustomersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Order["customer"] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchOrders() {
      const { data: dbProducts } = await supabase.from("products").select("id, name");

      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*), customers(*)");
        
      if (data) {
        setOrders(data.map(order => adaptOrder(order, dbProducts || [])));
      }
      setLoading(false);
    }
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uniqueCustomers = useMemo(() => {
    const customerMap = new Map();
    orders.forEach(order => {
      const { customer, pricing, orderStatus } = order;
      if (!customerMap.has(customer.name)) {
        customerMap.set(customer.name, {
          ...customer,
          totalSpent: 0,
          ordersCount: 0,
          lastOrderDate: order.createdAt,
          location: order.shipping.city,
        });
      }
      const existing = customerMap.get(customer.name);
      existing.totalSpent += pricing.totalAmount;
      if (orderStatus !== "Cancelled") {
        existing.ordersCount += 1;
      }
      if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = order.createdAt;
      }
    });
    return Array.from(customerMap.values());
  }, [orders]);

  const filteredCustomers = uniqueCustomers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customers Directory</h1>
          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">Manage {uniqueCustomers.length} registered customers</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-[#A1A1AA]" />
          <input 
            type="text" 
            placeholder="Search by Customer Name or Location..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:text-[#A1A1AA] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-[#C8A96B] transition-colors"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[#1F2023] bg-gray-50 dark:bg-[#0B0B0C]/50">
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Customer Profile</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Contact Info</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Location</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Total Spent</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Total Orders</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA]">Last Order</th>
                <th className="px-6 py-4 text-xs font-medium text-gray-500 dark:text-[#A1A1AA] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[#1F2023]">
              {filteredCustomers.map((customer, idx) => (
                <tr key={idx} className="hover:bg-gray-100 dark:bg-[#1F2023]/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#C8A96B]/10 text-[#C8A96B] flex items-center justify-center font-bold">
                        {customer.name.substring(0,2).toUpperCase()}
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{customer.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA] flex items-center gap-1.5"><Mail className="w-3 h-3"/> {customer.email}</p>
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA] flex items-center gap-1.5"><Phone className="w-3 h-3"/> {customer.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3"/> {customer.location}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">₹{customer.totalSpent.toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white text-center">
                    <span className="bg-gray-100 dark:bg-[#1F2023] px-2.5 py-1 rounded-full text-xs">{customer.ordersCount}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">
                    {new Date(customer.lastOrderDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => { setSelectedCustomer(customer); setIsModalOpen(true); }}
                      className="w-8 h-8 rounded-md inline-flex items-center justify-center bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors opacity-0 group-hover:opacity-100"
                      title="View Order History"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-[#A1A1AA]">
                    <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No customers found matching &quot;{searchTerm}&quot;</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order History Modal */}
      <AnimatePresence>
        {isModalOpen && selectedCustomer && (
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
              className="relative w-full max-w-4xl bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-200 dark:border-[#1F2023] flex justify-between items-center bg-gray-50 dark:bg-[#0B0B0C] shrink-0">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order History</h2>
                  <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mt-1">{selectedCustomer.name}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#1F2023] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto bg-white dark:bg-[#111214]">
                <div className="space-y-4">
                  {orders.filter(o => o.customer.name === selectedCustomer.name).map((order) => (
                    <div key={order.id} className="bg-gray-50 dark:bg-[#0B0B0C] border border-gray-200 dark:border-[#1F2023] rounded-lg p-4">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 dark:border-[#1F2023] pb-4 mb-4">
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">Order #{order.id.substring(0, 8).toUpperCase()}</p>
                          <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-1">
                            {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            order.orderStatus === 'Delivered' ? 'bg-[#22C55E]/10 text-[#22C55E]' :
                            order.orderStatus === 'Cancelled' ? 'bg-red-500/10 text-red-500' :
                            'bg-orange-500/10 text-orange-500'
                          }`}>
                            {order.orderStatus}
                          </span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {"\u20B9"}{order.pricing.totalAmount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {order.products.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-md bg-white dark:bg-[#111214] border border-gray-200 dark:border-[#1F2023] flex items-center justify-center p-1 shrink-0">
                                {item.image ? (
                                  <img src={item.image} alt={item.name} className="object-contain w-full h-full" />
                                ) : (
                                  <Package className="w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.name}</p>
                                <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{item.quantity} x {"\u20B9"}{item.price.toLocaleString("en-IN")}</p>
                              </div>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{"\u20B9"}{item.subtotal.toLocaleString("en-IN")}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  
                  {orders.filter(o => o.customer.name === selectedCustomer.name).length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-[#A1A1AA]">No orders found for this customer.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}