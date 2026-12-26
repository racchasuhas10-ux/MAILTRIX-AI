# Mailtrix AI integration notes

## Included in this update
- Google OAuth sign-in route with state validation.
- Session-backed connected/disconnected status.
- Read-only Gmail inbox metadata endpoint: `/api/gmail/messages`.
- Google Calendar upcoming-events endpoint: `/api/calendar/events`.
- Connect / disconnect button in the website header.
- Existing Gemini email drafting endpoint retained.

## Required environment variables
Backend (Render): `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL`, `SESSION_SECRET`, `NODE_ENV=production`.
Frontend (Vercel): `VITE_API_URL=https://mailtrix-ai-backend.onrender.com`.

Google OAuth redirect URI must exactly equal:
`https://mailtrix-ai-backend.onrender.com/auth/google/callback`

For local development use `GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback`, `FRONTEND_URL=http://localhost:5173`, and `VITE_API_URL=http://localhost:3001`.

Install dependencies with `npm install` after extracting. Do not upload `.env`; enter secrets only in your local environment file and hosting provider's environment settings.

## Important limitations
This is a deadline/demo integration, not production-ready multi-user authentication. Express's default in-memory session store is temporary and sessions/tokens can be lost on backend restart or redeploy. Use a persistent session store and encrypted token database before real users. Gmail endpoint returns message metadata/snippets only; it does not send, delete, or modify email. Calendar endpoint reads upcoming events; calendar writes are not implemented. Inbox, Today and Security screens still contain sample/demo content and must not be presented as live mailbox analysis.
