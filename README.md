# Kavya Labs — Week 1 Landing Page (ANDP Simulator Level 01)

A production-ready Next.js (App Router, JavaScript) landing page for **Kavya Labs**, a fictional Bengaluru-based AI startup founded by Rohan Mehta. Built for Week 1 with clean foundations prepared for **Week 2 (Google OAuth via Auth.js v5)** and **Week 3 (Admin Dashboard & Analytics)**.

## Tech Stack

- **Frontend:** Next.js 16 (App Router, JavaScript `.js`/`.jsx`), React 19, Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js Route Handlers (Node.js runtime)
- **Database:** MongoDB Atlas (native `mongodb` driver with connection reuse)
- **Validation:** Zod (shared client & server schema)
- **Authentication Foundation:** Auth.js v5 (`next-auth@5.0.0-beta.32`) with Google OAuth provider
- **Deployment:** Vercel

---

## Project Structure

```text
src/
├── auth.js                         # Auth.js v5 configuration (Google OAuth foundation)
├── lib/
│   ├── mongodb.js                  # Reusable MongoDB Atlas connection helper
│   ├── inquiries.js                # Repository for the `inquiries` collection
│   ├── validation.js               # Shared Zod schema & normalization helpers
│   ├── rateLimit.js                # In-memory sliding-window rate limiter
│   └── siteConfig.js               # Centralized brand, nav, features, solutions, pricing
├── components/
│   ├── BrandMark.jsx               # SVG logo mark + wordmark
│   ├── Navbar.jsx                  # Responsive header + accessible mobile menu
│   ├── Hero.jsx                    # Value proposition + illustrative workspace preview
│   ├── Features.jsx                # 4-card core feature showcase
│   ├── Solutions.jsx               # 3-card problem/benefit solutions
│   ├── Pricing.jsx                 # 3 illustrative INR access tiers
│   ├── Testimonials.jsx            # Clearly labeled illustrative sample scenarios
│   ├── ContactForm.jsx             # Accessible lead capture form with inline validation
│   └── Footer.jsx                  # Complete footer with Bengaluru placeholder info
└── app/
    ├── layout.js                   # Fonts, SEO metadata, Open Graph, skip link
    ├── globals.css                 # Tailwind v4 tokens & reduced-motion support
    ├── icon.svg                    # Brand favicon
    ├── robots.js                   # Dynamic robots.txt
    ├── sitemap.js                  # Dynamic sitemap.xml
    ├── page.js                     # Public landing page (Server Component)
    ├── sign-in/page.js             # Week 2 Auth.js v5 entry point
    ├── privacy/page.js             # Placeholder Privacy Policy
    ├── terms/page.js               # Placeholder Terms of Service
    └── api/
        ├── auth/[...nextauth]/route.js  # Auth.js v5 route handler
        ├── health/route.js              # Health & connectivity check
        └── inquiries/route.js           # POST lead inquiry handler
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` from `.env.example`:**
   ```bash
   cp .env.example .env.local
   ```

3. **Populate your environment variables in `.env.local`** (never commit this file):
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=kavya_labs
   AUTH_SECRET=<generated-secret>
   AUTH_GOOGLE_ID=<your-google-client-id>
   AUTH_GOOGLE_SECRET=<your-google-client-secret>
   ```

   To generate a strong `AUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Lint and build for production:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## MongoDB Atlas Setup & Document Structure

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create or select a cluster.
2. Under **Database Access**, create a database user with `readWrite` permission on the `kavya_labs` database.
3. Under **Network Access**, allow your development IP (and `0.0.0.0/0` for Vercel serverless deployments, or use Atlas Private Endpoint / static egress if your plan supports it).
4. Copy the Node.js SRV connection string into `MONGODB_URI` in `.env.local` and Vercel.

### `inquiries` Collection Schema

