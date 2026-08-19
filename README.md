# Fantasy Draft Tracker

A live draft tool: real 2026 projections (FFToday + CBS Sports blended),
custom scoring/roster settings, value-based drafting (VBD), tiers, mock
draft simulation, pick predictor, bye conflicts, draft grade, and a full
draft board.

## Run locally

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Deploy to Vercel

**Option A — via GitHub (recommended for updates year to year):**
1. Push this folder to a new GitHub repo
2. Go to https://vercel.com/new, import the repo
3. Vercel auto-detects Vite — just click Deploy
4. You get a permanent URL (e.g. `your-project.vercel.app`)

**Option B — via Vercel CLI (no GitHub needed):**
```bash
npm install -g vercel
vercel
```
Follow the prompts. Deploys directly from this folder.

## Updating next season

The projection data lives in `src/App.jsx` in the `SEED` array near the top
(and the `BYE_WEEKS`, `REAL_ADP` constants). To refresh for a new season:
1. Ask Claude to pull fresh projections and regenerate the SEED data, OR
2. Manually edit the raw stat lines in SEED

After editing, just `git push` (if using GitHub) — Vercel auto-redeploys.
Update the `DATA_UPDATED` constant so the in-app freshness label stays
accurate.
