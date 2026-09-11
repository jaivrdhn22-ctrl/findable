# Findable — PG Management & Discovery Platform

Findable is an end-to-end PG (paying-guest) management and room discovery application built as a TypeScript monorepo with **pnpm workspaces** and **Turborepo**.

## 🏗️ Monorepo Layout

```
/findable
  /apps
    /api          -> NestJS backend (TypeScript, Prisma, PostgreSQL, Redis, Socket.io)
    /mobile       -> React Native (Expo) app with role-aware UI (Owner + Tenant views)
    /web          -> Next.js owner dashboard scaffold (Next.js 14 App Router)
  /packages
    /shared-types -> Shared TypeScript interfaces/types for models & floorplan blueprint JSON
  package.json    -> Workspace root config
  turbo.json      -> Turborepo build pipeline configuration
  pnpm-workspace.yaml -> Workspace package mapping
```

## 🛠️ Prerequisites

- **Node.js**: `^18.0.0` or higher
- **pnpm**: `^8.0.0` or higher (`npm i -g pnpm`)
- **PostgreSQL**: PostgreSQL 14+ instance for Prisma ORM
- **Redis**: Redis 6+ instance for seat-locking and Pub/Sub

## 🚀 Getting Started

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` in `apps/api` and `apps/mobile`:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/mobile/.env.example apps/mobile/.env
```

### 3. Database Migration & Prisma Generation

```bash
cd apps/api
pnpm exec prisma db push
pnpm exec prisma generate
```

### 4. Running Development Servers

You can run all applications concurrently using Turborepo from the root:

```bash
pnpm dev
```

Or run individual apps:

- **NestJS API Server**:
  ```bash
  cd apps/api
  pnpm dev
  ```
  Runs at `http://localhost:3000`.

- **React Native Mobile (Expo)**:
  ```bash
  cd apps/mobile
  pnpm dev
  ```
  Starts Expo CLI. Press `a` for Android Emulator or `i` for iOS Simulator.

- **Next.js Owner Dashboard**:
  ```bash
  cd apps/web
  pnpm dev
  ```
  Runs at `http://localhost:3001`.

## 📦 Key Architectural Features

- **Multi-Tenant Feature Toggling**: PG owners control per-PG feature visibility via `featureConfig` JSONB in the `PG` model.
- **Interactive Blueprint Engine**: Canvas blueprint driven by room/seat coordinates (`x, y, w, h`) shared across API, mobile, and web via `packages/shared-types`.
- **Role-Aware Mobile UI**: Dynamically switches UI screens between **Owner** and **Tenant** personas based on active user context and membership status.
- **Real-Time Seat Locks**: Redis-backed seat locking and Socket.io WebSocket updates for public seat listings and join request flows.