```json
{
  "_id": "ObjectId",
  "fullName": "Aarav Sharma",
  "email": "aarav@company.com",
  "company": "Acme Operations Pvt. Ltd.",
  "inquiryType": "workflow_automation",
  "message": "Looking to automate weekly operations reporting.",
  "source": "landing_page",
  "status": "new",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

Valid `inquiryType` values:
- `workflow_automation`
- `data_insights`
- `ai_assistance`
- `integrations`
- `general`

Indexes created automatically on first insert (non-fatal if restricted):
- `{ createdAt: -1 }`
- `{ email: 1, createdAt: -1 }`
- `{ status: 1, createdAt: -1 }`

### Health Check

Visit `GET /api/health` to verify:
- MongoDB connectivity (`connected` / `not_configured` / `unreachable`)
- Whether Google OAuth environment variables are configured (`true` / `false`)

No secrets or connection strings are ever returned.

---

## Google OAuth Configuration Guide (Auth.js v5)

Because this project uses **Auth.js v5 (`next-auth@5.0.0-beta.32`)**, the callback route is:

```text
/api/auth/callback/google
```

Follow these steps to enable Google sign-in for Week 2:

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (e.g., `Kavya Labs`) or select an existing project.
3. Navigate to **APIs & Services → OAuth consent screen**:
   - Choose **External** (or Internal for Google Workspace).
   - Fill in App name (`Kavya Labs`), User support email, and Developer contact email.
   - Add your Google account under **Test users** while the app is in Testing mode.
4. Navigate to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
5. Select **Web application** and give it a name (e.g., `Kavya Labs Web`).
6. Under **Authorized JavaScript origins**, add:
   - Local development: `http://localhost:3000`
   - Production (after deploying): `https://<your-actual-vercel-domain>`
7. Under **Authorized redirect URIs**, add:
   - Local development: `http://localhost:3000/api/auth/callback/google`
   - Production (after deploying): `https://<your-actual-vercel-domain>/api/auth/callback/google`
8. Copy the generated **Client ID** and **Client Secret**.
9. Add them to `.env.local` (never commit them):
   - `AUTH_GOOGLE_ID=<Client ID>`
   - `AUTH_GOOGLE_SECRET=<Client Secret>`
   - `AUTH_SECRET=<random 32-byte base64 secret>`
10. Add the same environment variables in **Vercel → Project Settings → Environment Variables** for Production (and Preview/Development if needed).
11. After deploying to Vercel, update Google Cloud Console's **Authorized JavaScript origins** and **Authorized redirect URIs** with your real deployed domain.
12. Test locally at `http://localhost:3000/sign-in` and on your production domain at `/sign-in`.

---

## Deploying to Vercel

1. Push this repository to GitHub (confirm `.env.local` is ignored by Git).
2. Import the repository into [Vercel](https://vercel.com/).
3. Keep the default **Next.js** framework preset.
4. Configure Environment Variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_APP_URL` — your real deployed HTTPS URL (no trailing slash)
   - `MONGODB_URI` — your MongoDB Atlas SRV connection string
   - `MONGODB_DB_NAME` — `kavya_labs` (optional override)
   - `AUTH_SECRET` — strong random secret for Auth.js v5
   - `AUTH_GOOGLE_ID` — Google OAuth Client ID (when ready for Week 2)
   - `AUTH_GOOGLE_SECRET` — Google OAuth Client Secret (when ready for Week 2)
5. Deploy. Vercel builds and serves both the landing page and Next.js Route Handlers (`/api/inquiries`, `/api/health`, `/api/auth/[...nextauth]`) together.
6. Verify `/api/health` and submit a test inquiry on the live site to confirm MongoDB Atlas persistence.

---

## Notes on Scope (Week 1)

- **Pricing & Testimonials:** Clearly labeled as illustrative placeholders; no Stripe/billing integration is included.
- **Abuse Protection:** `/api/inquiries` uses Zod validation, a 16 KB body limit, a hidden honeypot field, and a lightweight per-instance sliding-window rate limiter (5 requests per 10 minutes per IP).
- **Rate Limiting Caveat:** In serverless environments, in-memory rate limiting is per warm instance. For strict global limits at scale, pair it with Upstash Redis or Vercel Firewall rules.
- **Security:** `.env.local` is excluded via `.gitignore`; no secrets are hardcoded or exposed to client components.
