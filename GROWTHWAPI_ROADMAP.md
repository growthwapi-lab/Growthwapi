# Growthwapi — Master Feature Roadmap & AiSensy Parity List

> **Last Updated:** 2026-12-20
> **Goal:** Upgrade Growthwapi into a full-featured WhatsApp Business API platform matching and exceeding AiSensy.

---

## 🔥 Top Immediate Priorities (User Requested First)

1. **50+ Industry-Wise Template Library + Public Showcase (`/templates-library`)**
   - Expand `template_library` beyond 8 starter templates to 50–100+ templates across:
     - E-commerce & Retail, Education & EdTech, Healthcare & Clinics, Events & Webinars, Finance & Fintech, Travel & Hospitality, Automobile, Salon & Spa, Real Estate, General.
   - Add a public `/templates-library` page on `growthwapi.in` (like AiSensy) for SEO & visitor previews with 1-click "Use in Growthwapi".
2. **Personalized Dynamic Variables in Broadcast (`{{1}}` = Contact's Own Name)**
   - Allow mapping `{{1}}`, `{{2}}` in `Broadcast.jsx` to each contact's saved `name` (or fallback value) instead of sending one static text to everyone.
3. **Public Landing Page Redesign (`growthwapi.in`)**
   - Modern, spacious AiSensy-style UI/UX with interactive WhatsApp chat previews.
   - Functional **Watch Demo** modal/video.
   - Industry use-case tabs/sections.
   - Dedicated public links for **Setup Guide** (`/setup-guide`), **Feature Tour** (`/features-tour`), and **Template Library** (`/templates-library`).

---

## 📋 Complete Missing Features Checklist (vs AiSensy)

### 1. Templates & Broadcasts
- [x] 50–100+ Industry-wise Ready-Made Templates in `template_library`
- [x] Public Template Library page (`/templates-library`)
- [x] Per-contact dynamic variable mapping (`{{1}}` = Contact Name) in Broadcast
- [x] Scheduled Broadcasts (date & time picker + pause/cancel)
- [x] Smart Retargeting (resend to failed / unread / non-replied contacts from a campaign)
- [x] Media header (`image` / `video` / `document`) upload & URL support in Template Broadcasts (send header component properly to Meta)
- [x] Carousel / Multi-Card Template support
- [x] Auto `STOP` / Unsubscribe & Blocklist handling (exclude opted-out users to keep Meta Quality Rating GREEN)
- [x] Background Broadcast Queue / Worker for large 5,000–50,000+ contact campaigns (no HTTP timeout)
- [x] Campaign Detailed CSV / Excel Report Export (Delivered, Read, Failed + failure reasons)

### 2. Inbox & CRM Upgrades
- [x] Send Approved Template directly inside Inbox (for expired 24-hour customer windows)
- [x] 24-Hour Session Window Countdown Timer in Inbox header (`18h left` / `Expired — Send Template`)
- [x] Quick Replies / Canned Responses (`/thanks`, `/pricing` shortcuts)
- [x] Inbox Search (by contact name or phone) & Filters (`All`, `Needs Human`)
- [x] Agent Chat Assignment & Internal Team Notes
- [x] Contact Custom Fields (`City`, `Order Value`, etc.) & Smart Segments

### 3. Chatbot & Automation
- [x] No-Code Keyword & Button Flow Builder (rule-based menu bot alongside AI Agent)
- [x] WhatsApp Flows (interactive in-chat native forms for lead gen, bookings, surveys)
- [x] Drip / Automated Follow-up Sequences (Day 1, Day 2, Day 5)

### 4. E-Commerce & Native Integrations
- [x] Shopify Integration (Order Confirmation, COD Verification, Shipping Updates, Abandoned Cart Recovery)
- [x] WooCommerce / WordPress Integration
- [x] Google Sheets & Meta Lead Ads instant WhatsApp trigger
- [x] Pabbly / Zapier / Make Official Connectors & Ready Presets
- [x] WhatsApp Product Catalog & Native In-Chat WhatsApp Payments / UPI Links

### 5. Growth, Ads & Public Website Tools
- [ ] Move **Setup Guide** (`/setup-guide`) & **Feature Tour** (`/features-tour`) from Dashboard sidebar to Public Website (`growthwapi.in`) to keep Dashboard clean *(Public pages `/setup-guide` & `/features-tour` added; dashboard sidebar removal pending user go-ahead)*
- [x] Free WhatsApp Chat Widget & `wa.me` Link / QR Generator (lead magnet on website)
- [x] Click-to-WhatsApp Ads (CTWA) tracking
- [x] Official Green/Blue Tick guided verification tracker
- [ ] Mobile App (Capacitor Android `.aab` + Firebase Push Notifications + Play Store Organization account — planned after website client traction)
