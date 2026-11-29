# Zen Members App (`frontend\membersapp`) Development Rules

## 1. Technical Stack & Hybrid Mobile Architecture
- **Single Codebase**: React 18 + Vite + TypeScript (Strict Mode — `tsc && vite build` must pass with 0 errors).
- **UI & Styling**: Tailwind CSS + Shadcn UI + Lucide React icons + Sonner toast notifications.
- **State & Data Fetching**: TanStack React Query (`@tanstack/react-query`) + Zustand + Supabase JS Client (`@supabase/supabase-js`).
- **PWA & Native Bridge**: `vite-plugin-pwa` (Web PWA fallback for browsers/iOS) + **Capacitor v6+** (`appId: id.zenfamilyspa.members`, targeting **Google Play Store** Android and future **Apple App Store** iOS).
- **Client Resilience**:
  - Mandatory `resilientAuthLock` (5s timeout + `{ steal: true }` + fallback) and `fetchWithTimeout` in `src/lib/supabase.ts`.
  - Workbox Service Worker MUST bypass `*.supabase.co` (`NetworkOnly`).
  - Strip `console.*` and `debugger` in production builds (`esbuild.drop`).

## 2. Aesthetic, Branding & Main Display Parity
- **Theme**: Luxury, Minimalist, Zen, Calming Stones — matching `frontend\website`.
- **Palette**:
  - Primary / Matcha: `#889D35`
  - Moss: `#6E8027`
  - Sand / Stone: `#D2C0A7`
  - Linen Background: `#F8F5F1`
  - River Stone Text: `#3C3C32`
- **Typography**: `Playfair Display` (serif headings) and `Plus Jakarta Sans` (clean sans-serif body).
- **Competitor Brand Exclusion**: NEVER use the word **"Sanctuary"** anywhere in UI copy, translations, metadata, or documentation (competitor brand name). Use Zen-aligned terms such as **"Serenity"**, **"Tranquility"**, or **"Calm"** instead.
- **Main Display Parity with Web Static (`frontend\website`)**:
  - The main/home showcase mirrors the exact core content sections of `frontend\website` adapted for mobile-first app UX (with `safe-area-inset` & app navigation):
    - Hero Section, News & Promo (`web_news_promo`), Philosophy, Services (`web_services` + `web_outlet_services` enforcing **Zero-Price Standard**), Outlets & Facilities (`master_outlet` + `web_outlet_facilities`), Gallery (`web_galleries`), Testimonials (`web_testimonials`), Footer (`kode_outlet = '111'`), and CRM Chat (`web_chat_*`).

## 3. Bilingual Language Standard (English Default)
- **Supported Languages**: **English (`en`)** and **Bahasa Indonesia (`id`)**.
- **Default Language**: **English (`en`)** on initial launch, with persistent toggle `[ EN | ID ]` in `localStorage` (`zen_members_language`).
- **Database Fallback**: Use `getLocalizedText()` pattern against `*_en` columns with automatic fallback to Indonesian base text if an English translation is empty.

## 4. Authentication & Login Page Rules (Step 1)
- **Member Identity Isolation**: All member accounts authenticate into `public.web_members` (strictly isolated from internal staff `users_profile` / `profiles`).
- **Login Providers (Step 1)**:
  - **Google Sign-In (Active)**: Primary login button featuring the official Google icon (PKCE OAuth). On Capacitor native builds (Android/iOS), MUST open system browser (`@capacitor/browser` — Chrome Custom Tabs / `SFSafariViewController`) and return via Deep Link / App Links (`@capacitor/app`) to prevent Google `disallowed_useragent` blocks.
  - **Sign in with Apple (Prepared Placeholder)**: Render the *"Sign in with Apple"* button on the login screen for future iOS App Store Guideline 4.8 compliance. In Step 1, clicking it MUST NOT initiate OAuth; instead it displays a clear bilingual notification/toast: *"This feature will be updated soon."* / *"Fitur ini akan segera diperbarui."*

## 5. Database Prefix & Security Rules (`web_*****`)
- **Mandatory Prefix**: All new tables, views, triggers, and storage buckets created specifically for `membersapp` MUST use the prefix `web_*****` (extending `public.web_members`).
- **RLS Strictness**: Member-owned rows (`web_members`, future `web_bookings`, `web_gc_orders`) MUST enforce strict Row Level Security (`auth_user_id = auth.uid()`).

## 6. Phased Business Rules (Execution Order)
1. **Phase 1 (Current Priority)**: Login/Onboarding (`web_members`), Main Display (Web Static parity), Digital Member Card, *Wellness Profile*, and History.
2. **Phase 2–3**: Web Static (`frontend\website`) Play Store install prompt, Google Play Store release, WHMS Member Management, and CRM Chat.
3. **Final Phases (Last Implementation)**:
   - **Booking Request**: Members NEVER auto-assign therapists or rooms; all requests enter `PENDING_APPROVAL` and require Receptionist approval.
   - **Digital GC Purchase**: Online Gift Certificate purchasing compatible with `ot_pos_gc_transaction` (24-char QR + 120-day validity).

## 7. Development & Testing Environment Mode
- **Current Mode**: **STAGING** (`https://okchlapizmhoueeeldrh.supabase.co`).
- Stay synchronized on **Staging Mode** during development and QA. Switch to **Production Mode** (`https://ihdlwogvjfgawgsalgng.supabase.co`) ONLY when explicitly instructed by the user.

## 8. Deployment & Host Environments (Coolify)
- **Staging URL (`https://trial-members.zenfamilyspa.id`)**: Connected to **Staging Supabase** (`okchlapizmhoueeeldrh`), `VITE_APP_MODE=STAG`.
- **Production URL (`https://members.zenfamilyspa.id`)**: Connected to **Production Supabase** (`ihdlwogvjfgawgsalgng`), `VITE_APP_MODE=PROD`.
