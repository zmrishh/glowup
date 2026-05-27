import type { MakeupRecommendation, CorrectionFeedback } from '../types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.7;

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        (data as { error?: string }).error ?? `Request failed (${response.status})`,
        response.status,
      );
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.');
    }
    throw new ApiError('Network error. Check your connection and try again.');
  } finally {
    clearTimeout(timeout);
  }
}

export async function getRecommendation(
  faceBase64: string,
  outfitBase64: string,
): Promise<MakeupRecommendation> {
  return post<MakeupRecommendation>('/api/recommend', {
    faceImage: faceBase64,
    outfitImage: outfitBase64,
  });
}

export async function getFeedback(
  selfieBase64: string,
  recommendation: MakeupRecommendation,
): Promise<CorrectionFeedback> {
  return post<CorrectionFeedback>('/api/feedback', {
    selfieImage: selfieBase64,
    recommendation,
  });
}

export { ApiError };
export { MAX_DIMENSION, JPEG_QUALITY };
