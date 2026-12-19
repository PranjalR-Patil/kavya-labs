# Kavya Labs — Web Platform (Week 1 & Week 2 Milestones)

## Overview

This repository contains the **Week 1** and **Week 2** web application for **Kavya Labs**, a Bengaluru-based artificial intelligence startup concept developed under the ANDP Simulator (Level 01). Founded by Rohan Mehta, Kavya Labs focuses on helping organizations automate repetitive workflows, derive structured insights from operational data, and improve team efficiency through practical AI software.

The application delivers a production-ready public landing page, a validated inquiry-capture backend backed by MongoDB Atlas, and **Google OAuth user authentication** via Auth.js v5 with MongoDB user persistence, protected routes (`/workspace`, `/api/user`), and session-aware navigation.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router, JavaScript `.js` / `.jsx`) |
| User Interface | React 19, Tailwind CSS v4, Lucide Icons |
| Backend Runtime | Next.js Route Handlers (Node.js) |
| Database | MongoDB Atlas via the native `mongodb` driver |
| Validation | Zod (shared client and server schema) |
| Authentication Foundation | Auth.js v5 (`next-auth@5.0.0-beta.32`, Google OAuth provider) |
| Deployment Target | Vercel |

---

## Application Architecture

The codebase is organized by responsibility to maintain a clear separation between public presentation components, server-side data access, input validation, and authentication configuration.

```text
src/
├── auth.js                              # Auth.js v5 configuration (Google OAuth + MongoDB sync)
├── lib/
│   ├── mongodb.js                       # Reusable MongoDB Atlas connection manager
│   ├── inquiries.js                     # Persistence layer for the `inquiries` collection
│   ├── users.js                         # Persistence layer for the `users` collection
│   ├── validation.js                    # Shared Zod validation and normalization logic
│   ├── rateLimit.js                     # Sliding-window rate limiter for public endpoints
│   └── siteConfig.js                    # Centralized brand, navigation, and content configuration
├── components/
│   ├── AuthProvider.jsx                 # Client SessionProvider wrapper
│   ├── BrandMark.jsx                    # Geometric SVG emblem and wordmark
│   ├── Navbar.jsx                       # Session-aware responsive navigation bar
│   ├── UserAvatar.jsx                   # Profile image with initials fallback
│   ├── SignInCard.jsx                   # Google OAuth sign-in UI with error & loading states
│   ├── SignOutButton.jsx                # Session sign-out control
│   ├── Hero.jsx                         # Primary value proposition and workspace preview
│   ├── Features.jsx                     # Core platform capabilities showcase
│   ├── Solutions.jsx                    # Practical business solutions (challenge and benefit)
│   ├── Pricing.jsx                      # Illustrative INR access tiers
│   ├── Testimonials.jsx                 # Clearly labeled sample scenarios
│   ├── ContactForm.jsx                  # Accessible lead-capture form with inline validation
│   └── Footer.jsx                       # Navigation, solutions, placeholder contact, and legal links
└── app/
    ├── layout.js                        # Root typography, SEO metadata, SessionProvider, skip link
    ├── globals.css                      # Design tokens and reduced-motion styles
    ├── icon.svg                         # Application favicon
    ├── robots.js                        # Dynamic crawler configuration
    ├── sitemap.js                       # Dynamic XML sitemap
    ├── page.js                          # Public landing page (Server Component)
    ├── sign-in/page.js                  # Google OAuth sign-in page
    ├── workspace/page.js                # Protected authenticated user workspace
    ├── privacy/page.js                  # Placeholder Privacy Policy
    ├── terms/page.js                    # Placeholder Terms of Service
    └── api/
        ├── auth/[...nextauth]/route.js  # Auth.js v5 route handlers
        ├── health/route.js              # Service and dependency status endpoint
        ├── inquiries/route.js           # Inquiry validation and persistence endpoint
        └── user/route.js                # Protected user profile endpoint
```

---

## Functional Scope (Week 1)

### Public Landing Page
- **Navigation & Hero:** Responsive navigation with smooth section scrolling, a dedicated sign-in entry point, keyboard-accessible mobile drawer, and an illustrative product workspace preview.
- **Capabilities & Solutions:** Structured overview of core AI capabilities (workflow automation, intelligent data insights, AI-powered assistance, and scalable integrations) alongside three operational use cases framed around challenges and expected benefits.
- **Illustrative Pricing & Scenarios:** Three access tiers presented in INR (`Starter`, `Growth`, and `Enterprise`) without billing or payment processing, and sample scenario cards explicitly marked as illustrative content.
- **Legal & SEO Foundations:** Semantic HTML structure, Open Graph metadata, Twitter card metadata, dynamic `robots.txt` and `sitemap.xml`, accessible focus indicators, and placeholder Privacy Policy and Terms of Service routes.

