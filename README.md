
# EcoTracker 🌱
### Sustainability Intelligence for Indian Manufacturing SMEs

**Measure emissions. Discover hotspots. Plan reductions. Report with confidence.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20EcoTracker-16a34a?style=for-the-badge)](https://ecotracker-gamma.vercel.app/)
[![Framework](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

**Live Application:** https://ecotracker-gamma.vercel.app/

---

## 1. Overview

EcoTracker is a sustainability and carbon-emissions tracking dashboard designed with Indian manufacturing SMEs in mind.

Manufacturing businesses generate emissions through electricity consumption, fuel usage, transportation, purchased materials, and waste management. However, many smaller organizations lack accessible tools to understand their environmental impact, identify major emission sources, and plan measurable reductions.

EcoTracker brings these activities together in one interactive platform.

It enables users to:

- Monitor emissions across Scope 1, Scope 2, and Scope 3.
- Record and manage operational activities.
- Calculate estimated CO₂-equivalent emissions.
- Identify high-emission operational hotspots.
- Generate rule-based sustainability insights.
- Explore emission-reduction scenarios.
- View structured sustainability reporting templates.
- Track data quality and maintain an activity audit trail.

The goal is to make sustainability information easier to understand and turn into actionable operational decisions.

## 2. Problem Statement

Small and medium-sized manufacturing businesses face several challenges when managing their environmental impact.

### Key problems

**Fragmented environmental data**

Information about electricity, fuel, logistics, materials, and waste is often maintained in separate spreadsheets or records.

**Limited emissions visibility**

Businesses may know their operational expenses but struggle to understand which activities contribute most to their carbon footprint.

**Difficulty identifying hotspots**

Without consolidated analytics, it is difficult to identify the processes responsible for the largest share of emissions.

**Lack of actionable insights**

Recording emissions alone does not explain where improvements should be made or which reduction initiatives should be prioritized.

**Reporting complexity**

Organizing sustainability information into structured reporting formats can be challenging for organizations with limited resources.

### Our approach

EcoTracker combines activity tracking, emissions calculations, analytics, data-quality checks, reduction planning, and reporting previews in one dashboard.

## 3. Proposed Solution

EcoTracker provides a centralized sustainability intelligence platform that transforms operational activity data into understandable emissions information.

The application follows a simple workflow:

1. Record operational activities.
2. Calculate estimated emissions using emission factors.
3. Categorize emissions into Scope 1, 2, and 3.
4. Analyze trends and identify hotspots.
5. Generate insights based on available data.
6. Explore potential emission-reduction scenarios.
7. Review and export structured sustainability information.

This workflow helps users move from raw operational data toward more informed sustainability decisions.

## 4. Core Features

### 4.1 Sustainability Dashboard

The main dashboard provides an overview of an organization's estimated carbon footprint.

Features include:

- Total emissions overview.
- Scope-wise emissions breakdown.
- Key performance indicator cards.
- Monthly emissions visualization.
- Emission hotspots.
- Recent operational activities.
- Data-confidence information.

### 4.2 Scope-Based Emissions Tracking

EcoTracker organizes emissions using the three commonly used GHG Protocol scope categories.

| Scope | Description | Example activities |
|---|---|---|
| Scope 1 | Direct emissions from owned or controlled sources | Diesel and natural gas consumption |
| Scope 2 | Indirect emissions from purchased energy | Purchased electricity |
| Scope 3 | Other indirect value-chain emissions | Business travel, freight, purchased materials, waste |

This classification helps organizations understand where their emissions originate.

### 4.3 Activity Management

Users can record and manage operational activities through an interactive activity-management interface.

Implemented functionality includes:

- Add new activities.
- Edit existing records.
- Delete activities.
- Search activities.
- Filter activity records.
- Sort activity information.
- Validate activity inputs.
- Enter custom CO₂e values where supported.
- Export activity information to CSV.

### 4.4 Emissions Calculation Engine

The application estimates emissions using activity data and corresponding emission factors.

**Basic calculation:**

`Estimated emissions (kg CO₂e) = Activity data × Emission factor`

Where required, unit conversions are applied before calculating emissions.

Illustrative demo emission factors include:

| Activity | Illustrative emission factor |
|---|---:|
| Electricity | 0.72 kg CO₂e/kWh |
| Diesel | 2.68 kg CO₂e/L |
| Natural gas | 2.02 kg CO₂e/SCM |
| Business travel | 0.16 kg CO₂e/km |
| Freight | 0.85 kg CO₂e/km |
| Waste | 0.42 kg CO₂e/kg |
| Purchased materials | 1.45 kg CO₂e/kg |

These values are illustrative demonstration inputs and are not represented as certified or universally applicable emission factors.

Actual organizational calculations should use appropriate, documented, and verified emission factors for the relevant geography, reporting period, units, and methodology.

### 4.5 Emission Hotspot Analysis

EcoTracker highlights activities and operational categories that contribute significantly to estimated emissions.

This helps users:

- Identify major emission sources.
- Understand the distribution of their carbon footprint.
- Prioritize high-impact operational areas.
- Identify where reduction initiatives may be most valuable.

### 4.6 Sustainability Insights

The Insights module provides deterministic, rule-based observations derived from available activity and emissions data.

These insights help users understand:

- Significant emission contributors.
- Scope-wise emission patterns.
- Changes supported by available comparison data.
- Potential areas requiring operational attention.

The application does not currently claim to use a trained AI or machine-learning model. Its insights are generated using application logic and available data.

### 4.7 Emission Reduction Planner

The Planner module allows users to explore potential emission-reduction scenarios.

It supports evaluating how changes in selected operational parameters may affect estimated emissions.

The purpose is to help users explore possible improvements before implementing real-world initiatives.

Scenario results are estimates and should not be interpreted as guaranteed emission reductions.

### 4.8 Sustainability Reports

The Reports module provides structured reporting previews inspired by common sustainability reporting concepts.

Available reporting views include:

- BRSR Core-oriented reporting preview.
- GHG Inventory summary.
- CCTS-oriented reporting preview.
- Executive summaries.
- Emissions breakdowns.
- Reporting data exports.

These are demonstration templates, not certified regulatory submissions or declarations of compliance.

### 4.9 Data Quality and Audit Trail

EcoTracker includes supporting features intended to improve transparency and data awareness.

These include:

- Data-quality analysis.
- Data-confidence indicators.
- Activity history and audit-trail information.
- Calculation transparency.
- Validation of activity records.
- Clear handling of unavailable comparison data.

The application avoids presenting fabricated historical comparisons when sufficient previous-period data is unavailable.

### 4.10 Local Data Persistence

The current application uses browser `localStorage` to retain user changes.

This allows activity records and other supported application changes to persist in the same browser.

**Current limitation:** The application does not yet have a cloud database, authentication system, or multi-user synchronization. Data is not automatically shared between different browsers or devices.

---

## 5. Technology Stack

EcoTracker is built using a modern frontend technology stack.

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Tailwind CSS v4 | Styling and responsive layouts |
| Recharts | Data visualization and charts |
| Lucide React | Interface icons |
| Browser localStorage | Local data persistence |
| Vercel | Application deployment |

### Why this stack?

- **Next.js:** Provides application routing and an efficient React-based development experience.
- **React:** Supports reusable and interactive UI components.
- **TypeScript:** Helps catch type-related issues during development.
- **Tailwind CSS:** Enables consistent and responsive styling.
- **Recharts:** Provides interactive visualizations for emissions analysis.
- **localStorage:** Enables a functional demonstration without requiring paid backend infrastructure.
- **Vercel:** Simplifies deployment and hosting.

---

## 6. System Architecture

The current architecture is designed as a lightweight browser-based application.

```text
                 USER
                   |
                   v
          Next.js Application
                   |
                   v
          React User Interface
                   |
          +--------+--------+
          |        |        |
          v        v        v
       Dashboard Activities Reports
          |        |        |
          +--------+--------+
                   |
                   v
         Application Logic Layer
                   |
          +--------+---------+
          |        |         |
          v        v         v
      Emissions Insights Reduction
      Calculations  Logic   Planner
          |        |         |
          +--------+---------+
                   |
                   v
           Recharts Analytics
                   |
                   v
          Browser localStorage
```

The application currently performs its core calculations and data operations within the client-side application.

A cloud backend and centralized database are planned future improvements.

---

## 7. Project Structure

The project follows a modular Next.js application structure.

```text
ecotracker-hackathon/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── emissions/
│   │   ├── activities/
│   │   ├── insights/
│   │   ├── planner/
│   │   ├── reports/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── charts/
│   │   ├── dashboard/
│   │   └── ...
│   │
│   ├── data/
│   │   └── demoData.ts
│   │
│   ├── lib/
│   │   ├── calculations.ts
│   │   └── ...
│   │
│   └── types/
│       └── ecotracker.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

*Note: This is a high-level representation of the project structure. Additional files and components are present in the implementation.*

---

## 8. Getting Started

Follow these instructions to run EcoTracker locally.

### Prerequisites

Install the following:

- Node.js (LTS recommended)
- npm
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/kritikaaverse/ecotracker.git
```

### Step 2: Navigate to the project directory

```bash
cd ecotracker
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Visit:

```text
http://localhost:3000
```

The application should now be running locally.

### Additional commands

Run the production build:

```bash
npm run build
```

Run the production server after building:

```bash
npm start
```

Run TypeScript checks:

```bash
npx tsc --noEmit
```

Run linting:

```bash
npm run lint

# EcoTracker — Industrial Carbon Accounting & Sustainability Intelligence

EcoTracker is a tenant-isolated, full-stack Next.js 16 + PostgreSQL + Prisma carbon accounting platform built for industrial SMEs and manufacturers. It preserves all interactive analytics, Scope 1–3 modeling, deterministic insights, reduction planning, data-quality checks, and executive reporting while replacing prototype `localStorage` persistence with server-side PostgreSQL, role-based access control (RBAC), immutable audit logging, and security-hardened APIs.

---

## Architecture Overview

```
Browser (Next.js App Router + React 19 + Tailwind CSS v4 + Recharts)
  ├── Public Routes: /login (Auth), /demo (Read-Only Synthetic Sandbox)
  └── Protected Routes: /, /emissions, /activities, /insights, /planner, /reports, /settings
         │
         ▼
Next.js 16 Proxy (`src/proxy.ts`)
  ├── Security Headers (CSP, X-Frame-Options: DENY, nosniff, Referrer-Policy, HSTS)
  ├── Origin-Validated CORS (no wildcard `*`)
  └── Optimistic Session Cookie Gate -> Redirects unauthenticated pages to `/login`
         │
         ▼
Authenticated Route Handlers (`src/app/api/**`)
  ├── `requireAuthContext(permission)` -> DB-verified session + OrganizationMembership RBAC
  ├── Zod `.strict()` Validation (rejects unknown fields / mass assignment / bad IDs)
  ├── Sliding-Window Rate Limiter (`src/lib/security/rateLimit.ts`)
  └── Service & Domain Layer (`src/lib/services/*`, `src/lib/domain/emissions.ts`)
         ├── Server-Side Emissions Calculation & Unit Conversion
         ├── Immutable `calculationContext` Factor Snapshots
         ├── Transactional Mutations (`prisma.$transaction`) + Append-Only `AuditLog`
         └── Formula-Injection-Safe CSV / JSON Exports (`src/lib/security/csv.ts`)
         │
         ▼
PostgreSQL (Neon / Supabase / Local Docker Postgres) via Prisma ORM
```

---

## Technology Stack

- **Framework:** Next.js 16.5.1 (App Router, Turbopack, `proxy.ts`)
- **UI:** React 19, TypeScript (strict), Tailwind CSS v4, Recharts, Lucide React
- **Database & ORM:** PostgreSQL + Prisma ORM (`@prisma/client` v6)
- **Validation & Security:** Zod v4, Node async `crypto.scrypt` + `timingSafeEqual`, HMAC-SHA256 signed DB sessions
- **Testing:** Vitest (`tests/unit`, `tests/security`, `tests/integration`)

---

## Database Schema Overview (`prisma/schema.prisma`)

Every organization-owned entity is linked to `organizationId` and isolated by server-side session membership:

- **`User`** — Email, name, `scrypt` password hash (`scrypt$v1$<salt>$<hash>`), `isActive`, `lastLoginAt`
- **`Session`** — SHA-256 `tokenHash`, `userId`, `activeOrganizationId`, `expiresAt`, `revokedAt` (server-side invalidation on logout)
- **`Organization`** — Plant profile, location, sector, turnover, production output, grid region, baseline
- **`OrganizationMembership`** — `(userId, organizationId)` unique pair with `MembershipRole`: `OWNER | ADMIN | ANALYST | VIEWER`
- **`OrganizationSettings`** — Spike alert threshold, intensity target, default KPI unit, notification flags
- **`ReportingPeriod`** — Period boundaries (`startDate`, `endDate`, `comparisonStartDate`, `comparisonEndDate`, `status`)
- **`EmissionFactor`** — Versioned factors (`OFFICIALLY_SOURCED`, `ORG_DEFINED`, `ILLUSTRATIVE`, `CUSTOM`) with `source`, `version`, `effectiveFrom`, `effectiveTo`
- **`ActivityRecord`** — Activity quantities, server-computed `co2eKg`, immutable `calculationContext` JSON snapshot, `verificationStatus` (`UNVERIFIED | UNDER_REVIEW | VERIFIED | REJECTED`), `verifiedById`, `verifiedAt`, `idempotencyKey`
- **`ReductionInitiative`** — Abatement levers with `status`, `adoptionPct`, and `maxAnnualAbatementTco2e`
- **`PlannerScenario`** — Persisted what-if reduction parameters per organization
- **`AuditLog`** — Append-only server audit trail (`actorId`, `actorEmail`, `action`, `entityType`, `entityId`, `beforeState`, `afterState`, `createdAt`)
- **`Notification`** — Organization-scoped alert feed

---

## Authentication & Role-Based Authorization

- **Session Handling:** `POST /api/auth/login` verifies credentials with `scryptSync` + `timingSafeEqual`, creates a DB `Session` row (8-hour TTL), and sets an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) HMAC-signed cookie (`ecotracker_session`).
- **Logout Invalidation:** `POST /api/auth/logout` sets `revokedAt` on the database session and clears the cookie.
- **Tenant Resolution:** `requireAuthContext()` resolves `activeOrganizationId` and `role` strictly from the user's server-side `Session` and `OrganizationMembership` in PostgreSQL. Client-supplied `organizationId` parameters are never trusted.
- **Role Permissions (`src/lib/security/rbac.ts`):**
  - **OWNER:** Full organization control, including managing Admins/Owners, settings, factors, verification, deletion, and exports.
  - **ADMIN:** Manage activities, verification states, emission factors, organization profile/settings, and Analyst/Viewer members (cannot promote to or modify Owners/Admins).
  - **ANALYST:** Create and edit activity records, manage initiatives/scenarios, view audit logs, and export reports. Cannot delete records, verify/reject records, or change org settings/members.
  - **VIEWER:** Read-only access to dashboards, analytics, audit logs, and exports.

### Safe Demo Experience

- Navigating to `/demo` launches a **Read-Only Demo Sandbox** backed strictly by synthetic `src/data/demoData.ts` data. No private database records are exposed and no backend writes are allowed.
- When `ALLOW_DEMO_MODE="true"` is set in `.env`, `/login` displays seeded evaluation account email hints for testing the 4 RBAC roles and cross-tenant isolation (`owner@vindhya-demo.in` vs EcoForge users). Set `ALLOW_DEMO_MODE="false"` in private production deployments.

---

## API Endpoints

| Endpoint | Methods | Purpose & Auth |
| --- | --- | --- |
| `/api/health` | `GET` | Non-sensitive DB & demo configuration status |
| `/api/auth/login` | `POST` | Rate-limited credential login + DB session creation |
| `/api/auth/logout` | `POST` | Revokes DB session + clears cookie |
| `/api/auth/session` | `GET` | Current authenticated user, organizations & permissions |
| `/api/auth/switch-organization` | `POST` | Switches active org after verifying DB membership |
| `/api/workspace` | `GET` | Single-request dashboard snapshot (KPIs, charts, quality, audit) |
| `/api/organizations` | `GET`, `PATCH` | Authorized org list; update active org (`org:update`) |
| `/api/members` | `GET`, `POST` | List/add org members (`members:read` / `members:manage`) |
| `/api/members/[id]` | `PATCH` | Update member role with hierarchy enforcement |
| `/api/activities` | `GET`, `POST` | Paginated/filtered/sorted ledger + server-calculated create |
| `/api/activities/[id]` | `PATCH`, `DELETE` | Tenant-isolated update (recalculates) & delete |
| `/api/activities/[id]/verify` | `POST` | Verify / Under review / Reject (`activity:verify`) |
| `/api/emission-factors` | `GET`, `POST` | List active catalog; create versioned factor (`factor:manage`) |
| `/api/emission-factors/[id]` | `PATCH` | Update org-owned factor without mutating past records |
| `/api/emissions/summary` | `GET` | Period KPIs, monthly series, breakdown, data quality |
| `/api/emissions/hotspots` | `GET` | Period emission hotspots |
| `/api/insights` | `GET` | Deterministic variance & share insights |
| `/api/initiatives` | `GET`, `POST` | List/create reduction initiatives |
| `/api/initiatives/[id]` | `PATCH` | Update initiative status & adoption percentage |
| `/api/scenarios` | `GET`, `PATCH` | Read/persist what-if simulator parameters |
| `/api/reports` | `GET` | Authorized JSON or formula-safe CSV export + audit log |
| `/api/audit` | `GET` | Paginated read-only audit history (`audit:read`) |
| `/api/settings` | `GET`, `PATCH` | Organization workspace thresholds & preferences |
| `/api/notifications/read` | `POST` | Mark organization notifications as read |

---

## Security Measures

1. **Input & Mass Assignment Protection:** All request bodies and query parameters are validated with Zod `.strict()` schemas (`src/lib/validation/schemas.ts`), rejecting unexpected properties, invalid dates, non-positive quantities, and invalid IDs (`400`).
2. **SQL Injection & XSS Protection:** All database queries use parameterized Prisma ORM queries. No raw SQL string concatenation or `dangerouslySetInnerHTML` is used.
3. **CSV Formula Injection Protection:** `sanitizeCsvCell` (`src/lib/security/csv.ts`) neutralizes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` using a leading single quote (`'`).
4. **Rate Limiting:** Sliding-window rate limiting (`src/lib/security/rateLimit.ts`) protects login (`10 req / 15 min`), writes (`60 req / min`), exports (`20 req / min`), and reads (`180 req / min`).
5. **Security Headers, CORS & CSRF:** `src/proxy.ts` and `next.config.ts` enforce `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` (prod), `poweredByHeader: false`, origin-checked CORS without wildcards, and `Origin` / `Referer` / `Sec-Fetch-Site` CSRF validation on mutations.
6. **Immutable Calculation & Audit Integrity:** `ActivityRecord.calculationContext` snapshots the factor value, unit, version, and formula at calculation time so updating an `EmissionFactor` never silently alters historical emissions. `AuditLog` is protected both at the API layer (no update/delete routes) and at the PostgreSQL layer (`audit_log_immutable_guard` trigger in `prisma/migrations/0002_audit_immutability/migration.sql`).

---

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecotracker?schema=public"
SESSION_SECRET="replace-with-a-long-random-hex-secret-at-least-32-chars"
ALLOW_DEMO_MODE="true"
DEMO_SEED_PASSWORD="EcoTracker!Demo2026"
ALLOWED_ORIGINS="http://localhost:3000"
```

Generate a strong `SESSION_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
(feat: add secure multi-tenant PostgreSQL backend)
```

---
## 9. Demo Environment

**Live Demo:** https://ecotracker-gamma.vercel.app/

The deployed application includes illustrative manufacturing demo data to demonstrate the platform's functionality.

The demonstration organizations and activity records are fictional.

The demo is intended to showcase:

1. Dashboard overview.
2. Scope-wise emissions.
3. Activity recording and management.
4. Emission calculations.
5. Hotspot identification.
6. Sustainability insights.
7. Reduction planning.
8. Reporting previews.
9. Data-quality information.

### Important demonstration notes

- Demo records are synthetic.
- Emission factors are illustrative.
- Calculated emissions are estimates.
- Reporting screens are previews.
- Browser-local changes are not synchronized between users.
- Users should not enter confidential company information into the demonstration.

---

## 10. Innovation and Key Differentiators

EcoTracker is designed to bring multiple sustainability-management capabilities into one accessible interface.

Its key differentiators include:

**1. Integrated sustainability workflow**

Instead of focusing only on carbon calculations, the platform connects activity tracking, analysis, insights, reduction planning, and reporting.

**2. SME-oriented approach**

The project focuses on making sustainability information easier to understand for smaller manufacturing businesses.

**3. Scope-based emissions visibility**

The platform organizes operational data across Scope 1, Scope 2, and Scope 3.

**4. Action-oriented analytics**

Hotspot identification and scenario planning help users explore where operational improvements may have the greatest impact.

**5. Transparency in calculations**

The platform emphasizes understandable calculations, data-quality information, and honest comparison availability.

**6. Accessible demonstration**

The application is built with a lightweight technology stack and can be explored through a browser without requiring paid infrastructure.

---

## 11. Limitations and Current Scope

EcoTracker is currently a functional prototype and demonstration application.

The following capabilities are not yet implemented:

- Cloud-based database.
- User authentication and role-based access.
- Multi-user collaboration.
- Cross-device data synchronization.
- Automated integration with electricity meters or industrial systems.
- Automated retrieval of verified emission factors.
- Certified emissions verification.
- Official regulatory report submission.
- AI or machine-learning-based emissions predictions.

The current application should not be used as a substitute for a verified corporate greenhouse-gas inventory or professional sustainability audit.

---

## 12. Future Scope

EcoTracker can be expanded into a more comprehensive sustainability-management platform.

Planned improvements include:

### Cloud Infrastructure
- Centralized database.
- Secure user authentication.
- Organization-specific workspaces.
- Multi-user access and collaboration.
- Cloud backup and synchronization.

### Verified Emission Data
- Integration with documented Indian emission-factor sources.
- Version-controlled emission factors.
- Source references and calculation documentation.
- Improved factor selection and unit conversion.

### Advanced Analytics
- Historical trend analysis.
- Emission forecasting.
- More advanced reduction optimization.
- AI-assisted sustainability recommendations.
- Anomaly detection in activity records.

### Industrial Integrations
- Electricity meter integrations.
- IoT-based activity monitoring.
- Automated fuel and energy data collection.
- ERP and operational system integrations.

### Reporting and Compliance Workflows
- More comprehensive BRSR reporting workflows.
- Improved GHG inventory documentation.
- Evidence and document management.
- Review and approval workflows.
- Exportable reporting packages.

These improvements would help move EcoTracker from a browser-based prototype toward a scalable sustainability-management solution.

---

## 13. Target Users

EcoTracker is primarily designed for:

- Small and medium-sized manufacturing enterprises.
- Sustainability and ESG teams.
- Factory and plant managers.
- Operations managers.
- Environmental consultants.
- Organizations beginning their carbon-accounting journey.

---

## 14. Project Objective

The broader objective of EcoTracker is to make sustainability management more accessible, understandable, and actionable for manufacturing businesses.

By connecting operational activity data with emissions calculations and reduction-planning tools, EcoTracker aims to help businesses understand their environmental impact and make better-informed decisions.

**A more sustainable operation begins with better visibility.**

---

## 15. Author

**Developed by:** Kritika

**GitHub:** [@kritikaaverse](https://github.com/kritikaaverse)

**Project Repository:** [EcoTracker](https://github.com/kritikaaverse/ecotracker)

**Live Application:** [ecotracker-gamma.vercel.app](https://ecotracker-gamma.vercel.app/)

---

## 16. Acknowledgements and References

The project draws on established concepts in greenhouse-gas accounting and sustainability reporting.

Useful references for further understanding:

- [GHG Protocol – Corporate Standard](https://ghgprotocol.org/corporate-standard)
- [GHG Protocol – Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance)
- [GHG Protocol – Corporate Value Chain (Scope 3) Standard](https://ghgprotocol.org/corporate-value-chain-scope-3-standard)
- [Bureau of Energy Efficiency – India](https://beeindia.gov.in/)
- [Ministry of Environment, Forest and Climate Change – India](https://moef.gov.in/)

These references provide background and context. Their inclusion does not imply certification, endorsement, or regulatory approval of EcoTracker.

---

**EcoTracker — Measure. Understand. Reduce.** 🌍
## Local Development, Migrations & Seeding

1. **Install dependencies & generate Prisma Client:**
   ```bash
   npm install
   npm run prisma:generate
   ```

2. **Start a free-tier PostgreSQL database** (either [Neon](https://neon.tech), [Supabase](https://supabase.com), or local Docker Postgres):
   ```bash
   docker run --name ecotracker-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ecotracker -p 5432:5432 -d postgres:16
   ```

3. **Apply database migrations and seed initial data:**
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000/login](http://localhost:3000/login) (or [http://localhost:3000/demo](http://localhost:3000/demo) for the read-only sandbox).

---

## Testing & Verification Commands

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run lint        # ESLint (eslint-config-next)
npm test            # Vitest unit, security & API integration tests
npm run build       # Production Next.js build
npm audit           # Dependency vulnerability check
```

---

## Deployment Instructions (Vercel + Neon / Supabase)

1. Provision a free-tier PostgreSQL database on **Neon** or **Supabase** and copy the pooled `DATABASE_URL` (with `?sslmode=require`).
2. Push the repository to GitHub and import it into **Vercel**.
3. Configure the following Environment Variables in Vercel Project Settings:
   - `DATABASE_URL`
   - `SESSION_SECRET` (64-char random hex)
   - `ALLOWED_ORIGINS` (your production `https://...vercel.app` URL)
   - `ALLOW_DEMO_MODE` (`"false"` for private production, or `"true"` for hackathon judging)
   - `DEMO_SEED_PASSWORD` (if seeding demo accounts)
4. Run migrations & seed against your production/staging database from your CI or local terminal:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
5. Build command on Vercel: `npx prisma generate && npm run build`.

---

## Known Limitations & Non-Certification Notice

- **Rate Limiter Storage:** The built-in rate limiter uses an in-memory sliding window per server instance; for multi-region serverless scale, back `checkRateLimit` with Redis/Upstash or PostgreSQL.
- **No Self-Service Public Registration:** To prevent unauthorized tenant creation, new organization members are provisioned by an organization `OWNER` or `ADMIN` via `/settings` (`POST /api/members`).
- **No Regulatory Certification Claim:** Seeded demo multipliers and user-entered factors do not constitute BRSR, GHG Protocol, or CCTS compliance certification without independent third-party assurance.
- **Local Verification Note:** In environments without a running PostgreSQL server, `npm test` exercises API route integration, RBAC, transactions, and tenant isolation against an in-memory transactional Prisma test double; run `npm run prisma:migrate && npm run prisma:seed` against PostgreSQL before live runtime testing.
(feat: add secure multi-tenant PostgreSQL backend)
