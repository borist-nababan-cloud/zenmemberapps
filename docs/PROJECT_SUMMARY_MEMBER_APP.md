# Zen Members App Summary (Diperbarui 30 Nov 2026)

**Lingkup:** `frontend\membersapp` — PWA + Capacitor (`id.zenfamilyspa.members`), Supabase **Staging** (`okchlapizmhoueeeldrh`). Deploy Coolify: Staging `https://trial-members.zenfamilyspa.id`, Production `https://members.zenfamilyspa.id` (lihat `DEPLOY_COOLIFY.md`).

## Kondisi Saat Ini (berdasarkan kode & riwayat git, 29 Nov 2026)
- **Stack:** React 18, Vite, TypeScript, Tailwind, TanStack Query, Zustand, `qrcode`, Capacitor (`app`, `browser`, `haptics`, `status-bar`, `android`). PWA via `vite-plugin-pwa` (Workbox `NetworkOnly` untuk `*.supabase.co`); `console`/`debugger` di-drop pada build production. `Dockerfile` + `nginx.conf` tersedia.
- **Auth & ketahanan klien:** Google OAuth (PKCE) ke `web_members`; `src/lib/supabaseClient.ts` memakai FIFO auth mutex di memori (menggantikan Navigator Lock steal, commit `4da3fa4`/`7efbedf`). Tombol Apple masih placeholder.
- **Halaman:** Beranda (parity Web Static: Hero, News & Promo, Philosophy, Services, Outlets, Gallery, Testimonials, Footer, Floating CRM Chat), Kartu Member (QR + poin), Wellness Profile, Activity (riwayat rating via RPC `get_my_member_ratings` dan testimoni), Account.
- **Verifikasi WhatsApp (`fef28f7`):** OTP Fonnte (`sendWaOtp`/`verifyWaOtp`), kunci nomor terverifikasi, `web_wa_change_requests` untuk permintaan ganti nomor, pengumuman, RPC `check_member_phone_wa_available`.
- **Telemetri:** `recordMemberAppTelemetry` mencatat `app_installed_at`/`last_active_at`; `fcm_token` baru ada di tipe, belum diisi.
- **CRM Chat:** terhubung ke `web_chat_rooms`, `web_chat_messages`, `web_chat_knowledge`.
- **i18n:** default **EN**, toggle `[ EN | ID ]`, `localStorage` `zen_members_language`.
- **Brand:** kata "Sanctuary" dihapus total (diganti "Serenity"), aturan eksklusi tercatat di rules.

## Belum Dikerjakan / Perlu Diverifikasi
- Folder `android/` belum dibuat (`npx cap add android`); App Links/`assetlinks.json` & callback OAuth native belum terverifikasi.
- Migrasi kolom `web_members` (gender, birth_date, wellness_notes, fcm_token, dll.) di `backend\supabase` perlu dicek ulang terhadap kode.
- FCM (`@capacitor/push-notifications`) belum terpasang.
- Fase 2 (banner install Play Store di `frontend\website`, rilis Play Store), Fase 3.1 (manajemen member di WHMS), Fase 4 (Booking, approval resepsionis), Fase 5 (Digital GC) belum dimulai.
- `.env.staging`/`.env.production` belum ada (hanya `.env.example`).

## Catatan Dokumen
- `TASKS_IMPLEMENTATION_MEMBERSAPP.md` sudah disinkronkan dengan kondisi kode (backup: `.bak`).
