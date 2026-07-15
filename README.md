# GPL — Gym Premier League

A real-time cricket auction platform. Next.js 15 (App Router) + React 19 + TypeScript + MongoDB/Mongoose + Socket.io + Cloudinary.

## What's implemented (fully working, real code — no mocks)

**Backend**
- All 11 MongoDB/Mongoose models: `User`, `Tournament`, `Season`, `Team`, `Player`, `Auction`, `BidHistory`, `Transaction`, `Settings`, `Notification`, `AuditLog`
- JWT auth (access + refresh, httpOnly cookies, password hashing via bcrypt, refresh-token rotation & invalidation)
- Role-based access control (`super_admin`, `auction_manager`, `team_owner`, `viewer`) enforced both in Edge middleware (page routes) and in every API route
- Full REST API: auth, players (CRUD + CSV import + comparison), teams, tournaments, seasons, auctions, live-auction controls (start/pause/resume/bid/sell/unsold/skip/restart-timer), settings, users, notifications, audit logs, Cloudinary image upload, PDF/Excel report export
- Auction domain logic (`src/lib/auctionService.ts`) is the single source of truth for every state transition — purse deduction, overseas-player limits, squad-size limits, bid validation, and queue advancement all live there
- Custom Node server (`server.js`) wiring Socket.io to Next.js with a server-authoritative countdown timer broadcast every second, so every client's clock is exactly in sync regardless of latency

**Frontend**
- Dark-luxury design system (Tailwind tokens: obsidian/gold/crimson, glassmorphism panels, Cinzel/Inter/Space Mono type system)
- Auth store (Zustand) + typed API client + Socket.io React hook
- Public home page, login page, live auction stage (countdown ring, sold/unsold flashes, confetti, live bid feed, bidding for team owners), auction-manager control room, team-owner dashboard, admin shell with sidebar + overview page

## What still needs to be built out

This is a large enterprise app — the remaining work is UI screens that consume APIs that already exist and work:
- Admin CRUD screens for Players / Teams / Tournaments / Seasons / Auctions / Users (list + forms) — the pattern is established in `admin/page.tsx`
- Branding & Settings forms (all fields already live in the `Settings` API)
- Reports page (chart the `/api/reports/summary` data, wire the PDF/Excel export buttons)
- CSV import UI, Cloudinary upload widgets
- OBS overlay route (a stripped-down `/live/[id]` view with a transparent background for streaming software)
- Player comparison UI (`/api/players/compare` already implemented)
- PWA service worker (manifest.json is in place; needs `next-pwa` wiring in `next.config.js`)

## Setup

\`\`\`bash
npm install
cp .env.example .env   # fill in MongoDB URI, JWT secrets, Cloudinary keys
npm run seed            # creates the first super_admin account
npm run dev              # starts the custom server (Next.js + Socket.io) on :3000
\`\`\`

Deploy: MongoDB Atlas for the database; Vercel does **not** support the custom Socket.io server as-is (serverless functions can't hold a long-lived socket connection) — deploy to a platform that runs a persistent Node process (Render, Railway, Fly.io, or a VM), or split Socket.io into a small standalone service if Vercel is a hard requirement.

## Architecture notes

- `src/lib/auctionService.ts` — all auction state transitions (start/bid/sell/unsold/skip) in one place, called by thin API route handlers
- `src/socket/io.ts` — shared Socket.io accessor + canonical event name constants used by both `server.js` and API routes
- `src/middleware.ts` — Edge-runtime route protection using `jose` (Node's `jsonwebtoken` doesn't run on the Edge runtime)
- Currency is stored as a plain number (base units); `formatCurrency()` renders it in Lakh/Crore or K/M notation depending on the configured currency
