"use client";

import { useState, useEffect } from "react";
import { 
  Download, 
  Filter, 
  Search, 
  Calendar,
  FileSpreadsheet,
  ChevronDown
} from "lucide-react";
import { motion } from "framer-motion";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { createClient } from "@/lib/supabase/client";

const getNumericVal = (val: string | number | undefined | null) => parseFloat(String(val).replace(/[^\d.]/g, "")) || 0;

interface ReportItem {
  id: string;
  name: string;
  type: string;
  status: string;
}

const REPORTS_LIST: ReportItem[] = [
  { id: "REP-001", name: "Monthly Revenue Summary", type: "Financial", status: "Generated" },
  { id: "REP-003", name: "Low Stock Inventory Alert", type: "Inventory", status: "Generated" },
  { id: "REP-005", name: "Top Selling Components", type: "Products", status: "Generated" },
];

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  
  const today = new Date().toISOString().split('T')[0];

  const handleDownload = async (report: ReportItem) => {
    setLoading(true);
    try {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text(report.name, 14, 22);
      
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Report ID: ${report.id} | Generated On: ${new Date().toLocaleDateString()}`, 14, 30);
      doc.text("Srinivasa Computers - Enterprise Analytics", 14, 36);

      if (report.id === "REP-001") {
        // Monthly Revenue Summary
        const lastMonth = new Date();
        lastMonth.setDate(lastMonth.getDate() - 30);
        const { data: orders } = await supabase.from('orders').select('created_at, total_amount, status').gte('created_at', lastMonth.toISOString()).order('created_at', { ascending: false });
        
        const validOrders = (orders || []).filter(o => o.status !== 'Pending' && o.status !== 'Cancelled');
        
        let totalRevenue = 0;
        const body = validOrders.map(o => {
          totalRevenue += getNumericVal(o.total_amount);
          return [
            new Date(o.created_at).toLocaleDateString(),
            o.status,
            `Rs. ${getNumericVal(o.total_amount).toLocaleString('en-IN')}`
          ];
        });

        autoTable(doc, {
          startY: 45,
          head: [['Date', 'Status', 'Amount']],
          body: body,
          theme: 'grid',
          headStyles: { fillColor: [10, 132, 255] }
        });

        const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 45;
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text(`Total Monthly Revenue: Rs. ${totalRevenue.toLocaleString('en-IN')}`, 14, finalY + 15);

      } else if (report.id === "REP-003") {
        // Low Stock Inventory Alert
        const { data: products } = await supabase.from('products').select('name, category, stock').lte('stock', 10).order('stock', { ascending: true });
        
        const body = (products || []).map(p => [
          p.name,
          p.category,
          p.stock <= 0 ? 'OUT OF STOCK' : `${p.stock} Units left`
        ]);

        autoTable(doc, {
          startY: 45,
          head: [['Product Name', 'Category', 'Stock Level']],
          body: body,
          theme: 'grid',
          headStyles: { fillColor: [255, 59, 48] }
        });

      } else if (report.id === "REP-005") {
        // Top Selling Components
        const { data: validOrders } = await supabase.from('orders').select('id, status').not('status', 'in', '("Pending", "Cancelled")');
        const validOrderIds = new Set((validOrders || []).map(o => o.id));

        const { data: items } = await supabase.from('order_items').select('order_id, product_id, quantity, price_at_purchase, price');
        const { data: products } = await supabase.from('products').select('id, legacy_id, name, category');

        const map: Record<string, { qty: number, rev: number }> = {};
        (items || []).forEach(item => {
          if (!validOrderIds.has(item.order_id)) return;
          if (!map[item.product_id]) map[item.product_id] = { qty: 0, rev: 0 };
          const itemPrice = item.price_at_purchase || item.price || 0;
          map[item.product_id].qty += Number(item.quantity || 0);
          map[item.product_id].rev += Number(item.quantity || 0) * getNumericVal(itemPrice);
        });

        const sorted = Object.keys(map).map(pid => {
          const p = (products || []).find(x => String(x.id) === String(pid) || String(x.legacy_id) === String(pid));
          return { name: p?.name || 'Unknown', cat: p?.category || '-', ...map[pid] };
        }).sort((a, b) => b.qty - a.qty).slice(0, 20);

        const body = sorted.map(s => [
          s.name,
          s.cat,
          s.qty.toString(),
          `Rs. ${s.rev.toLocaleString('en-IN')}`
        ]);

        autoTable(doc, {
          startY: 45,
          head: [['Product Name', 'Category', 'Units Sold', 'Revenue Generated']],
          body: body,
          theme: 'grid',
          headStyles: { fillColor: [48, 209, 88] }
        });
      }

      doc.save(`${report.name.replace(/\s+/g, '_')}_${today}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Error generating report.");
    }
    setLoading(false);
  };

  return (
    <div className="bg-[#000000] min-h-screen text-[#F5F5F7] pb-12 font-inter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 px-6 pt-6">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-tight">Reports</h1>
          <p className="text-sm text-[#8E8E93] mt-1 font-medium">Generate real-time PDF analytical reports.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 bg-[#1C1C1E] border border-[#2C2C2E] p-2 rounded-xl mx-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E8E93]" />
          <input 
            type="text" 
            placeholder="Search reports..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-sm text-white pl-10 pr-4 py-2 placeholder:text-[#8E8E93]"
          />
        </div>
      </div>

      <div className="bg-[#1C1C1E] border border-[#2C2C2E] rounded-2xl overflow-hidden mx-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#2C2C2E] bg-[#1C1C1E]">
                <th className="px-6 py-4 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">Report ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8E8E93] uppercase tracking-wider text-right">Generate & Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2C2E]">
              {REPORTS_LIST.filter(r => r.name.toLowerCase().includes(search.toLowerCase())).map((report, i) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={report.id} 
                  className="hover:bg-[#2C2C2E]/50 transition-colors group"
                >
                  <td className="px-6 py-4 text-sm font-medium text-[#8E8E93]">{report.id}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-white">{report.name}</td>
                  <td className="px-6 py-4 text-sm text-[#8E8E93]">
                    <span className="px-2 py-1 rounded-md bg-[#2C2C2E] text-xs font-medium">
                      {report.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-[#30D158]/10 text-[#30D158]">
                      Ready
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDownload(report)}
                      className="p-2 rounded-lg hover:bg-[#2C2C2E] text-[#0A84FF] transition-colors disabled:opacity-50" 
                      disabled={loading}
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}