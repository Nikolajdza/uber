# Uber Clone — senior frontend monolith

**Next.js 16** App Router, **TypeScript**, **Tailwind v4**, **shadcn/ui** (Base UI primitives), **Framer Motion**, **Zustand** (trip state + `sessionStorage` persist), **TanStack Query**, **React Hook Form + Zod**, **Sonner** toasts, **next-themes** (default dark).

Three product surfaces in one deploy:

| Surface | Base path | Notes |
|---------|-----------|--------|
| **Passenger** | `/` | Map (MapLibre + OSM), OSRM via BFF, booking lifecycle, raw `ws` demo. |
| **Driver** | `/driver` | Layout + shells for requests, earnings, heatmap, history. |
| **Admin** | `/admin` | Sidebar, metrics, trips table — gated by mock `uc_session` cookie. |

**Auth UI:** `/splash`, `/login`, `/register`, `/forgot-password`, `/verify-otp`, `/complete-profile` — mock login hits `POST /api/v1/auth/login` and sets HttpOnly cookie for admin.

**Apps hub:** `/portals`

## Scripts

```bash
npm run dev          # Next (Turbopack)
npm run dev:ws       # Raw WebSocket demo (port 3001)
npm run dev:all      # Next + WS together
npm run lint
npm run build
```

Copy `.env.example` → `.env.local` when needed.

## Backend later

- Set `NEXT_PUBLIC_API_BASE_URL` to your gateway; keep or replace `src/app/api/v1/*` route handlers as a BFF.
- Set `NEXT_PUBLIC_SOCKET_URL` when you add a **Socket.io** server; `src/websocket/socket-io.ts` exposes a lazy singleton.
- Map stays token-free (MapLibre). For Mapbox/Google, add env + adapter under `src/features/map` without rewriting screens.

## Docs & ops

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — layering, state, auth gate, deployment notes.
- **Docker:** `Dockerfile` (Next `output: "standalone"`).
- **CI:** `.github/workflows/ci.yml` (lint + build).

## Note (Next 16)

Build may log that the `middleware` convention is deprecated in favor of `proxy` — migrate when you adopt the new Next pattern; behavior today still gates `/admin/*`.
