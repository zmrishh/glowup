# GlowUp — AI Makeup Recommendation

A consumer iOS app powered by GPT-4o Vision. Upload your face and outfit to get a personalized makeup plan, then take a selfie after applying to get AI-powered correction feedback.

---

## Project Structure

```
GlowUp/
├── glowup-api/          # Node.js + TypeScript backend
│   ├── src/
│   │   ├── index.ts            # Express app entry point
│   │   ├── types.ts            # Shared TypeScript interfaces
│   │   ├── routes/
│   │   │   ├── recommend.ts    # POST /api/recommend
│   │   │   └── feedback.ts     # POST /api/feedback
│   │   └── services/
│   │       └── openai.ts       # GPT-4o Vision wrapper
│   ├── .env.example
│   └── package.json
│
└── GlowUp/              # SwiftUI iOS app (iOS 17+)
    ├── GlowUpApp.swift
    ├── Info.plist
    ├── Models/
    │   ├── MakeupRecommendation.swift
    │   └── CorrectionFeedback.swift
    ├── Networking/
    │   └── APIClient.swift
    ├── ViewModels/
    │   ├── RecommendViewModel.swift
    │   └── FeedbackViewModel.swift
    └── Views/
        ├── HomeView.swift
        ├── Shared/
        │   ├── ImagePickerView.swift
        │   └── LoadingView.swift
        ├── Recommend/
        │   ├── FaceUploadView.swift
        │   ├── OutfitUploadView.swift
        │   ├── RecommendationView.swift
        │   └── RecommendFlowView.swift
        └── Feedback/
            ├── SelfieUploadView.swift
            ├── FeedbackView.swift
            └── FeedbackFlowView.swift
```

---

## Backend Setup

```bash
cd glowup-api
cp .env.example .env
# Add your OpenAI API key to .env
npm install
npm run dev        # development with hot reload
npm run build      # compile to dist/
npm start          # run compiled output
```

**Environment variables** (`.env`):

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENAI_API_KEY` | Yes | — | Your OpenAI API key |
| `PORT` | No | `3000` | Server port |
| `MAX_IMAGE_BYTES` | No | `10485760` | Max image size per upload (bytes) |
| `RATE_LIMIT_MAX` | No | `20` | Max requests per IP per window |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | Rate limit window (ms) |

---

## iOS App Setup

1. Open `GlowUp.xcodeproj` in Xcode 15+ on macOS
2. Select a simulator or connected device (iOS 17+)
3. Update `API_BASE_URL` in `Info.plist` if your backend is not on `localhost:3000`
   - For device testing, use your Mac's local IP: `http://192.168.x.x:3000`
4. Build and run (`⌘R`)

**Required permissions** (already in Info.plist):
- Camera — for taking face/outfit/selfie photos
- Photo Library — for selecting from gallery

---

## API Reference

### `POST /api/recommend`

Request:
```json
{
  "faceImage": "<base64 JPEG>",
  "outfitImage": "<base64 JPEG>"
}
```

Response: `MakeupRecommendation` object with `skinTone`, `faceShape`, `foundation`, `eyes`, `lips`, `blush`, `highlighter`, `tips`.

### `POST /api/feedback`

Request:
```json
{
  "selfieImage": "<base64 JPEG>",
  "recommendation": { /* MakeupRecommendation */ }
}
```

Response: `CorrectionFeedback` object with `overallScore` (0–10), `wellDone[]`, `corrections[]`.

---

## Production Notes

- **API key**: Never embed the key in the iOS binary. The backend is the only place it lives.
- **Images are not stored**: All images are processed in-memory and discarded after the GPT-4o response.
- **Cost**: ~$0.01–0.03 per recommendation call (2 images), ~$0.01 per feedback call (1 image).
- **Rate limiting**: 20 requests per IP per minute by default; adjust via environment variables.
- **App Transport Security**: For device testing against a local server, add an `NSAppTransportSecurity` exception in `Info.plist` for your local IP, or use HTTPS.
