# PropFirmPassing

**Domain:** propfirmpassing.online  
**Stack:** Next.js 14 (App Router) · TypeScript · TailwindCSS · Supabase · Resend · NowPayments · Framer Motion

A complete prop firm challenge passing platform. Users submit prop firm accounts, pay per phase via NowPayments, and track live progress with an animated rabbit racing timeline. Admins manage submissions, update phase statuses, and control the prop firm list.

---

## Quick Start

```bash
npm install
cp .env.local.example .env.local
# fill in .env.local (see below)
npm run dev
```

---

## Environment Variables

Create `.env.local` with the following:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Resend
RESEND_API_KEY=re_xxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@propfirmpassing.online

# NowPayments
NOWPAYMENTS_API_KEY=your-nowpayments-api-key
NOWPAYMENTS_IPN_SECRET=your-ipn-secret
NOWPAYMENTS_API_URL=https://api.nowpayments.io/v1

# Site
NEXT_PUBLIC_SITE_URL=https://propfirmpassing.online

# Pricing (USD)
PHASE1_PRICE=99
PHASE2_PRICE=79
```

For Vercel, add all of these in **Project → Settings → Environment Variables**.

---

## Database Setup (Supabase)

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) → New Project.

### 2. Run the SQL migration

In your Supabase dashboard → **SQL Editor**, paste and run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

This creates: `profiles`, `prop_firms`, `submissions`, `phases` tables, RLS policies, the auto-profile trigger, and seeds 10 default prop firms.

### 3. Configure Resend SMTP for auth emails

In Supabase Dashboard → **Authentication → Settings → Custom SMTP**:

| Field | Value |
|-------|-------|
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Your Resend API key |
| Sender email | `noreply@propfirmpassing.online` |

### 4. Set the Site URL

In Supabase → **Authentication → URL Configuration**:
- Site URL: `https://propfirmpassing.online`
- Redirect URLs: `https://propfirmpassing.online/**`

---

## Making a User an Admin

Run this in the Supabase SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
```

The admin panel is then accessible at `/admin`.

---

## NowPayments Setup

### 1. Get your API key

[nowpayments.io](https://nowpayments.io) → Dashboard → Store Settings → API Keys.

### 2. Configure the IPN (webhook)

In NowPayments Dashboard → **Store Settings → IPN Settings**:
- **IPN Callback URL:** `https://propfirmpassing.online/api/webhooks/nowpayments`
- Copy the **IPN Secret** to `NOWPAYMENTS_IPN_SECRET`

The webhook handler will:
1. Verify the HMAC-SHA512 signature
2. Activate the phase (`status = 'active'`, set `start_date` and `end_date = +7 days`)
3. Send a confirmation email via Resend

### 3. Sandbox testing

For sandbox/testing, change `NOWPAYMENTS_API_URL` to:
```
https://api-sandbox.nowpayments.io/v1
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or connect your GitHub repo in the [Vercel dashboard](https://vercel.com).

**Build command:** `npm run build`  
**Output directory:** `.next`  
**Framework preset:** Next.js

---

## Features

| Feature | Route |
|---------|-------|
| Homepage | `/` |
| Sign Up | `/signup` |
| Login | `/login` |
| Forgot Password | `/forgot-password` |
| User Dashboard | `/dashboard` |
| Admin Panel | `/admin` |
| NowPayments Webhook | `/api/webhooks/nowpayments` |

### Rabbit Racing Timeline

Each phase gets a 7-day window. The `RabbitTimeline` component:
- Updates every second via `setInterval`
- Moves the 🐇 emoji from 0% → 100% of the track width
- Shows confetti on `passed` status
- Shows 💀 on `failed` / `expired` status
- Displays live countdown: `Xd Xh Xm Xs`
- Automatically calls the expire endpoint when time runs out

### Phase Lifecycle

```
pending_payment → (payment confirmed) → active → passed ✓
                                               → failed ✗
                                               → expired ✗
```

---

## Project Structure

```
propfirmpassing/
├── app/
│   ├── (auth)/          # login, signup, forgot-password
│   ├── (dashboard)/     # protected dashboard + components
│   ├── admin/           # admin panel (role-gated)
│   ├── api/
│   │   ├── webhooks/nowpayments/    # payment webhook
│   │   ├── payments/create-invoice/ # generate invoice
│   │   ├── submissions/create/      # new submission
│   │   ├── phases/expire/           # expire a phase
│   │   └── admin/                   # admin CRUD endpoints
│   ├── auth/callback/   # Supabase OAuth callback
│   ├── layout.tsx
│   ├── page.tsx         # homepage
│   └── globals.css
├── components/
│   └── Navbar.tsx
├── lib/
│   ├── supabase/        # client / server / admin helpers
│   ├── nowpayments.ts   # NowPayments API wrapper
│   └── utils.ts
├── types/index.ts
├── middleware.ts         # route protection
├── supabase/migrations/
│   └── 001_initial_schema.sql
└── .env.local.example
```
