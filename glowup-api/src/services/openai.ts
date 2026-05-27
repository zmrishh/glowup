import OpenAI from "openai";
import type { MakeupRecommendation, CorrectionFeedback } from "../types";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const RECOMMEND_SYSTEM_PROMPT = `You are a professional makeup artist and color consultant with 15 years of experience.
Analyze the provided face photo and outfit photo, then return a precise, personalized makeup recommendation as JSON.

Return ONLY valid JSON matching this exact schema — no markdown, no extra text:
{
  "skinTone": "string (e.g. 'medium warm')",
  "faceShape": "string (e.g. 'oval')",
  "overallVibe": "string (1 sentence describing the look, e.g. 'A warm, editorial daytime look with soft drama at the eyes.')",
  "foundation": {
    "shade": "string (e.g. 'NC25 or equivalent warm beige')",
    "coverage": "string (light/medium/full)",
    "finish": "string (matte/satin/dewy)",
    "application": "string (tool and technique, e.g. 'Damp beauty sponge, stipple lightly')"
  },
  "eyes": {
    "shape": "string (recommended eye shape technique, e.g. 'Soft almond')",
    "colors": ["array of 2-3 shadow color names to use"],
    "technique": ["array of 2-3 application technique steps"],
    "eyeshadow": ["array of 2-3 shade+placement descriptions"],
    "liner": "string (technique + color)",
    "mascara": "string (style recommendation)"
  },
  "lips": {
    "color": "string (specific shade name)",
    "finish": "string (matte/gloss/satin/sheer)",
    "technique": ["array of 1-2 application technique steps"]
  },
  "blush": {
    "color": "string (shade + tone)",
    "placement": "string (where and how to apply)"
  },
  "contour": {
    "technique": "string (light/medium/sculpt)",
    "placement": "string (where to apply for this face shape)"
  },
  "highlighter": {
    "placement": "string (where to apply based on face shape)"
  },
  "tips": ["array of 3-5 specific application tips tailored to this person"]
}`;

const FEEDBACK_SYSTEM_PROMPT = `You are a professional makeup artist reviewing a client's makeup application.
You will be given a selfie showing the applied makeup, along with the original recommendation they were following.

Evaluate how well the makeup matches the recommendation, then return honest, constructive feedback as JSON.
Be specific about each face area. Scores should reflect real accuracy — most people score 5-7, not 9-10.

Return ONLY valid JSON matching this exact schema — no markdown, no extra text:
{
  "score": number (0-10, one decimal, same as overallScore),
  "overallScore": number (0-10, one decimal allowed),
  "overallImpression": "string (1-2 sentences summarizing the look)",
  "wellDone": ["array of 2-4 specific things they did well"],
  "corrections": [
    {
      "area": "string (e.g. 'Foundation', 'Eyeshadow', 'Lip color', 'Blush placement')",
      "issue": "string (specific problem observed)",
      "howToFix": "string (concrete corrective step)",
      "priority": "string (high/medium/low based on visual impact)"
    }
  ]
}
If the makeup matches the recommendation excellently in all areas, corrections can be an empty array.`;

function buildImageContent(base64: string, label: string) {
  const mimeType = detectMimeType(base64);
  return {
    type: "image_url" as const,
    image_url: {
      url: `data:${mimeType};base64,${base64}`,
      detail: "high" as const,
    },
    // label is for our reference, not sent to the API
  };
}

function detectMimeType(base64: string): "image/jpeg" | "image/png" | "image/webp" {
  const prefix = base64.substring(0, 12);
  if (prefix.startsWith("/9j/")) return "image/jpeg";
  if (prefix.startsWith("iVBOR")) return "image/png";
  if (prefix.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

export async function getRecommendation(
  faceImageBase64: string,
  outfitImageBase64: string
): Promise<MakeupRecommendation> {
  const response = await client.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    max_tokens: 1500,
    messages: [
      { role: "system", content: RECOMMEND_SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Here is my face photo (first image) and the outfit I'm wearing (second image). Please give me a detailed makeup recommendation.",
          },
          buildImageContent(faceImageBase64, "face"),
          buildImageContent(outfitImageBase64, "outfit"),
        ],
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("OpenAI returned an empty response");

  const parsed = JSON.parse(raw) as MakeupRecommendation;
  validateRecommendation(parsed);
  return parsed;
}

export async function getFeedback(
  selfieBase64: string,
  recommendation: MakeupRecommendation
): Promise<CorrectionFeedback> {
  const recommendationText = JSON.stringify(recommendation, null, 2);

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    max_tokens: 1000,
    messages: [
      { role: "system", content: FEEDBACK_SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Here is the original makeup recommendation I was following:\n\n${recommendationText}\n\nAnd here is my selfie after applying the makeup. Please evaluate how well I followed the recommendation and give me honest feedback.`,
          },
          buildImageContent(selfieBase64, "selfie"),
        ],
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("OpenAI returned an empty response");

  const parsed = JSON.parse(raw) as CorrectionFeedback;
  validateFeedback(parsed);
  return parsed;
}

function validateRecommendation(data: unknown): asserts data is MakeupRecommendation {
  const r = data as Record<string, unknown>;
  const required = ["skinTone", "faceShape", "foundation", "eyes", "lips", "blush", "highlighter", "tips"];
  for (const key of required) {
    if (!(key in r)) throw new Error(`Missing required field: ${key}`);
  }
  const typed = data as MakeupRecommendation;
  if (!Array.isArray(typed.tips)) {
    throw new Error("Field 'tips' must be an array");
  }
  if (!Array.isArray(typed.eyes?.eyeshadow)) {
    throw new Error("Field 'eyes.eyeshadow' must be an array");
  }
}

function validateFeedback(data: unknown): asserts data is CorrectionFeedback {
  const f = data as Record<string, unknown>;
  if (typeof f.overallScore !== "number") throw new Error("Missing or invalid 'overallScore'");
  if (!Array.isArray(f.wellDone)) throw new Error("Missing or invalid 'wellDone'");
  if (!Array.isArray(f.corrections)) throw new Error("Missing or invalid 'corrections'");
}
