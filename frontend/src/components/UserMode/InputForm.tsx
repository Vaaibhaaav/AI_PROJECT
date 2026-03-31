"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Activity, CreditCard, DollarSign, History, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function InputForm() {
  const { setUserPrediction } = useAppStore();
  const [loading, setLoading] = useState(false);

  // 5 fields
  const [formData, setFormData] = useState({
    totalBalance: "",
    recentSpending: "",
    paymentHistory: "",
    creditLimit: "",
    overdueCount: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSimulateAPI = async () => {
    // Basic validation
    if (Object.values(formData).some(val => val === "")) {
      toast.error("Please fill in all financial metrics.");
      return;
    }

    setLoading(true);
    
    // Simulate FastAPI Latency
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock logic based on OverdueCount & Balance/Limit ratio
    const balance = parseFloat(formData.totalBalance);
    const limit = parseFloat(formData.creditLimit);
    const overdues = parseInt(formData.overdueCount);
    
    const utilRatio = limit > 0 ? balance / limit : 1;
    let score = 85; // Base high score
    
    score -= (utilRatio * 30); // Higher utilization drops score
    score -= (overdues * 15); // Overdues drop score significantly
    
    score = Math.max(0, Math.min(100, Math.round(score)));
    
    let category: 'Safe' | 'Warning' | 'High Risk' = 'Safe';
    let explanation = "Your financial metrics indicate a healthy credit profile with low risk of default.";
    
    if (score < 40) {
      category = 'High Risk';
      explanation = "High credit utilization and past overdues strongly signal potential default risk.";
    } else if (score < 70) {
      category = 'Warning';
      explanation = "Moderate utilization or recent spending patterns suggest building risk exposure.";
    }

    setUserPrediction({ score, category, explanation });
    setLoading(false);
    toast.success("Risk analysis complete!");
  };

  return (
    <div className="glass-panel p-6 md:p-8 w-full">
      <h2 className="text-xl text-white font-semibold mb-6 flex items-center gap-2">
        <Activity className="w-5 h-5 text-blue-500" />
        Financial Profile
      </h2>
      
      <div className="space-y-4">
        {/* Total Balance */}
        <div className="space-y-1.5">
          <label className="text-sm text-white/70 font-medium ml-1">Current total balance?</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              name="totalBalance" value={formData.totalBalance} onChange={handleChange}
              type="number" placeholder="e.g. 15000"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
            />
          </div>
        </div>

        {/* Recent Spending */}
        <div className="space-y-1.5">
          <label className="text-sm text-white/70 font-medium ml-1">Recent 30-day spending?</label>
          <div className="relative">
             <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              name="recentSpending" value={formData.recentSpending} onChange={handleChange}
              type="number" placeholder="e.g. 2500"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
            />
          </div>
        </div>

        {/* Credit Limit */}
        <div className="space-y-1.5">
          <label className="text-sm text-white/70 font-medium ml-1">Total credit limit?</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              name="creditLimit" value={formData.creditLimit} onChange={handleChange}
              type="number" placeholder="e.g. 50000"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
            />
          </div>
        </div>

        {/* Payment History */}
        <div className="space-y-1.5">
          <label className="text-sm text-white/70 font-medium ml-1">Consecutive on-time payments?</label>
          <div className="relative">
             <History className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              name="paymentHistory" value={formData.paymentHistory} onChange={handleChange}
              type="number" placeholder="e.g. 24 (months)"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
            />
          </div>
        </div>

        {/* Overdue Count */}
        <div className="space-y-1.5">
          <label className="text-sm text-white/70 font-medium ml-1">Number of past overdues?</label>
          <div className="relative">
             <AlertCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              name="overdueCount" value={formData.overdueCount} onChange={handleChange}
              type="number" placeholder="e.g. 0"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
            />
          </div>
        </div>

      </div>

      <button
        onClick={handleSimulateAPI}
        disabled={loading}
        className="mt-8 w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        <span className="relative z-10 flex items-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Check My Score"}
        </span>
      </button>
    </div>
  );
}
