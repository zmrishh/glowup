export interface Foundation {
  shade: string;
  coverage: string;
  finish: string;
}

export interface Eyes {
  eyeshadow: string[];
  liner: string;
  mascara: string;
}

export interface Lips {
  color: string;
  finish: string;
  technique: string;
}

export interface Blush {
  color: string;
  placement: string;
}

export interface Highlighter {
  placement: string;
}

export interface MakeupRecommendation {
  skinTone: string;
  faceShape: string;
  foundation: Foundation;
  eyes: Eyes;
  lips: Lips;
  blush: Blush;
  highlighter: Highlighter;
  tips: string[];
}

export interface Correction {
  area: string;
  issue: string;
  howToFix: string;
}

export interface CorrectionFeedback {
  overallScore: number;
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
