# Growthwapi — Project & Session Context (For New Laptop / AI Handoff)

> **Instructions for AI Assistant on New PC:**
> Read this file before starting work on Growthwapi. It contains all active architecture details, Meta/WhatsApp IDs, business rules, user preferences, current status, and pending tasks as of **2026-12-04**.
> *(Secrets such as `.env` files, passwords, API keys, and tokens are intentionally excluded from Git — see the local migration checklist at the bottom.)*

---

## 1. User Preferences & Strict Constraints

- **Language:** Reply in **Hinglish** (friendly mix of Hindi & English).
- **OS / Shell:** Windows (`PowerShell` — use `;` between commands, never `&&`).
- **Build Command (from repo root):** `npm --prefix frontend run build`
- **No Dummy / Mock Features:** Everything must be real and production-working.
- **Zero UX Regression:** Never break or degrade existing workflows for normal users.
- **Super Admin Account:**
  - Email: `growthwapi@gmail.com` (also recognized: `sauravrai8757@gmail.com`, `growthwapi` pattern, phone ending `9122257780`).
  - Status: Permanent Lifetime PRO member — never pays; Wallet recharge & subscription plan purchase sections are hidden for admin.
- **Deferred Features (DO NOT add until user explicitly asks):**
  - **Enterprise Plan:** User said *"abhi mat karna"*.
  - **WhatsApp Calling Feature:** Left for after launch.
  - **Launch Announcement Banner:** Removed from `frontend/src/pages/LandingPage.jsx` (`12f61cb`) because launch dates are shifting; re-add only when user gives new dates.

---

## 2. Tech Stack & Deployment

- **Frontend:** React + Vite + Tailwind CSS (`frontend/`) → Deployed on **Vercel** (`https://growthwapi.in`).
- **Backend:** Node.js + Express (`backend/`) → Deployed on **Render** (`https://growthwapi-backend.onrender.com`).
  - Note: Render workspace (`Growthwapi-backend`) is on free tier (750 instance hrs/month). Upgrade to paid Starter before heavy public launch traffic.
- **Database & Auth:** Supabase (`https://ugeozujtwbwlketeyhcm.supabase.co`).
- **Payments:** Razorpay (Live mode).
- **AI Agent:** OpenAI API (`backend/src/utils/aiAutoReply.js`).

---

## 3. Meta / WhatsApp Business Setup (Active vs Old)

### ✅ ACTIVE Setup (Use ONLY These)
- **Facebook Account:** Shashi Bhushan Prasad (Real-name profile, 2FA ON, backup admin added).
- **Business Portfolio:** `Growthwappi` / `SB Enterprises` — Business ID: `9279462566651323`
- **Business Verification:** **Approved** ✅ (via SB Enterprises GST).
- **Meta App:** `Growthwapi` — App ID: `1206845112011971`
- **Embedded Signup Config ID:** `2443617976432246` (configured in `frontend/index.html` & `frontend/src/pages/dashboard/DashboardHome.jsx`)
- **Webhook URL:** `https://growthwapi-backend.onrender.com/api/whatsapp/webhook` (verified & subscribed)
- **Active WABA ID:** `1126269226847784`
- **Active Phone Number:** `+91 87573 09209` (`VERIFIED`, Quality `GREEN`)
- **Active Phone Number ID:** `1401341646403299`
- **System User:** `Employee` (ID: `61597077630241`) — Permanent (`Never`-expiring) token generated and updated in Render (`WHATSAPP_ACCESS_TOKEN`).
- **App Review Status:** Submitted on **2026-12-01** (`Review in progress`) for 5 permissions:
  - `business_management`
  - `email`
  - `whatsapp_business_messaging`
  - `whatsapp_business_management`
  - `public_profile`
- **Meta Reviewer Test Account:** `reviewer@growthwapi.in` (20-day trial expiring `2026-12-19`). **DO NOT delete or modify** until App Review is approved.

