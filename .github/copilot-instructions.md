# Copilot instructions for this repo

Purpose: make AI agents productive quickly in this Vite + React (TS) + Tailwind + shadcn-ui + Supabase app. Prefer concrete edits over advice.

- Project shape
  - SPA routed with react-router under `src/App.tsx` → `/`, `/login`, `/signup`, `/onboarding`, `/chat`, fallback `*`.
  - Design system: shadcn-ui components in `src/components/ui/*` and Tailwind config in `tailwind.config.ts`. Use the `@` alias for `src/*` (see `vite.config.ts` and `tsconfig.json`).
  - State/query: `@tanstack/react-query` with a singleton `QueryClient` in `App.tsx`.

- Build/run/lint (PowerShell)
  - Dev: `npm run dev` (Vite, port 8080 per `vite.config.ts`).
  - Build: `npm run build` (use `build:dev` for a dev-mode bundle).
  - Preview: `npm run preview`.
  - Lint: `npm run lint` (ESLint 9 + typescript-eslint).

- Auth and session rules (Supabase)
  - Client: `src/lib/supaClient.tsx` creates the Supabase client (persistSession + autoRefreshToken true). Do not hardcode keys—prefer env vars when contributing; existing file contains inline keys.
  - Hooks: `src/hooks/useAuth.ts` is the canonical source for auth state, token refresh, and redirects. Use it rather than duplicating `supabase.auth.*` in components.
  - Route protection: use `src/components/ProtectedRoute.tsx` or `withAuth.tsx` HOC for pages that require a valid session. Both check near-expiry tokens (~5 min buffer) and handle refresh via `utils/supabaseEvents.ts`.
  - JWT helpers in `src/utils/authUtils.ts` and `src/utils/supabaseEvents.ts` centralize isExpired/refreshSession and onAuthStateChange wiring—reuse these instead of rolling your own.
  - I DO EDGE FUNCTIONS USING SUPABASE DASHBOARD NOT THE CLI
- Onboarding flow
  - Page: `src/pages/Onboarding.tsx` orchestrates a 9-step flow using components in `src/components/onboarding/*`.
  - Persistence: `src/lib/onboardingRepo.ts.saveUserOnboarding` upserts to `user_onboarding` (by `user_id`) and then flags `onboarding_completed` in user metadata. Use `withAuthRetry` for Supabase writes.

- Chat and AI integration
  - Entry page: `src/pages/Chat.tsx` composes sidebar, conversation, and input. Local state holds `chatHistory`, `images`, `documents`.
  - AI service: `src/lib/aiService.tsx` is the sole façade for model calls. It selects input mode (text/image/multimodal/document), uses Gemini's document recognition for extracting text and context, builds optional document context via:
    - uploaded files provided by the user, or
    - RAG search using Supabase Edge Function `search-chunks` (invoked with auth token).
  - Model setup: `src/lib/geminiCall.tsx` gets a Google Generative AI client and exposes `GEMINI_MODELS` + `getModelForInput`. Use that—don’t instantiate clients ad-hoc.
  - Files: `src/components/chat/DocumentsView.tsx` lists/uploads to Supabase Storage bucket `uploadedfiles` under `${userId}/...`. After upload, it invokes Edge Function `process-documents` with the access token to kick off ingestion.

- Conventions and patterns
  - Imports use `@/` paths; keep that consistent.
  - Keep auth-sensitive calls behind `withAuthRetry` and obtain tokens via `supabase.auth.getSession()` when invoking Edge Functions (`Authorization: Bearer <token>`).
  - For document context, prefer `AIService.searchUploadedDocuments(query)` over bespoke queries; it already shapes results to `{ name, content, type }`.
  - UI uses Tailwind classes and shadcn primitives; match existing patterns in `ConversationView`, `ChatInput`, `DocumentsView`.

- Example patterns
  - Protecting a page: wrap element in `<ProtectedRoute>{...}</ProtectedRoute>` or export component through `withAuth(MyPage)`.
  - Calling an Edge Function with auth:
    - `const { data: s } = await supabase.auth.getSession();`
    - `await supabase.functions.invoke('function-name', { body: {...}, headers: { Authorization: \`Bearer ${s?.session?.access_token}\` } })`
  - AI message processing: `await AIService.processMessage(message, images, documents, 'TEXT')` returns `{ text, model, inputType }`.

  - Gotchas
  - Token near-expiry: always consider the 5-minute buffer. Use helpers instead of manual timestamps.
  - Document recognition is handled by Gemini; ensure files are supported by Gemini's API for best results. `extractTextFromDocument` returns fallback strings on failure—don’t assume content exists.
  - Storage paths are namespaced by user ID; when renaming, use `storage.move(oldPath, newPath)` and keep extensions.

- Where to look
  - Routing and providers: `src/App.tsx`, `src/main.tsx`.
  - Auth: `src/hooks/useAuth.ts`, `src/components/ProtectedRoute.tsx`, `src/components/withAuth.tsx`, `src/utils/*`.
  - AI: `src/lib/aiService.tsx`, `src/lib/geminiCall.tsx`.
  - Files/RAG: `src/components/chat/DocumentsView.tsx`, `src/lib/aiService.tsx` (searchUploadedDocuments).
  - Onboarding: `src/pages/Onboarding.tsx`, `src/lib/onboardingRepo.ts`.
