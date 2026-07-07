"use client";

import { useAppStore } from "@/store/useAppStore";
import CsvUploader from "./CsvUploader";
import ResultsTable from "./ResultsTable";
import TrajectoryMatrix from "./TrajectoryMatrix";
import TemporalHeatmap from "./TemporalHeatmap";
import RecoverySpotlight from "./RecoverySpotlight";
import { useState } from "react";
import { CorporateRow } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";

export default function CorporateModeView() {
  const { corporateData } = useAppStore();
  const [selectedUser, setSelectedUser] = useState<CorporateRow | null>(null);

  return (
    <div className="w-full flex flex-col gap-6">
      {corporateData.length === 0 ? (
        <CsvUploader />
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 w-full h-full pb-20">
          <div className="w-full lg:w-[50%] xl:w-[45%] flex flex-col gap-6">
            <ResultsTable onSelect={setSelectedUser} selectedId={selectedUser?.customer_id} />
          </div>
          
          <div className="w-full lg:w-[50%] xl:w-[55%] flex flex-col gap-6">
            <AnimatePresence mode="popLayout">
              {selectedUser ? (
                <motion.div
                  key="charts"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-6 flex flex-col w-full"
                >
                  <TemporalHeatmap data={selectedUser} />
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full flex-1 min-h-[300px]">
                    <TrajectoryMatrix />
                    <RecoverySpotlight />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-panel p-12 h-64 flex flex-col items-center justify-center text-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-2">
                    <span className="text-xl">📊</span>
                  </div>
                  <h3 className="text-lg font-medium text-white/70">No Entity Selected</h3>
                  <p className="text-sm text-white/40 max-w-xs mx-auto">Select a row from the audit table to visualize temporal trends and exact risk drivers.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
