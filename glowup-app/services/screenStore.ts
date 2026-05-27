/**
 * Module-level store for passing large image data between screens
 * without serializing through navigation params.
 */
export const screenStore: {
  faceBase64: string | null;
  faceUri: string | null;
  outfitBase64: string | null;
  outfitUri: string | null;
  selfieBase64: string | null;
  selfieUri: string | null;
} = {
  faceBase64: null,
  faceUri: null,
  outfitBase64: null,
  outfitUri: null,
  selfieBase64: null,
  selfieUri: null,
};
