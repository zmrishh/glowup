import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { getRecommendation } from "../services/openai.js";
import type { ApiError } from "../types.js";

export const recommendRouter = Router();

const MAX_IMAGE_BYTES = parseInt(process.env.MAX_IMAGE_BYTES ?? "10485760", 10);

const RecommendBodySchema = z.object({
  faceImage: z
    .string({ required_error: "faceImage is required" })
    .min(100, "faceImage is too short to be a valid image"),
  outfitImage: z
    .string({ required_error: "outfitImage is required" })
    .min(100, "outfitImage is too short to be a valid image"),
});

recommendRouter.post("/", async (req: Request, res: Response<unknown>): Promise<void> => {
  const parsed = RecommendBodySchema.safeParse(req.body);
  if (!parsed.success) {
    const error: ApiError = { error: parsed.error.errors[0]?.message ?? "Invalid request body" };
    res.status(400).json(error);
    return;
  }

  const { faceImage, outfitImage } = parsed.data;

  const faceBytes = Buffer.byteLength(faceImage, "base64");
  const outfitBytes = Buffer.byteLength(outfitImage, "base64");
  if (faceBytes > MAX_IMAGE_BYTES || outfitBytes > MAX_IMAGE_BYTES) {
    const error: ApiError = { error: `Each image must be under ${MAX_IMAGE_BYTES / 1024 / 1024}MB` };
    res.status(413).json(error);
    return;
  }

  try {
    const recommendation = await getRecommendation(faceImage, outfitImage);
    res.status(200).json(recommendation);
  } catch (err: unknown) {
    if (err instanceof SyntaxError) {
      const error: ApiError = { error: "AI returned an unexpected format. Please try again." };
      res.status(502).json(error);
      return;
    }
    if (err instanceof Error && err.message.includes("Missing required field")) {
      const error: ApiError = { error: "AI response was incomplete. Please try again." };
      res.status(502).json(error);
      return;
    }
    console.error("[/api/recommend] Unexpected error:", err);
    const error: ApiError = { error: "An unexpected error occurred. Please try again." };
    res.status(500).json(error);
  }
});
