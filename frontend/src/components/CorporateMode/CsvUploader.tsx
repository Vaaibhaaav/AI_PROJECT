"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useAppStore } from "@/store/useAppStore";
import { UploadCloud, FileType, Database } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function CsvUploader() {
  const { setCorporateData } = useAppStore();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error("Invalid format. Please upload a CSV file.");
      return;
    }

    setUploading(true);
    setProgress(0);

    // Simulate Temporal Audit processing
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          finishUpload();
          return 100;
        }
        return p + Math.floor(Math.random() * 15) + 5; // Random increments
      });
    }, 200);

  }, []);

  const finishUpload = () => {
    setTimeout(() => {
      // Generate some mock corporate data
      const mockData = Array.from({ length: 15 }).map((_, i) => ({
        customer_id: `CORP-${Math.floor(1000 + Math.random() * 9000)}-${i}`,
        probability_of_default: Math.random(), // 0 to 1
        trend: Math.random() > 0.5 ? 'up' : 'down' as 'up' | 'down',
        p2_sequence: Array.from({ length: 13 }).map(() => Math.random()),
        shap_values: {
          "Liquidity Ratio": (Math.random() - 0.5) * 2,
          "Debt-to-Equity": (Math.random() - 0.5) * 2,
          "Cash Flow Volatility": (Math.random() - 0.5) * 2,
          "Macro Exposure": (Math.random() - 0.5) * 2,
          "Sector Risk": (Math.random() - 0.5) * 2
        }
      }));

      // Sort by highest risk
      mockData.sort((a, b) => b.probability_of_default - a.probability_of_default);

      setCorporateData(mockData);
      setUploading(false);
      toast.success("Temporal audit generated successfully.");
    }, 500);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
    disabled: uploading
  });

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      {!uploading ? (
        <div 
          {...getRootProps()} 
          className={`glass-panel p-12 border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-300
            ${isDragActive ? "border-blue-500 bg-blue-500/5 shadow-[0_0_30px_rgba(0,122,255,0.2)]" : "border-white/10 hover:border-white/30 hover:bg-white/[0.02]"}`}
        >
          <input {...getInputProps()} />
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
            <UploadCloud className={`w-8 h-8 ${isDragActive ? 'text-blue-500' : 'text-white/40'}`} />
          </div>
          <h3 className="text-xl font-medium text-white mb-2">Drag & Drop Batch CSV</h3>
          <p className="text-white/40 text-center max-w-sm mb-6">
            Upload vast sequences of corporate financial data to perform AI-driven temporal audits.
          </p>
          <div className="flex items-center gap-2 text-xs font-mono text-white/30 bg-black/50 px-3 py-1.5 rounded-md">
            <FileType className="w-3.5 h-3.5" />
            REQUIRES .CSV FORMAT
          </div>
        </div>
      ) : (
        <div className="glass-panel p-10 flex flex-col items-center justify-center">
          <Database className="w-12 h-12 text-blue-500 animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite] mb-6" />
          <h3 className="text-lg font-medium text-white mb-2">Simulating Temporal Audit...</h3>
          <p className="text-sm text-white/50 mb-8 font-mono text-center">Processing 13-month predictive sequences and SHAP temporal dependencies.</p>
          
          <div className="w-full max-w-md bg-black/50 rounded-full h-2.5 mb-2 overflow-hidden relative">
            <motion.div 
              className="bg-blue-500 h-2.5 rounded-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ ease: "linear" }}
            >
            </motion.div>
          </div>
          <div className="flex justify-between w-full max-w-md text-xs font-mono text-white/40">
            <span>PROCESSING</span>
            <span>{Math.min(100, Math.round(progress))}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
