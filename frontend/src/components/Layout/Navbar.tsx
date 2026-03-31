"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion } from "framer-motion";
import { ShieldAlert, Building2, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { mode, setMode } = useAppStore();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/60 backdrop-blur-2xl">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-7 h-7 text-blue-500" />
          <span className="text-xl font-semibold tracking-tight text-white">
            FinPilot <span className="text-white/40 font-light">Sentinel</span>
          </span>
        </div>

        <div className="flex items-center p-1 bg-white/5 rounded-full border border-white/10 relative">
          <button
            onClick={() => setMode("user")}
            className={cn(
              "relative z-10 flex items-center gap-2 px-5 py-2 text-sm font-medium transition-colors rounded-full",
              mode === "user" ? "text-white" : "text-white/50 hover:text-white"
            )}
          >
            <UserCircle className="w-4 h-4" />
            Lite
          </button>
          <button
            onClick={() => setMode("corporate")}
            className={cn(
              "relative z-10 flex items-center gap-2 px-5 py-2 text-sm font-medium transition-colors rounded-full",
              mode === "corporate" ? "text-white" : "text-white/50 hover:text-white"
            )}
          >
            <Building2 className="w-4 h-4" />
            Pro
          </button>

          <motion.div
            className="absolute inset-y-1 bg-blue-600 rounded-full"
            layoutId="activeMode"
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            initial={false}
            animate={{
              left: mode === "user" ? "4px" : "50%",
              width: mode === "user" ? "calc(50% - 2px)" : "calc(50% - 4px)",
            }}
          />
        </div>
      </div>
    </nav>
  );
}
