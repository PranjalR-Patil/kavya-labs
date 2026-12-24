# Kavya Labs — Web Platform (Week 1–3 Milestones)

## Overview

This repository contains the **Week 1**, **Week 2**, and **Week 3** web application for **Kavya Labs**, a Bengaluru-based artificial intelligence startup concept developed under the ANDP Simulator (Level 01). Founded by Rohan Mehta, Kavya Labs focuses on helping organizations automate repetitive workflows, derive structured insights from operational data, and improve team efficiency through practical AI software.

The application delivers:
- **Week 1:** Production-ready public landing page and validated inquiry-capture backend backed by MongoDB Atlas.
- **Week 2:** User authentication via Auth.js v5 supporting **Email/Password (`bcryptjs` hashing + `Credentials` provider)** and **Google OAuth**, with `/signup`, `/login`, `/sign-in`, MongoDB user persistence, and protected `/dashboard`, `/workspace`, & `/api/user` routes.
- **Week 3:** Role-based **Admin Console** (`/admin`) featuring User Management (`/admin/users`), Lead Inquiries (`/admin/inquiries`), Analytics & CSV Reports (`/admin/analytics` via Recharts), Audit Logs (`/admin/audit-logs`), Administrative Settings (`/admin/settings`), and **TaskFlow** persistent task management (`/workspace` and `/admin/tasks`, backed by `kavya_labs.tasks` and `/api/tasks`).

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router, JavaScript `.js` / `.jsx`) |
| User Interface | React 19, Tailwind CSS v4, Lucide Icons |
| Backend Runtime | Next.js Route Handlers (Node.js) |
| Database | MongoDB Atlas via the native `mongodb` driver |
| Validation | Zod (shared client and server schema) |
| Charts | Recharts (`recharts`) |
| Authentication | Auth.js v5 (`next-auth@5.0.0-beta.32`, Credentials + Google OAuth) & `bcryptjs` |
| Deployment Target | Vercel |

---

## Application Architecture

The codebase is organized by responsibility to maintain a clear separation between public presentation components, server-side data access, input validation, and authentication/authorization logic.

