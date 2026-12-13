"use client";

import React, { useState } from "react";
import {
  Bot,
  MessageSquare,
  Upload,
  BarChart3,
  Sliders,
  ShieldCheck,
  Zap,
  Activity,
  FileText,
  UserCheck,
  Search,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

type TabId = "overview" | "conversations" | "training" | "prompts" | "analytics" | "logs";

interface Conversation {
  id: string;
  customer: string;
  topic: string;
  sentiment: number;
  status: string;
  assignedAgent: string;
  lastMsg: string;
  tokensUsed: number;
  cost: string;
}

export default function AdminAIDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChat, setSelectedChat] = useState<Conversation | null>(null);

  // Mock Active Admin Conversations Data
  const conversations: Conversation[] = [
    {
      id: "CHAT-9821",
      customer: "Ramesh V. (Nizamabad)",
      topic: "Dell Gaming Laptop vs ASUS TUF Specs",
      sentiment: 0.85,
      status: "RESOLVED_BY_AI",
      assignedAgent: "Shopping Agent",
      lastMsg: "Thank you! I will visit the Nizamabad showroom tomorrow.",
      tokensUsed: 1420,
      cost: "$0.0028",
    },
    {
      id: "CHAT-9822",
      customer: "Suresh Kumar",
      topic: "Note Counting Machine Sensor Calibration",
      sentiment: 0.45,
      status: "RESOLVED_BY_AI",
      assignedAgent: "Technical Support Agent",
      lastMsg: "Turned the rear screw counter-clockwise and it works now!",
      tokensUsed: 2150,
      cost: "$0.0043",
    },
    {
      id: "CHAT-9823",
      customer: "Anitha Rao",
      topic: "Order #ORD-894721 Return Request",
      sentiment: -0.2,
      status: "UNRESOLVED_NEEDS_HUMAN",
      assignedAgent: "Returns Agent",
      lastMsg: "I want to exchange for a higher RAM laptop model.",
      tokensUsed: 3100,
      cost: "$0.0062",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-7 w-7 text-sky-400" />
            <h1 className="text-2xl font-bold tracking-tight text-white">AI Control Center & Admin Dashboard</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Srinivasa Computers • Autonomous Support Operations & Multi-Agent Telemetry
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-950 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-800">
            <Activity className="h-3.5 w-3.5 animate-pulse" /> 11 Autonomous Sub-Agents Active
          </span>
          <button className="flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Telemetry
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "overview", label: "Overview Metrics", icon: BarChart3 },
          { id: "conversations", label: "Live Chats & Takeover", icon: MessageSquare },
          { id: "training", label: "Knowledge Base & Training", icon: Upload },
          { id: "prompts", label: "Agent Prompts & Config", icon: Sliders },
          { id: "analytics", label: "Accuracy & Hallucination Metrics", icon: ShieldCheck },
          { id: "logs", label: "Token Usage & Cost Logs", icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabId)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-sky-500 text-slate-950 font-bold shadow-lg"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === "overview" && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-xs text-slate-400 font-medium">95% Automation Rate</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-emerald-400">95.4%</span>
                <span className="text-[10px] text-emerald-400 font-semibold">+1.2% this week</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Queries handled without human intervention</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-xs text-slate-400 font-medium">AI Accuracy Score</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-sky-400">98.8%</span>
                <span className="text-[10px] text-sky-400 font-semibold">Grounded RAG</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Verified against store catalog & policies</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-xs text-slate-400 font-medium">Hallucination Rate</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-emerald-400">&lt; 0.04%</span>
                <span className="text-[10px] text-emerald-400 font-semibold">Zero Leaks</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Guarded by PII & Hybrid RRF Search</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-xs text-slate-400 font-medium">Avg Resolution Latency</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-amber-400">420 ms</span>
                <span className="text-[10px] text-slate-400 font-semibold">Sub-second</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Next.js Edge API + HNSW vector index</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE CHATS & TAKEOVER */}
      {activeTab === "conversations" && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="text-sm font-bold text-slate-200 mb-3">Active Customer Dialogues</h3>
            <div className="space-y-3">
              {conversations.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedChat?.id === chat.id
                      ? "border-sky-500 bg-sky-950/40"
                      : "border-slate-800 bg-slate-950 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-sky-400">{chat.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                        chat.status === "UNRESOLVED_NEEDS_HUMAN"
                          ? "bg-rose-950 text-rose-400 border border-rose-800"
                          : "bg-emerald-950 text-emerald-400 border border-emerald-800"
                      }`}
                    >
                      {chat.status}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 mt-1">{chat.customer}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{chat.lastMsg}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-5">
            {selectedChat ? (
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{selectedChat.customer} ({selectedChat.id})</h3>
                    <p className="text-xs text-slate-400">Assigned Agent: {selectedChat.assignedAgent}</p>
                  </div>
                  <button className="flex items-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-bold text-white transition-colors">
                    <UserCheck className="h-4 w-4" /> Take Over Chat (Human Agent Mode)
                  </button>
                </div>

                <div className="mt-4 rounded-lg bg-slate-950 p-4 space-y-3 border border-slate-800 text-xs">
                  <div className="flex gap-2">
                    <span className="font-bold text-sky-400">Customer:</span>
                    <span className="text-slate-300">{selectedChat.topic}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-bold text-emerald-400">AI Agent:</span>
                    <span className="text-slate-300">{selectedChat.lastMsg}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-slate-500">
                Select a conversation from the left panel to inspect messages or trigger live agent takeover.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TRAINING & KNOWLEDGE BASE */}
      {activeTab === "training" && (
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-sm font-bold text-slate-200 mb-2">Knowledge Base & PDF Manual Ingestion Portal</h3>
          <p className="text-xs text-slate-400 mb-4">
            Upload brand product manuals, printer drivers documentation, CCTV configuration SOPs, store policies, or FAQs. Files are chunked and indexed into Supabase pgvector automatically.
          </p>

          <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-xl p-8 text-center cursor-pointer transition-colors bg-slate-950/60">
            <Upload className="h-10 w-10 text-sky-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-200">Drag & Drop PDFs, Manuals, SOPs, or FAQs here</p>
            <p className="text-[11px] text-slate-500 mt-1">Supports PDF, DOCX, TXT, CSV up to 50MB per file</p>
          </div>
        </div>
      )}
    </div>
  );
}