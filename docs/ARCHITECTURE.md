# Architecture (frontend-first)

This repo is a **standalone Next.js** app shaped like a multi-product company: **Passenger**, **Driver**, and **Admin** surfaces share tooling but stay isolated by route groups.

## Layers

| Layer | Role |
|-------|------|
| `src/app/` | Routing, layouts, route handlers (mock BFF today). |
| `src/features/*` | Domain UI + hooks (`auth`, `rides`, `map`, …). |
| `src/components/ui` | shadcn primitives (design system). |
| `src/services` | HTTP helpers + TanStack Query keys. |
| `src/store` | Zustand client state (`trip-store` persisted in `sessionStorage`). |
| `src/websocket` | Socket.io client factory (optional until backend URL exists). |
| `realtime/` | Raw Node `ws` demo for portfolio realtime (swap for managed pub/sub later). |

## Data flow

1. **TanStack Query** wraps server reads (see `usePlaceSearch`). Mutations can optimistic-update Zustand slices.
2. **Zustand** owns ephemeral booking state across passenger screens.
3. **Next Route Handlers** (`/api/v1/*`) act as a **BFF** today; later proxy to Railway/Supabase without changing components—switch `NEXT_PUBLIC_API_BASE_URL`.

## Auth (mock)

`POST /api/v1/auth/login` sets `uc_session` HttpOnly cookie. `middleware.ts` gates `/admin/*`. Replace cookie logic with JWT + refresh when backend lands.

## Maps

Default: **MapLibre + OSM** (no token). For Mapbox/Google, add env + thin adapter in `features/map` without rewriting screens.

## CI / Docker

`.github/workflows/ci.yml` runs lint + build. `Dockerfile` produces a production image you can run behind any container host.
