export interface MakeupFoundation {
  shade: string;
  coverage: string;
  finish: string;
  application: string;
}

export interface MakeupEyes {
  shape: string;
  colors: string[];
  technique: string[];
  eyeshadow: string[];
  liner: string;
  mascara: string;
}

export interface MakeupLips {
  color: string;
  finish: string;
  technique: string[];
}

export interface MakeupBlush {
  color: string;
  placement: string;
}

export interface MakeupContour {
  technique: string;
  placement: string;
}

export interface MakeupHighlighter {
  placement: string;
}

export interface MakeupRecommendation {
  skinTone: string;
  faceShape: string;
  overallVibe: string;
  foundation: MakeupFoundation;
  eyes: MakeupEyes;
  lips: MakeupLips;
  blush: MakeupBlush;
  contour: MakeupContour;
  highlighter: MakeupHighlighter;
  tips: string[];
}

export interface Correction {
  area: string;
  issue: string;
  howToFix: string;
  priority: 'high' | 'medium' | 'low';
}

export interface CorrectionFeedback {
  score: number;
  overallScore: number;
  overallImpression: string;
  wellDone: string[];
  corrections: Correction[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  skinTone: string;
  faceShape: string;
  lipColor: string;
  score?: number;
}

export type ApiError = { error: string };
