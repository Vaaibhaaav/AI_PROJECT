"use client";

import { useAppStore } from "@/store/useAppStore";
import UserModeView from "@/components/UserMode/UserModeView";
import CorporateModeView from "@/components/CorporateMode/CorporateModeView";
import { AnimatePresence, motion } from "framer-motion";

export default function Home() {
  const { mode } = useAppStore();

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-12 flex flex-col items-center">
      <div className="w-full text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          {mode === "user" ? "Know Your Risk Profile" : "Temporal Audit Engine"}
        </h1>
        <p className="text-white/50 text-lg max-w-2xl mx-auto">
          {mode === "user" 
            ? "Get an instant, AI-driven assessment of your financial health based on 5 key metrics."
            : "Upload bulk client data to simulate 13-month predictive modeling using advanced SHAP temporal analysis."}
        </p>
      </div>

      <div className="w-full flex-1 relative flex flex-col items-center">
        <AnimatePresence mode="wait">
          {mode === "user" ? (
            <motion.div
              key="user"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-4xl"
            >
              <UserModeView />
            </motion.div>
          ) : (
            <motion.div
              key="corporate"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <CorporateModeView />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
