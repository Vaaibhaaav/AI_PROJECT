"use client";

import { useAppStore } from "@/store/useAppStore";
import { XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis, ReferenceLine } from "recharts";
import { MoveUpRight } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg shadow-xl text-xs font-mono">
        <p className="text-zinc-300 font-bold mb-1">ID: ...{data.id}</p>
        <p className="text-zinc-500">Risk: {(data.y * 100).toFixed(1)}%</p>
        <p className="text-zinc-500">Momentum: {data.x.toFixed(3)}</p>
        <p className={data.persona === "Recovering" ? "text-blue-400" : data.persona === "Spiraling" ? "text-red-400" : "text-green-400"}>
          {data.persona}
        </p>
      </div>
    );
  }
  return null;
};

export default function TrajectoryMatrix() {
  const { corporateData } = useAppStore();

  const formattedData = corporateData.map(d => ({
    x: d.supporting_metrics.p2_slope,
    y: d.risk_score,
    persona: d.persona,
    id: d.customer_id.slice(-6)
  }));

  return (
    <div className="glass-panel w-full p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-white flex items-center gap-2">
          <MoveUpRight className="w-4 h-4 text-blue-400" />
          Trajectory Matrix
        </h3>
        <span className="text-xs text-zinc-500 font-mono tracking-wider bg-black/40 px-2 py-1 rounded">MOMENTUM vs RISK</span>
      </div>
      
      <div className="flex-1 w-full relative min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <XAxis 
              type="number" 
              dataKey="x" 
              name="Momentum" 
              domain={[-0.2, 0.2]} 
              stroke="#52525b"
              tickFormatter={(val) => val.toFixed(2)}
              tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              name="Risk" 
              domain={[0, 1]} 
              stroke="#52525b"
              tickFormatter={(val) => (val * 100).toFixed(0) + '%'}
              tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace' }}
            />
            <ZAxis type="number" range={[40, 40]} />
            <RechartsTooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#52525b' }} />
            <ReferenceLine y={0.5} stroke="#3f3f46" strokeDasharray="3 3" />
            <ReferenceLine x={0} stroke="#3f3f46" strokeDasharray="3 3" />
            
            <Scatter name="Recovering" data={formattedData.filter(d => d.persona === "Recovering")} fill="#3b82f6" shape="circle" fillOpacity={0.8} />
            <Scatter name="Spiraling" data={formattedData.filter(d => d.persona === "Spiraling")} fill="#ef4444" shape="square" fillOpacity={0.8} />
            <Scatter name="Stable" data={formattedData.filter(d => d.persona === "Stable")} fill="#22c55e" shape="triangle" fillOpacity={0.8} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
