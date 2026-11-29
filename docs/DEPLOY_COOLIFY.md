# Panduan Deployment Coolify: Zen Members App (`zenmemberapps`)

Dokumen ini berisi panduan lengkap untuk men-deploy **Zen Members App** (PWA + Web) pada **Coolify** dalam dua lingkungan terpisah: **Staging** dan **Production**.

---

## 1. Status PWA (*Progressive Web App*)
Aplikasi ini **sudah berjalan dalam mode PWA penuh** (`vite-plugin-pwa`):
- Menghasilkan `manifest.webmanifest`, `sw.js`, dan `registerSW.js` secara otomatis saat `npm run build`.
- Mendukung *Add to Home Screen* di **Android (Chrome)** dan **iOS (Safari)** dengan ikon resolusi penuh (`192x192`, `512x512`, `maskable`, `apple-touch-icon.png`).
- Service Worker dikonfigurasi dengan `NetworkOnly` untuk seluruh permintaan `*.supabase.co` dan `no-cache` untuk `index.html`, `sw.js`, serta `manifest.webmanifest` di `nginx.conf` agar pembaruan aplikasi langsung diterima pengguna.

---

## 2. Prasyarat Backend Supabase (Wajib Sebelum Deploy Production)

Pastikan langkah berikut sudah dijalankan di proyek Supabase tujuan:

### A. Migrasi SQL (Staging & Production)
Jalankan kedua file migrasi berikut di **Supabase Dashboard $\rightarrow$ SQL Editor** pada proyek **Production (`ihdlwogvjfgawgsalgng`)** *(Staging sudah selesai dijalankan)*:
1. `backend/supabase/supabase/migrations/20261129220000_extend_web_members_for_membersapp.sql`
2. `backend/supabase/supabase/migrations/20261129230000_create_web_wa_otp_and_change_requests.sql`

### B. Secret & Edge Functions Fonnte (Production)
Jalankan dari folder `d:\BEN\Zen\WORK_SPACE\backend\supabase`:
```powershell
.\node_modules\supabase\bin\supabase.exe secrets set FONNTE_TOKEN=<TOKEN_FONNTE_ANDA> --project-ref ihdlwogvjfgawgsalgng
.\node_modules\supabase\bin\supabase.exe functions deploy send-wa-otp --project-ref ihdlwogvjfgawgsalgng --no-verify-jwt
.\node_modules\supabase\bin\supabase.exe functions deploy verify-wa-otp --project-ref ihdlwogvjfgawgsalgng --no-verify-jwt
```

### C. Daftarkan Redirect URLs Google OAuth
Di **Supabase Dashboard $\rightarrow$ Authentication $\rightarrow$ URL Configuration $\rightarrow$ Redirect URLs** (baik Staging maupun Production), tambahkan domain Coolify Anda:
- Staging: `https://<domain-staging-anda>/**` (misal: `https://trial-members.zenfamilyspa.id/**`)
- Production: `https://<domain-production-anda>/**` (misal: `https://members.zenfamilyspa.id/**`)

---

## 3. Konfigurasi Resource di Coolify

Buat **2 Application Resource** terpisah di Coolify (1 untuk Staging, 1 untuk Production) dari repositori yang sama:
- **Repository:** `https://github.com/borist-nababan-cloud/zenmemberapps.git`
- **Branch:** `main`
- **Build Pack:** `Dockerfile`
- **Ports Exposes:** `80`
- **Healthcheck Path:** `/healthz` (Method `GET`, Expected HTTP `200`)

> **Penting:** Pada Coolify, seluruh variabel `VITE_*` digunakan saat proses `npm run build` di dalam `Dockerfile` (`ARG VITE_*`). Pastikan mencentang opsi **"Build Variable"** (atau **"Available at Buildtime"**) untuk semua variabel di bawah ini!

---

### A. Environment Variables — Mode STAGING
Gunakan untuk domain uji coba (misal `https://trial-members.zenfamilyspa.id`):

```env
VITE_SUPABASE_URL=https://okchlapizmhoueeeldrh.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_UWMj_yrx7u157kklx62Tzg_Kzy787QN
VITE_APP_NAME=Zen Family Spa — Members (Staging)
VITE_APP_MODE=STAG
VITE_SITE_URL=https://home.zenfamilyspa.id
VITE_WHATSAPP_CENTRAL=628122000168
```

### B. Environment Variables — Mode PRODUCTION
Gunakan untuk domain publik (misal `https://members.zenfamilyspa.id`):

```env
VITE_SUPABASE_URL=https://ihdlwogvjfgawgsalgng.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_KobV2o95Ymfem77b4zVBJg_E_onldRD
VITE_APP_NAME=Zen Family Spa — Members
VITE_APP_MODE=PROD
VITE_SITE_URL=https://zenfamilyspa.com
VITE_WHATSAPP_CENTRAL=628122000168
```

---

## 4. Checklist Verifikasi Pasca-Deployment
1. **Healthcheck Container:** Pastikan status di Coolify **Healthy** (`GET /healthz` $\rightarrow$ `200 OK`).
2. **Banner Mode:**
   - Di **Staging**, lencana `STAGING MODE` tampil di header atas.
   - Di **Production** (`VITE_APP_MODE=PROD`), lencana `STAGING MODE` otomatis hilang.
3. **PWA Install:** Buka melalui Chrome Android / Safari iPhone $\rightarrow$ pastikan opsi **Install App / Add to Home Screen** tersedia dan ikon Zen muncul dengan benar.
4. **Google OAuth & Avatar:** Login dengan Google $\rightarrow$ kembali ke domain `membersapp` (bukan `zenfamilyspa.com`) dan foto profil Google tampil normal.
5. **Fonnte OTP:** Uji verifikasi nomor WhatsApp di tab **Wellness** $\rightarrow$ OTP 6 digit masuk, nomor terkunci setelah verifikasi, dan tombol **Request Change WA Number** muncul.
