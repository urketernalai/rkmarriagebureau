# 💍 Marriage Bureau & Matrimony Application

A modern, secure, responsive Indian Marriage Bureau full-stack application built with **Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma ORM, and Razorpay payment integration**.

Designed with a royal Indian matrimonial aesthetic utilizing a **White, Royal Maroon (`#800020`), Royal Gold (`#D4AF37`), and Cream (`#FDFBF7`)** color palette.

---

## 🌟 Key Highlights & Architectural Priorities

- **Mobile OTP Authentication**: Secure Indian phone verification (`+91`) with rate-limiting, resend cooldown, attempt limits, and duplicate account prevention.
- **Automatic Unique Matrimony ID Generation**: Transactional, atomic sequence generator producing permanent identifiers (`MB100001`, `MB100002`, ...). Case-normalized searching (`mb100001` -> `MB100001`).
- **Strict Contact Number Privacy**: Registered phone numbers are **hidden by default** across all public cards, match searches, ID lookups, and unauthenticated endpoints. Only authorized, authenticated members with valid entitlements can unlock contact details with explicit profile-owner consent.
- **Three Exact Membership Plans**:
  - **Basic**: ₹5,000 for 2 months. Contact unlock: ₹100 / profile (valid for 1 calendar month).
  - **Premium**: ₹10,000 for 6 months. Contact unlock: ₹50 / profile (valid for 1 calendar month).
  - **Extended**: ₹12,000 for 12 months. Contact unlock: **100% FREE (₹0)** throughout active membership.
- **Independent Matrimony ID Search**: Prominently featured on the Homepage, Member Dashboard, Search Matches page, and Dedicated Search page (`/search/id`). Standardized error response when not found: *"No matching profile found. Please check the Matrimony ID and try again."*
- **Advanced Multi-Filter Match Search**: Filter by gender, age, religion, community, education, occupation, income range, state, and city. Excludes own profile and suspended accounts.
- **Separate Revenue Accounting**: Membership subscriptions and individual contact unlocks are recorded and reported in distinct ledger tables.
- **Comprehensive Admin Portal**: Metrics dashboard, profile verification/moderation, report resolution, and administrative audit logging.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict typing)
- **Styling**: Tailwind CSS with custom Indian Matrimony design system
- **Database**: SQLite via Prisma ORM (production ready for PostgreSQL / Supabase / Firestore)
- **Authentication**: Phone OTP with cryptographic JWT and HTTP-only secure cookies
- **Payment Gateway**: Razorpay with server-side HMAC-SHA256 signature verification and sandbox testing simulator
- **Icons**: Lucide React

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js v18.0.0 or higher
- npm v9.0.0 or higher

### 2. Installation
```bash
# Install dependencies
npm install

# Generate Prisma Client & Sync Database
npx prisma generate
npx prisma db push

# Seed realistic initial data (Admin, 3 Membership Plans, 8 Verified Profiles)
npm run seed
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. Build for Production
```bash
npm run build
npm start
```

---

## 🔑 Evaluation & Test Credentials

### Administrator Portal
- **URL**: `http://localhost:3000/admin`
- **Mobile Number**: `+919876543210`
- **Security Admin PIN**: `998877`

### Sample Member Accounts (Pre-Seeded)
| Matrimony ID | Name | Gender | Profession | Membership | Phone (Hidden by default) |
|---|---|---|---|---|---|
| **MB100001** | Aarav Sharma | Male (32 yrs) | Software Architect | Basic (₹5,000) | `+919820011001` |
| **MB100002** | Ananya Iyer | Female (30 yrs) | Investment Banker | Premium (₹10,000) | `+919820011002` |
| **MB100003** | Dr. Rohan Deshmukh | Male (33 yrs) | Orthopaedic Surgeon | Extended (₹12,000) | `+919820011003` |
| **MB100004** | Pooja Agarwal | Female (29 yrs) | Chartered Accountant | Active Member | `+919820011004` |
| **MB100005** | Vikramaditya Rathore | Male (35 yrs) | Civil Services (IAS) | Active Member | `+919820011005` |
| **MB100006** | Dr. Sneha Reddy | Female (31 yrs) | Dermatologist (MD) | Active Member | `+919820011006` |
| **MB100007** | Gurpreet Singh Bhatia | Male (32 yrs) | Data Science Lead | Active Member | `+919820011007` |
| **MB100008** | Rhea Sen | Female (29 yrs) | Architect & Urbanist | Active Member | `+919820011008` |

> In development mode (`SMS_PROVIDER="MOCK"`), entering any 10-digit mobile number generates a real 6-digit OTP code which is displayed directly on the screen or banner for instant evaluation. The default code `123456` is also supported.

