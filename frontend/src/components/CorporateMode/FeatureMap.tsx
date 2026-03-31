"use client";

import { CorporateRow } from "@/store/useAppStore";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Network } from "lucide-react";

export default function FeatureMap({ data }: { data: CorporateRow }) {
  // Map SHAP values to array and sort by absolute impact
  const chartData = Object.entries(data.shap_values)
    .map(([name, value]) => ({
      name,
      value: Number(value.toFixed(3)),
      abs: Math.abs(value)
    }))
    .sort((a, b) => b.abs - a.abs)
    .slice(0, 5); // top 5 drivers

  return (
    <div className="glass-panel p-6 w-full h-[300px] flex flex-col">
      <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
        <Network className="w-4 h-4 text-blue-500" />
        Top 5 Risk Drivers (SHAP Integration)
      </h3>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" horizontal={true} vertical={false} />
            <XAxis type="number" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis 
              dataKey="name" 
              type="category" 
              stroke="#ffffff80" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              width={110}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.02)' }}
              contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)', color: '#fff' }}
              labelStyle={{ color: '#ffffff80', marginBottom: '4px' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={1500}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#ef4444' : '#22c55e'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