### Backend & API Layer
- **`POST /api/inquiries`** validates and normalizes incoming submissions using a shared Zod schema before persisting records to MongoDB Atlas.
- **`GET /api/user`** validates the server-side Auth.js v5 session via `auth()` and returns the authenticated user's profile from MongoDB (`401 Unauthorized` when unauthenticated).
- **Resilience & Abuse Controls:** Includes a 16 KB payload limit, content-type verification, a hidden honeypot field, sliding-window rate limiting (5 requests per 10 minutes per IP within each runtime instance), duplicate-submission prevention on the client, and structured error responses (`400`, `413`, `415`, `429`, `500`, `503`) that do not expose secrets or stack traces.
- **`GET /api/health`** reports application availability along with non-sensitive configuration status for MongoDB Atlas and Google OAuth.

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
  "status": "new",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

Recommended indexes maintained on insertion where database privileges permit:
- `{ createdAt: -1 }`
- `{ email: 1, createdAt: -1 }`
- `{ status: 1, createdAt: -1 }`

Authenticated users are persisted in the `users` collection within the same `kavya_labs` database and upserted by `googleId` or normalized `email` on sign-in:

```json
{
  "_id": "ObjectId",
  "googleId": "string",
  "email": "string (lowercased, unique)",
  "name": "string",
  "image": "string | null",
  "provider": "google",
  "role": "member",
  "createdAt": "ISODate",
  "updatedAt": "ISODate",
  "lastLoginAt": "ISODate"
}
```

Indexes maintained on `users`:
- `{ email: 1 }` (unique)
- `{ googleId: 1 }` (unique, sparse)
- `{ lastLoginAt: -1 }`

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

---

## Authentication Architecture (Week 2)

Authentication is implemented with **Auth.js v5 (`next-auth@5.0.0-beta.32`)** and **Google OAuth**, integrated with MongoDB user persistence:

- **Google OAuth Flow:** Users sign in via `/sign-in`, which redirects through Google's OAuth 2.0 consent screen and returns to `/api/auth/callback/google`.
- **Callback Endpoints:**
  - Local development: `http://localhost:3000/api/auth/callback/google`
  - Vercel production: `https://kavya-labs-67uvxmk22-pranjalr-patil.vercel.app/api/auth/callback/google`
- **MongoDB User Persistence (`users` collection):** On sign-in, `upsertGoogleUser` in `src/lib/users.js` matches by `googleId` or normalized `email` and updates `lastLoginAt` and profile fields without creating duplicate user documents.
- **Protected Routes & APIs:** `/workspace` and `GET /api/user` validate the server session via `auth()`. Unauthenticated requests are redirected to `/sign-in` (page) or receive `401 Unauthorized` (API).
- **Session & Logout:** `SessionProvider` exposes live session state to client navigation; `signOut({ callbackUrl: "/" })` clears the Auth.js session cookie and redirects to the public landing page.

---

## Deployment & Operational Notes

- **Hosting Model:** The frontend and Node.js Route Handlers deploy together as a unified Next.js application on Vercel, eliminating the need for a separate Express server.
- **Connection Reuse:** `src/lib/mongodb.js` caches the `MongoClient` promise across requests and development hot reloads to minimize connection overhead in serverless environments.
- **Rate Limiting Consideration:** The built-in rate limiter operates in memory per warm serverless instance. For strict globally synchronized throttling at high scale, it may be extended with Redis (e.g., Upstash) or edge-level firewall rules.
- **Scope Disclaimer:** Pricing tiers, dashboard visuals, sample scenario quotes, and Bengaluru contact details are illustrative placeholders created for evaluation purposes. No payment gateway, subscription checkout, or administrative analytics dashboard is included in Weeks 1–2.

---

## Architectural Rationale

- **Choice of Next.js (App Router) over standalone React:** Next.js builds on React and Tailwind CSS while adding server-side rendering (faster initial paint and stronger SEO for the public landing page), file-based routing, and colocated Node.js API Route Handlers suitable for single-project Vercel deployment. Adopting Next.js early avoids a structural migration when adding authentication and dashboard routes in Weeks 2 and 3. *(In a team environment, this framework choice is intended to be confirmed with the founder/technical lead prior to kickoff.)*
- **Early Scaffolding for Weeks 2 and 3:** MongoDB Atlas persistence (`src/lib/mongodb.js`, `src/lib/inquiries.js`), basic API abuse protections (`src/lib/rateLimit.js`), and the isolated Auth.js v5 configuration (`src/auth.js`, `/sign-in`) were intentionally laid out in Week 1 to support genuine inquiry storage and to establish clean module boundaries without expanding the public Week 1 landing-page experience. The full OAuth session flow, user dashboard, and analytics remain explicitly deferred to Weeks 2 and 3.
- **Immediate Server Rendering:** `Hero`, `Features`, `Solutions`, `Pricing`, `Testimonials`, and `Footer` are implemented as React Server Components and include explicit semantic landmarks (`id`, `aria-label`, `role="contentinfo"`, and `data-section` attributes) so primary content and CTAs render immediately in the initial HTML payload without JavaScript delays.

---

## Roadmap

- **Week 1 (Completed):** Public landing page, responsive UI, validated inquiry form, MongoDB Atlas persistence layer, and deployment readiness.
- **Week 2 (Completed):** Google OAuth sign-in via Auth.js v5, MongoDB `users` persistence, session-aware navigation, protected `/workspace` and `/api/user` routes, and sign-out flow.
- **Week 3 (Planned):** Administrative dashboard for inquiry management, user oversight, and analytics.
