"use client";

import { CorporateRow } from "@/store/useAppStore";
import { Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function TemporalHeatmap({ data }: { data: CorporateRow }) {
  if (!data || !data.temporal_attention) return null;

  const maxVal = Math.max(...data.temporal_attention, 0.001); // avoid /0

  return (
    <div className="glass-panel w-full p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          Attention Map
        </h3>
        <span className="text-xs text-zinc-500 font-mono tracking-wider bg-black/40 px-2 py-1 rounded">13-MONTH SEQUENCE</span>
      </div>
      <div className="flex w-full gap-1 sm:gap-2 items-end h-24 relative px-2">
        {data.temporal_attention.map((val, idx) => {
          const intensity = Math.min((val / maxVal) * 0.8 + 0.2, 1);
          return (
            <div key={idx} className="flex flex-col flex-1 items-center gap-2 group relative h-full justify-end">
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${intensity * 100}%` }}
                className="w-full bg-blue-500 rounded-t-sm"
                style={{ opacity: intensity }}
              />
              <span className="text-[10px] text-zinc-500 font-mono mt-1">M{idx+1}</span>
              
              <div className="absolute -top-8 bg-zinc-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 whitespace-nowrap">
                {(val * 100).toFixed(1)}% Attn
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