---

## 💳 Membership Comparison & Contact Unlock Rules

| Feature | Basic Plan | Premium Plan | Extended Plan |
|---|---:|---:|---:|
| **Membership Fee** | ₹5,000 | ₹10,000 | ₹12,000 |
| **Validity** | 2 Months | 6 Months | 12 Months (1 Year) |
| **Match Search** | Included | Included | Included |
| **Matrimony ID Search** | Included | Included | Included |
| **Shortlist & Interests** | Included | Included | Included |
| **Contact Unlock Fee** | ₹100 / profile | ₹50 / profile | **FREE (₹0)** |
| **Contact Validity** | 1 Calendar Month | 1 Calendar Month | Free during 12-month membership |

### Entitlement Expiry Logic:
- For **Basic** and **Premium** members: a paid contact entitlement remains valid for its full stated **1 calendar month** period even if the underlying membership lapses, subject to the profile owner's continued consent.
- For **Extended** members: contact access is a 100% free benefit tied directly to the active 12-month membership and expires when the membership ends unless renewed.

---

## 🔒 Contact Privacy Architecture

1. **Database Decoupling**: Phone numbers are stored on the `User` authentication record, while search queries query the sanitized `MatrimonyProfile` entity.
2. **Backend Gatekeeping**: Phone numbers are never transmitted in search responses, ID previews, or public profile objects.
3. **Double Verification**: A contact is only returned if:
   - The requester is authenticated.
   - An active membership exists.
   - A valid `ContactEntitlement` is present.
   - The target profile owner has `contactSharingConsent = true`.
4. **Consent Control**: Profile owners can pause or resume contact sharing anytime at `/dashboard/privacy`.

---

## 🗺️ Complete Application Sitemap (41 Pages & API Endpoints)

### Public & Registration
- `/` — Homepage (Hero, Prominent ID search bar, Quick match search, Featured profiles, Plans, Testimonials, FAQ)
- `/about` — About Us
- `/how-it-works` — Step-by-Step Guide
- `/contact` — Bureau Help Desk & Contact
- `/search` — Advanced Matrimonial Match Search
- `/search/id` — Dedicated Matrimony ID Search
- `/profile/[id]` — Full Profile Details & Contact Unlock
- `/membership` — Membership Plans & Comparison Matrix
- `/register/profile` — 7-Step Matrimonial Registration Form
- `/register/success` — Registration Success & Matrimony ID Display
- `/payment/checkout` — Payment Checkout & Gateway
- `/payment/success` — Official Payment Receipt
- `/privacy-policy` — DPDP Act Privacy Policy
- `/terms` — Terms and Conditions
- `/refund-policy` — Refund & Cancellation Policy

### Member Dashboard
- `/dashboard` — Member Hub & Status
- `/dashboard/profile/edit` — Edit My Profile
- `/dashboard/preferences` — Partner Preferences
- `/dashboard/shortlists` — Shortlisted Profiles
- `/dashboard/interests` — Expressions of Interest (Received & Sent)
- `/dashboard/contacts` — Unlocked Contacts & History
- `/dashboard/payments` — Payment History & Receipts
- `/dashboard/privacy` — Privacy Settings & Deletion Request
- `/dashboard/notifications` — Notification Alerts

### Administrator Portal
- `/admin` — Operations Dashboard (Stats, Profile Moderation, Payment Audit, Reports, Audit Trail)

### Backend API Routes
- `/api/auth/send-otp`
- `/api/auth/verify-otp`
- `/api/auth/me`
- `/api/auth/logout`
- `/api/auth/admin-login`
- `/api/profile/save`
- `/api/profile/me`
- `/api/profile/consent`
- `/api/search/by-id`
- `/api/search/matches`
- `/api/membership/plans`
- `/api/payment/create-order`
- `/api/payment/verify`
- `/api/payment/history`
- `/api/contact/check`
- `/api/contact/unlock`
- `/api/interactions/shortlist`
- `/api/interactions/shortlists`
- `/api/interactions/interest`
- `/api/interactions/interests`
- `/api/interactions/notifications`
- `/api/interactions/report`
- `/api/admin/stats`
- `/api/admin/profiles`
- `/api/admin/profile-action`
- `/api/admin/payments`
- `/api/admin/reports`
- `/api/admin/audit-logs`

---

## 🧪 Automated Testing
Run the automated verification suite:
```bash
node test-e2e.js
```
Validates the 3 exact membership prices, unique Matrimony ID lookups, phone privacy enforcement, and Extended membership benefits.