```text
src/
├── auth.config.js                       # Edge-safe Auth.js v5 config (httpOnly JWT cookies + route guard)
├── auth.js                              # Auth.js v5 configuration (Credentials + Google OAuth + MongoDB)
├── middleware.js                        # Edge middleware protecting /dashboard, /workspace, and /admin/*
├── lib/
│   ├── mongodb.js                       # Reusable MongoDB Atlas connection manager
│   ├── roles.js                         # Centralized RBAC roles, statuses, and audit action constants
│   ├── adminAuth.js                     # Server-side session & DB status/role verification helpers
│   ├── inquiries.js                     # Persistence & query layer for `inquiries`
│   ├── tasks.js                         # Persistence & stats layer for `tasks` (TaskFlow)
│   ├── users.js                         # Persistence, search, & management layer for `users`
│   ├── events.js                        # Non-sensitive feature usage tracking (`activity_events`)
│   ├── auditLogs.js                     # Administrative audit trail (`audit_logs`)
│   ├── settings.js                      # Global workspace settings (`settings`)
│   ├── analytics.js                     # Real MongoDB aggregations & health latency checks
│   ├── validation.js                    # Shared Zod validation and normalization logic
│   ├── rateLimit.js                     # Sliding-window rate limiter for public endpoints
│   └── siteConfig.js                    # Centralized brand, navigation, and content configuration
├── components/
│   ├── admin/
│   │   ├── AdminShell.jsx               # Responsive admin sidebar, mobile drawer, & top bar
│   │   ├── OverviewDashboard.jsx        # Summary metrics, role breakdown, & live system health
│   │   ├── UsersManager.jsx             # Searchable/filterable user table, modals, & deactivation
│   │   ├── InquiriesManager.jsx         # Lead inquiry table, message viewer, & status updates
│   │   ├── AnalyticsDashboard.jsx       # Recharts visualizations, date filters, & CSV export
│   │   ├── AuditLogsViewer.jsx          # Filterable administrative audit log viewer
│   │   └── SettingsPanel.jsx            # Administrative configuration form
│   ├── AuthProvider.jsx                 # Client SessionProvider wrapper
│   ├── BrandMark.jsx                    # Geometric SVG emblem and wordmark
│   ├── Navbar.jsx                       # Session-aware responsive navigation bar
│   ├── UserAvatar.jsx                   # Profile image with initials fallback
│   ├── SignInCard.jsx                   # Google OAuth sign-in UI with error & loading states
│   ├── LoginForm.jsx                    # Email/password + Google OAuth login form
│   ├── SignupForm.jsx                   # Email/password + Google OAuth registration form
│   ├── SignOutButton.jsx                # Session sign-out control
│   ├── Hero.jsx                         # Primary value proposition and workspace preview
│   ├── Features.jsx                     # Core platform capabilities showcase
│   ├── Solutions.jsx                    # Practical business solutions (challenge and benefit)
│   ├── Pricing.jsx                      # Illustrative INR access tiers
│   ├── Testimonials.jsx                 # Clearly labeled sample scenarios
│   ├── TasksManager.jsx                 # TaskFlow UI: stats cards, create, toggle, & delete
│   ├── ContactForm.jsx                  # Accessible lead-capture form with inline validation
│   └── Footer.jsx                       # Navigation, solutions, placeholder contact, and legal links
└── app/
    ├── layout.js                        # Root typography, SEO metadata, SessionProvider, skip link
    ├── globals.css                      # Design tokens and reduced-motion styles
    ├── icon.svg                         # Application favicon
    ├── robots.js                        # Dynamic crawler configuration
    ├── sitemap.js                       # Dynamic XML sitemap
    ├── page.js                          # Public landing page (Server Component)
    ├── login/page.js                    # Email/password & Google OAuth login page
    ├── signup/page.js                   # Email/password & Google OAuth signup page
    ├── sign-in/page.js                  # Sign-in alias route
    ├── dashboard/page.js                # Server-protected user dashboard (auth() + SignOut + TaskFlow)
    ├── workspace/page.js                # Protected authenticated user workspace
    ├── admin/
    │   ├── layout.js                    # Server-protected Admin Console layout
    │   ├── page.js                      # Dashboard overview
    │   ├── users/page.js                # User management (admin only)
    │   ├── tasks/page.js                # TaskFlow management (all authenticated roles)
    │   ├── inquiries/page.js            # Lead inquiries management (admin & analyst)
    │   ├── analytics/page.js            # Analytics & reports (admin & analyst)
    │   ├── audit-logs/page.js           # Audit logs (admin only)
    │   └── settings/page.js             # Administrative settings (admin only)
    ├── privacy/page.js                  # Placeholder Privacy Policy
    ├── terms/page.js                    # Placeholder Terms of Service
    └── api/
        ├── auth/[...nextauth]/route.js  # Auth.js v5 route handlers
        ├── auth/signup/route.js         # Credential registration API (bcrypt password hashing)
        ├── health/route.js              # Service and dependency status endpoint
        ├── inquiries/route.js           # Public inquiry validation and persistence endpoint
        ├── tasks/route.js               # TaskFlow list & create API
        ├── tasks/[id]/route.js          # TaskFlow toggle-complete & delete API
        ├── user/route.js                # Protected user profile endpoint
        └── admin/
            ├── overview/route.js        # Dashboard summary & health API
            ├── users/route.js           # List & create users API
            ├── users/[id]/route.js      # Update user role/status API
            ├── inquiries/route.js       # List lead inquiries API
            ├── inquiries/[id]/route.js  # Update inquiry status API
            ├── analytics/route.js       # Aggregated analytics API
            ├── audit-logs/route.js      # Audit log query API
            └── settings/route.js        # Administrative settings API
```

---

## Functional Scope

### Public Landing Page (Week 1)
- **Navigation & Hero:** Responsive navigation with smooth section scrolling, a dedicated sign-in entry point, keyboard-accessible mobile drawer, and an illustrative product workspace preview.
- **Capabilities & Solutions:** Structured overview of core AI capabilities (workflow automation, intelligent data insights, AI-powered assistance, and scalable integrations) alongside three operational use cases framed around challenges and expected benefits.
- **Illustrative Pricing & Scenarios:** Three access tiers presented in INR (`Starter`, `Growth`, and `Enterprise`) without billing or payment processing, and sample scenario cards explicitly marked as illustrative content.
- **Legal & SEO Foundations:** Semantic HTML structure, Open Graph metadata, Twitter card metadata, dynamic `robots.txt` and `sitemap.xml`, accessible focus indicators, and placeholder Privacy Policy and Terms of Service routes.

### Backend & API Layer
- **`POST /api/inquiries`** validates and normalizes incoming submissions using a shared Zod schema before persisting records to MongoDB Atlas.
- **`GET /api/user`** validates the server-side Auth.js v5 session and MongoDB account status (`401` when unauthenticated, `403` if deactivated).
- **Resilience & Abuse Controls:** Includes a 16 KB payload limit, content-type verification, a hidden honeypot field, sliding-window rate limiting (5 requests per 10 minutes per IP within each runtime instance), duplicate-submission prevention on the client, and structured error responses (`400`, `413`, `415`, `429`, `500`, `503`) that do not expose secrets or stack traces.
- **`GET /api/health`** reports application availability along with non-sensitive configuration status for MongoDB Atlas and Google OAuth.

