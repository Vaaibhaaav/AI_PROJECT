"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion } from "framer-motion";

export default function RiskMeter() {
  const { userPrediction } = useAppStore();

  if (!userPrediction) return null;

  const { score, category, explanation } = userPrediction;

  // Determine colors based on category
  const colors = {
    'Safe': { ring: 'text-green-500', bg: 'bg-green-500/10', glow: 'shadow-[0_0_40px_rgba(52,199,89,0.2)]' },
    'Warning': { ring: 'text-yellow-500', bg: 'bg-yellow-500/10', glow: 'shadow-[0_0_40px_rgba(255,204,0,0.2)]' },
    'High Risk': { ring: 'text-red-500', bg: 'bg-red-500/10', glow: 'shadow-[0_0_40px_rgba(255,59,48,0.2)]' },
  };

  const scheme = colors[category];

  // For the SVG circle
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  // Map score 0-100 to stroke-dashoffset
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`glass-panel p-8 w-full flex flex-col items-center justify-center relative overflow-hidden ${scheme.glow} transition-shadow duration-700`}>
      
      <div className="relative w-40 h-40 flex items-center justify-center mb-6">
        {/* Background Circle */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            className="text-white/5"
          />
          {/* Animated Progress Circle */}
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className={scheme.ring}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeDasharray={circumference}
          />
        </svg>

        {/* Score Display inside circle */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-4xl font-bold font-mono tracking-tighter"
          >
            {score}
          </motion.span>
          <span className="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-semibold">Score</span>
        </div>
      </div>

      <motion.div 
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center space-y-3"
      >
        <div className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider ${scheme.bg} ${scheme.ring}`}>
          {category}
        </div>
        <p className="text-white/70 text-sm leading-relaxed max-w-xs mx-auto">
          {explanation}
        </p>
      </motion.div>
    </div>
  );
}
