"use client";

import { useAppStore } from "@/store/useAppStore";
import InputForm from "./InputForm";
import RiskMeter from "./RiskMeter";
import { motion } from "framer-motion";

export default function UserModeView() {
  const { userPrediction } = useAppStore();

  return (
    <div className="w-full flex flex-col md:flex-row gap-8 items-start justify-center pt-8">
      <div className="w-full md:w-[45%] max-w-md shrink-0">
        <InputForm />
      </div>
      
      {userPrediction && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-[45%] max-w-md flex items-center justify-center shrink-0"
        >
          <RiskMeter />
        </motion.div>
      )}
    </div>
  );
}
