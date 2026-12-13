"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useChat } from "ai/react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Phone, MessageCircle, Sparkles, Loader2, Cpu, Package, ShieldCheck, Wrench } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PCBuilderWidget } from "@/components/chat/widgets/PCBuilderWidget";
import { OrderTrackerWidget } from "@/components/chat/widgets/OrderTrackerWidget";
import { AuthVerificationWidget } from "@/components/chat/widgets/AuthVerificationWidget";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const { messages, input, handleInputChange, handleSubmit, setInput, isLoading, append } = useChat({
    api: "/api/chat",
    initialMessages: [
      {
        id: "welcome",
        role: "assistant",
        content:
          "Welcome to **Srinivasa Computers** (Nizamabad)! I am your Enterprise AI Assistant.\n\nI can help you with:\n- 💻 **Laptop Recommendations** (Dell, HP, Lenovo)\n- 🛠 **Custom PC Builder** (Socket & Wattage verification)\n- 📦 **Order Tracking, Returns & Invoices**\n- 💵 **Cash Counters & CCTV AMC Setup**\n- 🔧 **Printer Driver & Technical Diagnostics**\n\nHow may I assist you today?",
      },
    ],
  });

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const quickActions = [
    { label: "💻 Best Laptops", text: "Show me the best i7 and Ryzen laptops under 65,000" },
    { label: "🛠 Build Gaming PC", text: "I want to build a custom gaming PC with Intel i7 and RTX 4070" },
    { label: "📦 Track Order", text: "Where is my order? Show my latest shipment status" },
    { label: "💵 Cash Counters", text: "Show me Godrej cash counting machines and pricing" },
    { label: "📍 Store Details", text: "What are your Nizamabad store timings and address?" },
    { label: "🔧 Technical Setup", text: "How do I fix printer print spooler issue or CCTV camera setup?" },
  ];

  return (
    <>
      <motion.button
        aria-label="Toggle AI Support Assistant"
        onClick={() => setIsOpen(!isOpen)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-6 right-6 z-[60] bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white w-14 h-14 flex items-center justify-center shadow-[0_0_25px_rgba(37,99,235,0.5)] rounded-full group overflow-hidden border border-white/20"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
            <Sparkles className="w-6 h-6 animate-pulse text-sky-200" />
          </div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-[60] w-[420px] max-w-[92vw] h-[640px] max-h-[82vh] flex flex-col overflow-hidden rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.4)] bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-4 text-white shrink-0 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shadow-inner">
                    <Sparkles className="w-5 h-5 text-sky-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white tracking-wide">Srinivasa AI Assistant</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      <span className="text-[10px] font-medium text-emerald-400 uppercase tracking-wider">
                        Autonomous • 95% Automated
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div
              ref={chatContainerRef}
              className="flex-grow p-4 space-y-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700"
            >
              {messages.map((msg) => {
                const isPCBuildRequest = msg.role === "user" && msg.content.toLowerCase().includes("gaming pc");
                const isOrderRequest = msg.role === "user" && msg.content.toLowerCase().includes("track order");
                const isAuthRequest = msg.role === "user" && (msg.content.toLowerCase().includes("show my order") || msg.content.toLowerCase().includes("password"));

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[90%] p-3.5 text-xs leading-relaxed shadow-sm ${
                        msg.role === "user"
                          ? "bg-blue-600 text-white rounded-2xl rounded-tr-sm font-medium"
                          : "bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-sm"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-xs dark:prose-invert max-w-none prose-p:leading-relaxed prose-a:text-sky-400">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>

                    {/* Interactive Generative UI Renderings */}
                    {msg.role === "assistant" && isPCBuildRequest && (
                      <PCBuilderWidget
                        cpu={{ name: "Intel Core i7-14700K", price: 38500 }}
                        motherboard={{ name: "ASUS ROG Strix Z790-F WiFi", price: 32000 }}
                        ram={{ name: "Corsair Vengeance 32GB DDR5", price: 10500 }}
                        gpu={{ name: "Zotac RTX 4070 Ti Super 16GB", price: 79000 }}
                        psu={{ name: "Corsair RM750e 750W Gold", price: 9200 }}
                        totalWattage={480}
                        recommendedPSU={650}
                        isCompatible={true}
                        issues={[]}
                        totalPrice={169200}
                      />
                    )}

                    {msg.role === "assistant" && isOrderRequest && (
                      <OrderTrackerWidget
                        orderId="ORD-894721"
                        status="SHIPPED"
                        courierName="Delhivery Express"
                        trackingNumber="DEL-849201948"
                        estimatedDelivery="Tomorrow by 5:00 PM"
                        totalAmount={78500}
                        items={[
                          { name: "Dell Inspiron 15 Core i7 13th Gen", quantity: 1, price: 68500 },
                          { name: "Wireless Keyboard & Mouse Combo", quantity: 1, price: 10000 },
                        ]}
                      />
                    )}

                    {msg.role === "assistant" && isAuthRequest && (
                      <AuthVerificationWidget
                        actionName="VIEW_ORDER_HISTORY"
                        onVerificationSuccess={() => append({ role: "user", content: "OTP Verified. Show my order history." })}
                      />
                    )}
                  </motion.div>
                );
              })}

              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2 border border-slate-200 dark:border-slate-800">
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="text-[10px] text-slate-400 font-medium ml-1">AI Sub-Agent Executing...</span>
                  </div>
                </motion.div>
              )}

              {messages.length === 1 && (
                <div className="pt-3 mt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Quick AI Actions
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {quickActions.map((action) => (
                      <button
                        key={action.label}
                        onClick={() => append({ role: "user", content: action.text })}
                        className="text-left text-[11px] font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 p-2 hover:border-sky-500 hover:text-sky-400 transition-all rounded-lg truncate"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
              <form onSubmit={handleSubmit} className="relative flex items-center gap-2 mb-2">
                <input
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Ask about laptops, PC builds, orders, EMI..."
                  className="flex-grow bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all pr-10"
                />
                <button
                  type="submit"
                  disabled={!(input || "").trim() || isLoading}
                  className="absolute right-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 p-2 rounded-lg disabled:opacity-50 transition-colors font-bold"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </button>
              </form>

              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                <a
                  href="https://wa.me/919440502488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                >
                  <MessageCircle className="w-3 h-3" /> WhatsApp Expert (+91 9440502488)
                </a>
                <span className="text-slate-500">Nizamabad Showroom</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