### Admin Console & RBAC (Week 3)
- **Role Definitions (`src/lib/roles.js`):** Supports `admin`, `analyst`, and `viewer` roles, enforced server-side via `getVerifiedSessionUser` and `requireApiRole` (`src/lib/adminAuth.js`). Every protected request re-verifies the user's current role and `status` directly from MongoDB.
- **User Management (`/admin/users`):** Searchable, filterable, sortable, and paginated user directory with Google-based user creation, role assignment, and account deactivation/reactivation with confirmation prompts (preserving user records and protecting against self-deactivation or removing the last active admin).
- **Lead Inquiries (`/admin/inquiries`):** Searchable and filterable view of landing-page inquiries with full message inspection and status workflow (`new`, `in_review`, `resolved`).
- **Analytics & Reports (`/admin/analytics`):** Recharts visualizations (user growth & sign-in trends, feature usage, role & status distribution, day-of-week activity), `7D` / `30D` / `90D` date filters, CSV export, and live MongoDB ping health measurements.
- **Audit Logs & Settings (`/admin/audit-logs`, `/admin/settings`):** Immutable audit trail for administrative actions and configurable defaults (`defaultNewUserRole`, `allowNewGoogleSignUps`, `inquiryCaptureEnabled`).
- **TaskFlow Task Dashboard (`/workspace`, `/admin/tasks`):** Persistent MongoDB-backed task management (`src/components/TasksManager.jsx`, `src/lib/tasks.js`, `GET/POST /api/tasks`, `PATCH/DELETE /api/tasks/[id]`) featuring live stats cards (Total, Completed, Pending), task creation, completion toggling, priority badges, filter tabs, and deletion.

---

## Data Model

Submitted inquiries are persisted in the `inquiries` collection within the configured database (default: `kavya_labs`).

```json
{
  "_id": "ObjectId",
  "fullName": "string",
  "email": "string (lowercased)",
  "company": "string",
  "inquiryType": "workflow_automation | data_insights | ai_assistance | integrations | general",
  "message": "string",
  "source": "landing_page",
  "status": "new | in_review | resolved",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

Authenticated users are persisted in the `users` collection within the same `kavya_labs` database and upserted by `googleId` or normalized `email` on sign-in:

```json
{
  "_id": "ObjectId",
  "googleId": "string | null",
  "email": "string (lowercased, unique)",
  "name": "string",
  "image": "string | null",
  "provider": "google",
  "role": "admin | analyst | viewer",
  "status": "active | deactivated",
  "createdBy": "google_oauth | admin",
  "createdAt": "ISODate",
  "updatedAt": "ISODate",
  "lastLoginAt": "ISODate | null"
}
```

Additional collections used by the Admin Console & TaskFlow:
- `tasks`: Persistent user and admin tasks (`title`, `description`, `priority`, `completed`, `userId`, `userEmail`, `createdAt`, `updatedAt`).
- `activity_events`: Non-sensitive feature usage and sign-in timestamps (`eventType`, `feature`, `userId`, `metadata`, `createdAt`).
- `audit_logs`: Administrative action trail (`action`, `actorId`, `actorEmail`, `targetType`, `targetId`, `targetEmail`, `details`, `createdAt`).
- `settings`: Global workspace configuration document (`_id: "global"`).

---

## Environment Configuration

Runtime configuration is supplied exclusively through environment variables. Reference placeholders are documented in `.env.example`, while local secrets remain excluded from version control via `.gitignore`.

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Canonical application origin used for metadata, `robots.txt`, and `sitemap.xml`. |
| `MONGODB_URI` | MongoDB Atlas SRV connection string for server-side persistence. |
| `MONGODB_DB_NAME` | Optional database name override (defaults to `kavya_labs`). |
| `AUTH_SECRET` | Cryptographic secret used by Auth.js v5 session signing. |
| `AUTH_GOOGLE_ID` | Google OAuth 2.0 Client ID (Week 2 integration). |
| `AUTH_GOOGLE_SECRET` | Google OAuth 2.0 Client Secret (Week 2 integration). |
| `ADMIN_EMAILS` | Optional comma-separated list of email addresses elevated to `admin` on the server (Week 3 RBAC). |

---

## Authentication Architecture (Week 2)

Authentication is implemented with **Auth.js v5 (`next-auth@5.0.0-beta.32`)** supporting both **Email/Password (`Credentials` + `bcryptjs`)** and **Google OAuth**, integrated with MongoDB user persistence:

- **Email & Password Registration (`/signup`, `POST /api/auth/signup`):** Validates name, email, and password (minimum 8 characters), hashes passwords with `bcryptjs` (`bcrypt.hash` with cost factor 12 — plaintext passwords are never stored or returned), and persists the user in `kavya_labs.users`.
- **Credential Login (`/login`):** Verifies the email and password against the stored `passwordHash` using `bcrypt.compare()` in the Auth.js `Credentials` provider and establishes an `httpOnly` JWT session.
- **Google OAuth Flow:** Users can also sign in via Google OAuth, which redirects through Google's OAuth 2.0 consent screen and returns to `/api/auth/callback/google`.
- **Callback Endpoints:**
  - Local development: `http://localhost:3000/api/auth/callback/google`
  - Vercel production: `https://kavya-labs-67uvxmk22-pranjalr-patil.vercel.app/api/auth/callback/google`
