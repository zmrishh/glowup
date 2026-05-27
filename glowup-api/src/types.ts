export interface Foundation {
  shade: string;
  coverage: string;
  finish: string;
  application: string;
}

export interface Eyes {
  shape: string;
  colors: string[];
  technique: string[];
  eyeshadow: string[];
  liner: string;
  mascara: string;
}

export interface Lips {
  color: string;
  finish: string;
  technique: string[];
}

export interface Blush {
  color: string;
  placement: string;
}

export interface Contour {
  technique: string;
  placement: string;
}

export interface Highlighter {
  placement: string;
}

export interface MakeupRecommendation {
  skinTone: string;
  faceShape: string;
  overallVibe: string;
  foundation: Foundation;
  eyes: Eyes;
  lips: Lips;
  blush: Blush;
  contour: Contour;
  highlighter: Highlighter;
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

export interface ApiError {
  error: string;
}

export interface RecommendRequest {
  faceImage: string;
  outfitImage: string;
}

export interface FeedbackRequest {
  selfieImage: string;
  recommendation: MakeupRecommendation;
}
