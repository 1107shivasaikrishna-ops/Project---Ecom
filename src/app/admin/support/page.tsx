"use client";

import { useState } from "react";
import { 
  MessageSquare, 
  Search, 
  Filter, 
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";

const MOCK_TICKETS = [
  { id: "TKT-1042", customer: "Rahul Sharma", subject: "Refund for cancelled order", priority: "High", status: "Open", time: "10 mins ago" },
  { id: "TKT-1041", customer: "Priya Patel", subject: "Delay in delivery", priority: "Medium", status: "In Progress", time: "2 hours ago" },
  { id: "TKT-1040", customer: "Amit Kumar", subject: "GPU compatibility question", priority: "Low", status: "Open", time: "5 hours ago" },
  { id: "TKT-1039", customer: "Neha Gupta", subject: "Warranty claim for RAM", priority: "High", status: "Resolved", time: "1 day ago" },
  { id: "TKT-1038", customer: "Vikram Singh", subject: "Custom PC build inquiry", priority: "Medium", status: "Resolved", time: "2 days ago" },
];

export default function SupportPage() {
  const [search, setSearch] = useState("");

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'High': return 'text-[#FF453A] bg-[#FF453A]/10';
      case 'Medium': return 'text-[#FF9F0A] bg-[#FF9F0A]/10';
      case 'Low': return 'text-[#30D158] bg-[#30D158]/10';
      default: return 'text-[#8E8E93] bg-[#2C2C2E]';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Open': return <AlertCircle className="w-4 h-4 text-[#FF453A]" />;
      case 'In Progress': return <Clock className="w-4 h-4 text-[#FF9F0A]" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-[#30D158]" />;
      default: return null;
    }
  };

  return (
    <div className="bg-[#000000] min-h-screen text-[#F5F5F7] pb-12 font-inter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-tight">Support Tickets</h1>
          <p className="text-sm text-[#8E8E93] mt-1 font-medium">Manage customer inquiries and technical support.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#0A84FF] hover:bg-[#007AFF] text-white rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-blue-500/20">
          <MessageSquare className="w-4 h-4" />
          Create Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left column - Ticket List */}
        <div className="lg:col-span-1 border-r border-[#2C2C2E] pr-6 flex flex-col h-[calc(100vh-200px)] overflow-hidden hidden lg:flex">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#8E8E93] uppercase tracking-wider mb-4">Views</h3>
            <ul className="space-y-2">
              <li className="px-3 py-2 bg-[#1C1C1E] rounded-md text-sm font-semibold text-white flex justify-between items-center cursor-pointer">
                Unassigned <span className="bg-[#FF453A] text-white text-xs px-2 py-0.5 rounded-full">12</span>
              </li>
              <li className="px-3 py-2 hover:bg-[#1C1C1E] rounded-md text-sm font-medium text-[#8E8E93] hover:text-white flex justify-between items-center cursor-pointer transition-colors">
                My Open Tickets <span className="bg-[#2C2C2E] text-[#8E8E93] text-xs px-2 py-0.5 rounded-full">4</span>
              </li>
              <li className="px-3 py-2 hover:bg-[#1C1C1E] rounded-md text-sm font-medium text-[#8E8E93] hover:text-white flex justify-between items-center cursor-pointer transition-colors">
                All Unresolved
              </li>
              <li className="px-3 py-2 hover:bg-[#1C1C1E] rounded-md text-sm font-medium text-[#8E8E93] hover:text-white flex justify-between items-center cursor-pointer transition-colors">
                Recently Updated
              </li>
            </ul>
          </div>
          
          <div className="mt-auto pt-4 border-t border-[#2C2C2E]">
            <h3 className="text-sm font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">Tags</h3>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-[#2C2C2E] text-[#8E8E93] text-xs rounded-md">Shipping</span>
              <span className="px-2 py-1 bg-[#2C2C2E] text-[#8E8E93] text-xs rounded-md">Hardware</span>
              <span className="px-2 py-1 bg-[#2C2C2E] text-[#8E8E93] text-xs rounded-md">Refund</span>
            </div>
          </div>
        </div>

        {/* Right column - Ticket Board */}
        <div className="lg:col-span-3">
          
          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 bg-[#1C1C1E] border border-[#2C2C2E] p-2 rounded-xl">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E8E93]" />
              <input 
                type="text" 
                placeholder="Search tickets..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-sm text-white pl-10 pr-4 py-2 placeholder:text-[#8E8E93]"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-[#2C2C2E] text-sm font-medium text-[#8E8E93] transition-colors w-full sm:w-auto justify-center">
              <Filter className="w-4 h-4" /> Filter By Status
            </button>
          </div>

          {/* Ticket List */}
          <div className="space-y-3">
            {MOCK_TICKETS.filter(t => t.subject.toLowerCase().includes(search.toLowerCase()) || t.customer.toLowerCase().includes(search.toLowerCase())).map((ticket, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={ticket.id}
                className="bg-[#1C1C1E] border border-[#2C2C2E] p-4 rounded-xl hover:border-[#48484A] transition-colors cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="mt-1">
                    {getStatusIcon(ticket.status)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-white group-hover:text-[#0A84FF] transition-colors">{ticket.subject}</span>
                      <span className="text-xs font-medium text-[#8E8E93]">#{ticket.id}</span>
                    </div>
                    <p className="text-sm text-[#8E8E93]">
                      From <span className="text-white">{ticket.customer}</span> &bull; {ticket.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-6 pl-8 sm:pl-0">
                  <span className={`px-2 py-1 rounded-md text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority} Priority
                  </span>
                  <button aria-label="More options" className="text-[#8E8E93] hover:text-white transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
