"use client";

import { CorporateRow } from "@/store/useAppStore";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";

export default function TrendPlotter({ data }: { data: CorporateRow }) {
  const chartData = data.p2_sequence.map((val, idx) => ({
    month: `M${idx + 1}`,
    value: Number(val.toFixed(3))
  }));

  const isUpTrend = data.trend === 'up';
  const strokeColor = isUpTrend ? "#ef4444" : "#22c55e"; // red for risk up, green for risk down
  const fillId = isUpTrend ? "colorUp" : "colorDown";

  return (
    <div className="glass-panel p-6 w-full h-[300px] flex flex-col">
      <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
        <LineChartIcon className="w-4 h-4 text-blue-500" />
        13-Month Temporal Sequence
      </h3>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
            <XAxis dataKey="month" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)', color: '#fff' }}
              itemStyle={{ color: strokeColor }}
              labelStyle={{ color: '#ffffff80', marginBottom: '4px' }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={strokeColor} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#${fillId})`} 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
