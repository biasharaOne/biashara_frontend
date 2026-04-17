# AI Context: Boutika Web Admin Frontend

## 🧠 Project Overview
This is the **Boutika Web Admin Interface**, a Next.js-based SaaS frontend designed to interact with a multi-tenant Django backend. It serves System Admins and Tenant Owners.

## 🏗️ Architecture Strategy
Vertical slicing by feature, aligned with backend app domains. Scalable, production-ready frontend practices.

### Core Pillars:
- **Tenant Context**: Every request to the backend must be scoped.
- **Data Isolation**: Handled via JWT and optional `X-Tenant-ID` header. refere to the boutika-backend
- **Unified Auth**: Centralized login flow redirected to tenant-specific views.

## 🧩 Domain Mapping (Backend → Frontend)
- `users`/`access` → **RBAC & Profile**
- `products`/`inventory` → **Catalog & Stock Management**
- `sales`/`invoices` → **Transactions & Billing**
- `customers` → **CRM & Receivables**
- `payments` → **Cash Flow Tracking**
- `reports` → **Business Intelligence**

## ⚛️ Tech Stack
- **Framework**: Next.js 15+ (App Router), TypeScript.
- **Styling**: Tailwind CSS, Shadcn/UI, Framer Motion.
- **State management**:
  - **Server State**: TanStack Query (React Query).
  - **Client State**: Zustand.
- **Forms**: React Hook Form + Zod.
- **Auth/API**: Axios with interceptors for JWT & Tenant scoping.
- **I18n**: `next-intl` (English, French, Swahili).

## 🌍 Internationalization (i18n)
- Default: `en` (English).
- Support: `fr` (French), `sw` (Swahili).
- Strategy: Structured JSON files via `next-intl`.

## 🐳 Docker Strategy
Consistent with backend patterns:
- **Local**: Hot-reloading dev server.
- **Production**: Optimized static build or Node server.
- **Registry**: GHCR based images.

## 🔐 Authentication & Multi-tenancy
- **Header**: `X-Tenant-ID` must be dynamic based on the context.
- **Token**: Bearer JWT stored securely.
- **Lifecycle**: Login → Store Token → Fetch User/Tenant → Hydrate Dashboard.

## 🔁 Git & Development Workflow
- **Branching**: `main` (prod), `develop` (staging), `feature/*`.
- **Commits**: Conventional Commits prefixing (feat, fix, chore).
- **Process**: Feature-by-feature "vertical slicing" (Logic → API → UI).

## 🚀 Priority Roadmap (Phase 1)
1. **Docker Foundation** (compose setup).
2. **Scaffolding** (Next.js init).
3. **Auth Integration** (Login page & Interceptors).
4. **Layout System** (Sidebar, Header, Navigation).
