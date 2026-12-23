# MoveMind — Fair customizable Rock Paper Scissors

A no-login browser game built for the Itransition task. React + Vite + TypeScript frontend, Express + TypeScript backend, Bootstrap CSS framework, HMAC-SHA256 computer-move commitment, configurable odd move count, drag/drop ordering, and a rule assistant.

## How rules work
Moves are ordered in a circular list. For `n` odd moves, each move beats the next `(n-1)/2` moves in the list and loses to the other half. The default order `Rock, Scissors, Paper` gives standard RPS.

## Local setup
Requirements: Node.js 20+.

Terminal 1:
```bash
cd backend
npm install
npm run dev
```
API runs at `http://localhost:4000`.

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (usually `http://localhost:5173`).

## Deploy
### Backend on Render
- Create a new Web Service from the repository, root directory `backend`.
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add environment variable `CLIENT_ORIGIN` with your deployed frontend URL (or `*` for demo).
- Render provides `PORT` automatically.

### Frontend on Vercel
- Import repository, set Root Directory to `frontend`.
- Build command `npm run build`; output directory `dist`.
- Environment variable `VITE_API_URL` = your Render backend URL, e.g. `https://your-game-api.onrender.com`.
- Redeploy after setting environment variable.

## HMAC fairness
`POST /api/commit` randomly chooses a computer move, generates a random nonce, and returns HMAC-SHA256(move, nonce) before player selection. `POST /api/play` reveals the previously committed move and nonce. The frontend recomputes HMAC using Web Crypto and verifies it. This demonstrates commit/reveal fairness, not a formal guarantee against a malicious server operator; production would additionally publish the protocol and independently audit server behavior.

## AI assistant
The in-app assistant answers matchup and strategy questions using the current rules locally. This is a deterministic natural-language helper, not a hosted LLM. If the optional requirement specifically expects generative AI, connect a provider from the backend (never expose an API key in frontend code).

## Limits
- Move count: 3–21, odd only.
- Move titles must be unique and non-empty.
- Game rounds are held in backend memory for up to 10 minutes; no user account or persistence.
