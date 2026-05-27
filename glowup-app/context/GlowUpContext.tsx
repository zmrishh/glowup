import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { MakeupRecommendation, CorrectionFeedback, HistoryEntry } from '../types';

interface GlowUpState {
  currentRecommendation: MakeupRecommendation | null;
  currentFeedback: CorrectionFeedback | null;
  history: HistoryEntry[];
  hasOnboarded: boolean;
}

type Action =
  | { type: 'SET_RECOMMENDATION'; payload: MakeupRecommendation }
  | { type: 'SET_FEEDBACK'; payload: CorrectionFeedback }
  | { type: 'CLEAR_RECOMMENDATION' }
  | { type: 'SET_ONBOARDED' }
  | { type: 'ADD_HISTORY'; payload: HistoryEntry };

const SAMPLE_HISTORY: HistoryEntry[] = [
  { id: '1', date: '2026-05-24', skinTone: 'Medium warm', faceShape: 'Oval', lipColor: 'Dusty rose matte', score: 8.4 },
  { id: '2', date: '2026-05-20', skinTone: 'Medium warm', faceShape: 'Oval', lipColor: 'Berry satin', score: 7.1 },
  { id: '3', date: '2026-05-15', skinTone: 'Medium warm', faceShape: 'Oval', lipColor: 'Nude gloss' },
];

const initialState: GlowUpState = {
  currentRecommendation: null,
  currentFeedback: null,
  history: SAMPLE_HISTORY,
  hasOnboarded: false,
};

function reducer(state: GlowUpState, action: Action): GlowUpState {
  switch (action.type) {
    case 'SET_RECOMMENDATION':
      return { ...state, currentRecommendation: action.payload, currentFeedback: null };
    case 'SET_FEEDBACK':
      return { ...state, currentFeedback: action.payload };
    case 'CLEAR_RECOMMENDATION':
      return { ...state, currentRecommendation: null, currentFeedback: null };
    case 'SET_ONBOARDED':
      return { ...state, hasOnboarded: true };
    case 'ADD_HISTORY':
      return { ...state, history: [action.payload, ...state.history] };
    default:
      return state;
  }
}

interface GlowUpContextValue {
  state: GlowUpState;
  dispatch: React.Dispatch<Action>;
}

const GlowUpContext = createContext<GlowUpContextValue | null>(null);

export function GlowUpProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <GlowUpContext.Provider value={{ state, dispatch }}>
      {children}
    </GlowUpContext.Provider>
  );
}

export function useGlowUp() {
  const ctx = useContext(GlowUpContext);
  if (!ctx) throw new Error('useGlowUp must be used within GlowUpProvider');
  return ctx;
}