### ❌ OLD Disabled Setup (DO NOT USE)
- Old FB account `"Growthwapi"` was permanently disabled (violated real-name policy).
- Old App ID: `1628000222058652` | Old BM ID: `1344285791114118` | Old WABA ID: `2201481664133864` | Old Config ID: `2380333125703909`
- Old Phone `+91 9122257780` is still stuck in old WABA `2201481664133864` — needs a Meta Support ticket to release.

---

## 4. Business Logic, Pricing & Recent Changes

- **Plans:** Starter `₹999`, Growth `₹2,999`, Pro `₹7,999`.
- **Free Trial:** 7 days, 50 utility / 30 marketing messages.
- **Launch Offer (`LAUNCH50`):** 50% OFF on first subscription (configured Dec 1–25, 2026).
- **3+3 Loyalty Rewards:** Server-side `checkConsecutiveLoyalty()` in `backend/src/utils/trialLimits.js` — auto 50% OFF on 3-month pack after 3 consecutive paid months (`LOYALTY50` coupon removed).
- **Recent Completed Commits (up to `f1b0527`):**
  - `f1b0527`: Fixed Dashboard `Messages Sent` (`DashboardHome.jsx`) and Analytics delivery/read stats (`backend/src/routes/whatsapp.js`) to count **only `outbound`** messages (previously included `inbound` messages).
  - `12f61cb`: Removed launch announcement banner from `LandingPage.jsx`.
  - `e3fc967`: Updated Meta App ID (`1206845112011971`) and Embedded Signup `config_id` (`2443617976432246`).
  - `2b1a98c`: Restored full `LandingPage.jsx` and public routes.
  - `78754cc` / `2cf0d04`: Real-time inbox unread badge, unlocked `AudioContext` chime, toast, and browser notifications (`DashboardLayout.jsx`).

---

## 5. Pending Next Steps

1. **Wait for Meta App Review Approval:**
   - Monitor email & Developer Dashboard Alert Inbox.
   - Once approved: go to **App Dashboard → Publish** and switch app to **Live** mode.
   - Verify Render has all latest env vars (`WHATSAPP_APP_ID=1206845112011971`, `WHATSAPP_APP_SECRET`, `WHATSAPP_PHONE_NUMBER_ID=1401341646403299`, `WHATSAPP_WABA_ID=1126269226847784`, permanent `WHATSAPP_ACCESS_TOKEN`).
2. **Release Old Phone Number (`+91 9122257780`) (Optional / When Ready):**
   - Submit ticket via `https://business.facebook.com/help/support` asking Meta Support to deregister `+919122257780` from old WABA `2201481664133864` (disabled BM `1344285791114118`) so it can be added to BM `9279462566651323`.
3. **Pre-Launch Verification:**
   - Run 1 live Razorpay test payment on a non-admin account.
   - Run 1 fresh signup → WhatsApp Embedded Signup → Send/Receive end-to-end test.
   - Re-add launch announcement banner in `LandingPage.jsx` once new launch date is finalized.

---

## 6. New Laptop Migration Checklist (Manual Files Not in Git)

Copy these untracked files manually (USB / Google Drive / encrypted transfer) from the old PC into the same paths on the new PC:
- `backend/.env` *(Note: if running backend locally on the new PC, update `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_WABA_ID`, and `WHATSAPP_ACCESS_TOKEN` in local `backend/.env` to match Render's new active values!)*
- `frontend/.env`
- Any gitignored `.pdf` files (`Growthwapi_Launch_Plan_And_Offers.pdf`, `Growthwapi_Pricing_Profit_Analysis.pdf`) or `GROWTHWAPI_MASTER_ACCESS_VAULT.md` if present.
- Remember to log into Git (`growthwapi-lab`), Render, Vercel, Supabase, Razorpay, and Shashi Bhushan Prasad's Facebook account (2FA) on the new laptop.
