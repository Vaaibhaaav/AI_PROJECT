"use client";

import { useAppStore, CorporateRow } from "@/store/useAppStore";
import { TrendingUp, TrendingDown, ArrowRight, Activity, CalendarDays, Download } from "lucide-react";

interface Props {
  onSelect: (user: CorporateRow) => void;
  selectedId?: string;
}

export default function ResultsTable({ onSelect, selectedId }: Props) {
  const { corporateData } = useAppStore();

  const exportToCSV = () => {
    if (!corporateData || corporateData.length === 0) return;
    
    const headers = ["Customer ID", "Risk Score", "Persona", "Confidence", "P2 Slope", "Volatility Index"];
    const rows = corporateData.map(row => [
      row.customer_id,
      row.risk_score,
      row.persona,
      row.interpretation_confidence,
      row.supporting_metrics.p2_slope,
      row.supporting_metrics.volatility_index
    ].join(","));
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "FinPilot_Audit_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel w-full flex flex-col h-[624px] overflow-hidden">
      <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl text-white font-semibold flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          Audit Results
        </h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-white/50 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            <CalendarDays className="w-4 h-4" />
            13-Month Temporal Analysis
          </div>
          <button onClick={exportToCSV} className="flex items-center gap-2 text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-full transition-colors font-medium shadow-[0_0_15px_rgba(37,99,235,0.3)]">
            <Download className="w-4 h-4" />
            Export Audit
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-black/80 backdrop-blur-xl border-b border-white/10 z-10">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-white/40 uppercase tracking-widest">Entity ID</th>
              <th className="px-6 py-4 text-[10px] font-bold text-white/40 uppercase tracking-widest">Risk Score</th>
              <th className="px-6 py-4 text-[10px] font-bold text-white/40 uppercase tracking-widest text-right">Persona</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {corporateData.map((row) => (
              <tr 
                key={row.customer_id}
                onClick={() => onSelect(row)}
                className={`group cursor-pointer transition-colors hover:bg-white-[0.03] ${selectedId === row.customer_id ? 'bg-blue-500/10' : ''}`}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] ${row.risk_score > 0.7 ? 'bg-red-500 text-red-500' : row.risk_score > 0.4 ? 'bg-yellow-500 text-yellow-500' : 'bg-green-500 text-green-500'}`} />
                    <span className="font-mono text-sm group-hover:text-blue-400 transition-colors">{row.customer_id}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-sm font-medium ${row.risk_score > 0.7 ? 'text-red-400' : row.risk_score > 0.4 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {(row.risk_score * 100).toFixed(1)}%
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-3 text-sm">
                    <span className={row.persona === 'Recovering' ? 'text-blue-400' : row.persona === 'Spiraling' ? 'text-red-400' : 'text-green-400'}>{row.persona}</span>
                    <ArrowRight className={`w-4 h-4 text-white/20 transition-transform ${selectedId === row.customer_id ? 'translate-x-1 text-blue-500' : 'group-hover:translate-x-1 group-hover:text-white/50'}`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
