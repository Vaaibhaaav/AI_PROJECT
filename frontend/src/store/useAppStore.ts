import { create } from 'zustand';

type AppMode = 'user' | 'corporate';

export interface UserPredictionResult {
  score: number;
  category: 'Safe' | 'Warning' | 'High Risk';
  explanation: string;
}

export interface CorporateRow {
  customer_id: string;
  risk_score: number;
  persona: 'Stable' | 'Spiraling' | 'Recovering';
  interpretation_confidence: number;
  temporal_attention: number[];
  supporting_metrics: {
    p2_slope: number;
    volatility_index: number;
  };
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
