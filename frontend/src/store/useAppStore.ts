import { create } from 'zustand';

type AppMode = 'user' | 'corporate';

export interface UserPredictionResult {
  score: number;
  category: 'Safe' | 'Warning' | 'High Risk';
  explanation: string;
}

export interface CorporateRow {
  customer_id: string;
  probability_of_default: number;
  trend: 'up' | 'down';
  p2_sequence: number[]; // 13 months
  shap_values: Record<string, number>; // Features mapped to SHAP values
}

interface AppState {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  // User Mode State
  userPrediction: UserPredictionResult | null;
  setUserPrediction: (result: UserPredictionResult | null) => void;
  // Corporate Mode State
  corporateData: CorporateRow[];
  setCorporateData: (data: CorporateRow[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: 'user',
  setMode: (mode) => set({ mode }),
  userPrediction: null,
  setUserPrediction: (result) => set({ userPrediction: result }),
  corporateData: [],
  setCorporateData: (data) => set({ corporateData: data })
}));