- **MongoDB User Persistence (`users` collection):** `upsertGoogleUser` and `registerCredentialUser` in `src/lib/users.js` prevent duplicate emails and block deactivated accounts from signing in.
- **Protected Routes & APIs:** `/dashboard`, `/workspace`, `/admin/*`, `GET /api/user`, `/api/tasks/*`, and `/api/admin/*` validate the server session via `auth()` and redirect unauthenticated users to `/login` before rendering content.
- **Session & Logout:** `SessionProvider` exposes live session state to client navigation; `SignOutButton` calls `signOut({ callbackUrl: "/" })` to clear the Auth.js session cookie and redirect to the public landing page.

---

## Deployment & Operational Notes

- **Hosting Model:** The frontend and Node.js Route Handlers deploy together as a unified Next.js application on Vercel, eliminating the need for a separate Express server.
- **Connection Reuse:** `src/lib/mongodb.js` caches the `MongoClient` promise across requests and development hot reloads to minimize connection overhead in serverless environments.
- **Rate Limiting Consideration:** The built-in rate limiter operates in memory per warm serverless instance. For strict globally synchronized throttling at high scale, it may be extended with Redis (e.g., Upstash) or edge-level firewall rules.
- **Scope Disclaimer:** Pricing tiers, dashboard visuals, sample scenario quotes, and Bengaluru contact details are illustrative placeholders created for evaluation purposes. No payment gateway or subscription checkout is included.

---

## Architectural Rationale

- **Choice of Next.js (App Router) over standalone React:** Next.js builds on React and Tailwind CSS while adding server-side rendering (faster initial paint and stronger SEO for the public landing page), file-based routing, and colocated Node.js API Route Handlers suitable for single-project Vercel deployment. Adopting Next.js early avoids a structural migration when adding authentication and dashboard routes in Weeks 2 and 3. *(In a team environment, this framework choice is intended to be confirmed with the founder/technical lead prior to kickoff.)*
- **Early Scaffolding for Weeks 2 and 3:** MongoDB Atlas persistence (`src/lib/mongodb.js`, `src/lib/inquiries.js`), basic API abuse protections (`src/lib/rateLimit.js`), and the isolated Auth.js v5 configuration (`src/auth.js`, `/sign-in`) were intentionally laid out in Week 1 to support genuine inquiry storage and to establish clean module boundaries without expanding the public Week 1 landing-page experience.
- **Immediate Server Rendering:** `Hero`, `Features`, `Solutions`, `Pricing`, `Testimonials`, and `Footer` are implemented as React Server Components and include explicit semantic landmarks (`id`, `aria-label`, `role="contentinfo"`, and `data-section` attributes) so primary content and CTAs render immediately in the initial HTML payload without JavaScript delays.

---

## Roadmap

- **Week 1 (Completed):** Public landing page, responsive UI, validated inquiry form, MongoDB Atlas persistence layer, and deployment readiness.
- **Week 2 (Completed):** Google OAuth sign-in via Auth.js v5, MongoDB `users` persistence, session-aware navigation, protected `/workspace` and `/api/user` routes, and sign-out flow.
- **Week 3 (Completed):** Admin console (`/admin`) with RBAC (`admin`, `analyst`, `viewer`), searchable/filterable user management, lead inquiry management (`/admin/inquiries`), TaskFlow task dashboard (`/workspace`, `/admin/tasks`, `/api/tasks`), account deactivation, Recharts analytics & CSV export, audit logs, and administrative settings.
