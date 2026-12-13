"use client";

import { Bell, Search, SunMoon, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function TopNav() {
  const supabase = createClient();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="h-16 bg-[#0B0B0C]/80 backdrop-blur-md border-b border-[#1F2023] flex items-center justify-between px-4 md:px-8 sticky top-0 z-10 shrink-0">

      {/* Search */}
      <div className="flex-1 flex items-center">
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
          <input
            type="text"
            placeholder="Search orders, products, or customers..."
            className="w-full bg-[#111214] border border-[#1F2023] text-sm text-white placeholder:text-[#A1A1AA] rounded-md pl-10 pr-4 py-2 focus:outline-none focus:border-[#C8A96B] transition-colors"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button aria-label="Notifications" className="w-9 h-9 rounded-full flex items-center justify-center text-[#A1A1AA] hover:bg-[#111214] hover:text-white transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#EF4444] rounded-full border-2 border-[#0B0B0C]"></span>
        </button>

        <button aria-label="Toggle theme" className="w-9 h-9 rounded-full flex items-center justify-center text-[#A1A1AA] hover:bg-[#111214] hover:text-white transition-colors">
          <SunMoon className="w-5 h-5" />
        </button>

        <div className="w-px h-6 bg-[#1F2023] mx-2"></div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-medium text-[#A1A1AA] hover:text-[#EF4444] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline">Logout</span>
        </button>

        <div className="w-9 h-9 rounded-full bg-[#C8A96B] text-[#121212] flex items-center justify-center font-bold ml-2">
          A
        </div>
      </div>
    </header>
  );
}
