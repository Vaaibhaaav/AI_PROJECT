"use client";

import { useState } from "react";
import { Activity, CreditCard, DollarSign, History, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";

export default function InputForm() {
  // Using local state to manage the prediction without the external store dependency
  const {userPrediction, setUserPrediction} = useAppStore();
  const [loading, setLoading] = useState(false);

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
    // 1. Validation
    if (Object.values(formData).some(val => val === "")) {
      toast.error("Please fill in all financial metrics.");
      return;
    }

    setLoading(true);
    
    try {
      // 2. Map React state to FastAPI Pydantic schema
      const payload = {
        balance: parseFloat(formData.totalBalance),
        spend: parseFloat(formData.recentSpending),
        limit: parseFloat(formData.creditLimit),
        on_time_months: parseFloat(formData.paymentHistory),
        overdues: parseFloat(formData.overdueCount)
      };

      // 3. Make the actual API call
      const response = await fetch("http://127.0.0.1:8000/lite/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to connect to FinPilot risk engine.");
      }

      const data = await response.json();

      // 4. Transform backend response for the UI store
      // The backend returns a decimal risk probability (e.g., 0.85 = 85% Risk).
      const riskPercentage = Math.round(data.risk_score * 100); 
      
      // Map backend personas ("Safe", "Moderate", "High Risk") to UI categories
      let category: 'Safe' | 'Warning' | 'High Risk' = 'Safe';
      let explanation = "Your financial metrics indicate a healthy credit profile with low risk of default.";

      if (data.persona === "High Risk") {
        category = 'High Risk';
        explanation = "High credit utilization (debt vs. limit) and past overdues strongly signal potential default risk.";
      } else if (data.persona === "Moderate") {
        category = 'Warning';
        explanation = "Moderate utilization or recent spending patterns suggest building risk exposure.";
      }

      // 5. Update local state to trigger the charts/gauges
      setUserPrediction({ 
        score: riskPercentage, 
        category: category, 
        explanation: explanation 
      });
      
      toast.success("AI Risk analysis complete!");

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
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
          <label className="text-sm text-white/70 font-medium ml-1">Current outstanding balance (Debt)?</label>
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
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Check My Risk Profile"}
        </span>
      </button>

      {/* Conditionally render prediction for preview purposes */}
      {userPrediction && (
        <div className="mt-6 p-5 bg-white/5 border border-white/10 rounded-xl shadow-lg">
          <h3 className="text-lg font-medium text-white mb-4 border-b border-white/10 pb-2">Analysis Result</h3>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-white/50 mb-1">Risk Probability</p>
              <p className="text-3xl font-bold text-white">{userPrediction.score}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-white/50 mb-1">Category</p>
              <p className={`text-xl font-bold ${
                userPrediction.category === 'Safe' ? 'text-green-400' : 
                userPrediction.category === 'Warning' ? 'text-yellow-400' : 
                'text-red-400'
              }`}>
                {userPrediction.category}
              </p>
            </div>
          </div>
          
          <div className="bg-black/20 p-3 rounded-lg border border-white/5">
            <p className="text-sm text-white/70 leading-relaxed">
              {userPrediction.explanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}