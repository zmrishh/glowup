import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { getFeedback } from "../services/openai";
import type { ApiError } from "../types";

export const feedbackRouter = Router();

const MAX_IMAGE_BYTES = parseInt(process.env.MAX_IMAGE_BYTES ?? "10485760", 10);

const FoundationSchema = z.object({
  shade: z.string(),
  coverage: z.string(),
  finish: z.string(),
  application: z.string().optional().default(''),
});

const EyesSchema = z.object({
  shape: z.string().optional().default(''),
  colors: z.array(z.string()).optional().default([]),
  technique: z.array(z.string()).optional().default([]),
  eyeshadow: z.array(z.string()).optional().default([]),
  liner: z.string().optional().default(''),
  mascara: z.string().optional().default(''),
});

const LipsSchema = z.object({
  color: z.string(),
  finish: z.string(),
  technique: z.union([z.string(), z.array(z.string())]).transform((v) =>
    Array.isArray(v) ? v : [v],
  ),
});

const BlushSchema = z.object({
  color: z.string(),
  placement: z.string(),
});

const ContourSchema = z.object({
  technique: z.string().optional().default(''),
  placement: z.string().optional().default(''),
});

const HighlighterSchema = z.object({
  placement: z.string(),
});

const RecommendationSchema = z.object({
  skinTone: z.string(),
  faceShape: z.string(),
  overallVibe: z.string().optional().default(''),
  foundation: FoundationSchema,
  eyes: EyesSchema,
  lips: LipsSchema,
  blush: BlushSchema,
  contour: ContourSchema.optional().default({ technique: '', placement: '' }),
  highlighter: HighlighterSchema,
  tips: z.array(z.string()),
});

const FeedbackBodySchema = z.object({
  selfieImage: z
    .string({ required_error: "selfieImage is required" })
    .min(100, "selfieImage is too short to be a valid image"),
  recommendation: RecommendationSchema,
});

feedbackRouter.post("/", async (req: Request, res: Response<unknown>): Promise<void> => {
  const parsed = FeedbackBodySchema.safeParse(req.body);
  if (!parsed.success) {
    const error: ApiError = { error: parsed.error.errors[0]?.message ?? "Invalid request body" };
    res.status(400).json(error);
    return;
  }

  const { selfieImage, recommendation } = parsed.data;

  const selfieBytes = Buffer.byteLength(selfieImage, "base64");
  if (selfieBytes > MAX_IMAGE_BYTES) {
    const error: ApiError = { error: `Selfie image must be under ${MAX_IMAGE_BYTES / 1024 / 1024}MB` };
    res.status(413).json(error);
    return;
  }

  try {
    const feedback = await getFeedback(selfieImage, recommendation);
    res.status(200).json(feedback);
  } catch (err: unknown) {
    if (err instanceof SyntaxError) {
      const error: ApiError = { error: "AI returned an unexpected format. Please try again." };
      res.status(502).json(error);
      return;
    }
    if (err instanceof Error && err.message.includes("Missing or invalid")) {
      const error: ApiError = { error: "AI response was incomplete. Please try again." };
      res.status(502).json(error);
      return;
    }
    console.error("[/api/feedback] Unexpected error:", err);
    const error: ApiError = { error: "An unexpected error occurred. Please try again." };
    res.status(500).json(error);
  }
});
