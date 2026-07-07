"use client";

import { useAppStore } from "@/store/useAppStore";
import { ShieldCheck } from "lucide-react";

export default function RecoverySpotlight() {
  const { corporateData } = useAppStore();
  const recoveringUsers = corporateData.filter(d => d.persona === "Recovering");
  
  return (
    <div className="glass-panel w-full p-6 h-full flex flex-col border border-blue-500/20 bg-blue-900/10">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-medium text-blue-100">Recovery Spotlight</h3>
        <span className="ml-auto text-xs font-mono bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30">
          {recoveringUsers.length} ENTITIES
        </span>
      </div>
      <p className="text-sm text-blue-200/60 mb-6 leading-relaxed">
        High-risk users identified by LightGBM but flagged by the Transformer block with strong positive momentum recovery.
      </p>
      
      {recoveringUsers.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-blue-200/30">
          No recovering users found in current audit.
        </div>
      ) : (
        <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2 min-h-0">
          {recoveringUsers.map(user => (
            <div key={user.customer_id} className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/5 transition-colors hover:border-white/10">
              <span className="font-mono text-xs text-zinc-300">...{user.customer_id.slice(-6)}</span>
              <div className="flex flex-col text-right">
                 <span className="text-[10px] text-zinc-500">Risk: <span className="text-red-400 font-medium">{(user.risk_score * 100).toFixed(1)}%</span></span>
                 <span className="text-[10px] text-zinc-500">Momentum: <span className="text-green-400 font-medium">+{user.supporting_metrics.p2_slope.toFixed(3)}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
