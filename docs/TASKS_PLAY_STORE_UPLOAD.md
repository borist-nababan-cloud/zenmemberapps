# Daftar Tugas Upload Google Play Store: Zen Members App

Dokumen ini merangkum status kesiapan terkini serta urutan tugas lengkap (**Fase A – Fase F**) untuk mengunggah dan merilis aplikasi **Zen Members — Family Spa** ke **Google Play Console**.

---

## 1. Ringkasan Identitas & Konfigurasi Paket

| Parameter | Nilai Terverifikasi |
| :--- | :--- |
| **Application ID / Package Name** | `id.zenfamilyspa.members` |
| **Akun Google Play Console** | `borist@nababancloud.net` (*Personal / Trader* — wajib *Closed Testing* min. 12 tester × 14 hari) |
| **SDK Android** | `compileSdkVersion = 36`, `targetSdkVersion = 36`, `minSdkVersion = 24` |
| **Versi Saat Ini (`build.gradle`)** | `versionCode 3`, `versionName "1.0.0"` |
| **Target Web Production** | `https://members.zenfamilyspa.id` (Coolify $\rightarrow$ Supabase Production `ihdlwogvjfgawgsalgng`) |
| **Target Web Staging** | `https://trial-members.zenfamilyspa.id` (Coolify $\rightarrow$ Supabase Staging `okchlapizmhoueeeldrh`) |
| **Izin (*Permissions*) Android** | `android.permission.INTERNET`, `android.permission.POST_NOTIFICATIONS` *(tanpa kamera/lokasi/kontak/SMS)* |
| **Proyek Firebase (FCM)** | `zenfamilyauthentic` (akun `support@zenfamilyspa.id`, file `android/app/google-services.json` terpasang) |

---

## 2. Audit Status Kesiapan (Per 11 Desember 2026)

### A. Komponen yang Sudah Siap
- Proyek Android Capacitor v6 (`SDK 35`, Java `17`) beserta Deep Link `id.zenfamilyspa.members://auth/callback` dan HTTPS App Links (`AndroidManifest.xml`).
- Upload Keystore (`android/keystore/zen-members-upload.jks` + `android/keystore.properties`) dan `public/.well-known/assetlinks.json` (berisi SHA-256 Upload Key).
- Integrasi FCM (`@capacitor/push-notifications`, `android/app/google-services.json`, channel `zen_members_updates`, simpan token ke `public.web_members.fcm_token`).
- Halaman legal bawaan bilingual EN/ID: `/privacy-policy` dan `/account-deletion`.
- Aset grafis dasar Play Store: `store-assets/play-store-icon-512x512.png` (`512×512`) dan `store-assets/feature-graphic-1024x500.png` (`1024×500`).
- Kode aplikasi terbaru di `zenmemberapps:main` (`913d1cd`: redesign Home Member vs Guest, 5 tab `Home | Card | Book | Activity | Account`, Booking Pra-Konfirmasi + Chat Resepsionis, Visit Guest Ratings in-app, 3 toggle preferensi tagihan/newsletter).
- Migrasi backend Supabase Staging & Production (`136` migrasi, termasuk `20261211093000` yang otomatis menetapkan Google OAuth baru ke **Role `17` (`MEMBER`)**).

### B. 5 Blocker / Pekerjaan Wajib Sebelum Upload
1. **Ukuran `.aab` terlalu besar (`150.89 MB`):** Folder `public/assets/gallery/` (`145.85 MB`) dan `public/assets/icon/` (`6.23 MB`) seluruhnya terbawa ke `dist/` dan `.aab`, padahal kode `src/` hanya mereferensikan **7 gambar *fallback*** (`carousel(1).jpg`, `carousel(2).jpg`, `carousel(3).jpg`, `hot-stone.png`, `rf-01.png`, `bm-01.png`, `prod-01.png`). Aset tak terpakai wajib dibersihkan/dikompresi agar ukuran `.aab` turun menjadi **`< 15 MB`** (jauh di bawah batas maksimum 150 MB Google Play dan hemat kuota unduhan pengguna).
2. **Artefak `.aab` masih versi lama (`1 Des 2026`) & mode `STAGING`:** File `app-release.aab` saat ini belum memuat pembaruan 3–11 Desember 2026 (`913d1cd`) dan `.env` lokal masih memakai mode `STAG` (`okchlapizmhoueeeldrh`). Wajib di-build ulang dari kode terbaru dengan konfigurasi **Production** (`ihdlwogvjfgawgsalgng`, `VITE_APP_MODE="PROD"`, `VITE_SITE_URL="https://zenfamilyspa.com"`) untuk rilis Play Store.
3. **Deployment Web Production Coolify (`https://members.zenfamilyspa.id`):** Wajib sudah aktif dan dapat diakses publik (HTTP `200`) pada `/privacy-policy`, `/account-deletion`, dan `/.well-known/assetlinks.json` sebelum pengajuan Play Console.
4. **Screenshot HP Play Store belum tersedia:** Play Console mewajibkan minimal **2** (disarankan **5–6**) screenshot layar ponsel potret (`1080×1920`, PNG/JPEG) di `store-assets/screenshots/`.
5. **Sinkronisasi SHA-1/SHA-256 Firebase & Play App Signing + Closed Testing 12 Tester × 14 Hari:** Akun developer bertipe Personal wajib melewati jalur *Closed Testing* dengan minimal 12 tester aktif selama 14 hari berturut-turut sebelum pengajuan akses Production.

---

## 3. Daftar Tugas Terurut (Fase A – Fase F)

### Fase A — Optimasi Ukuran Bundle & Rebuild `.aab` Production (`frontend\membersapp`)
- [x] **A1. Audit & pangkas `public/assets/` (`Agent`):**
  - Seluruh gambar tak terpakai di `public/assets/gallery/` (`145.85 MB`) dan `public/assets/icon/` (`6.23 MB`) telah dibersihkan, menyisakan `icon-512x512.png` dan 7 aset *fallback* (`carousel(1–3).jpg`, serta konversi `hot-stone.jpg`, `rf-01.jpg`, `bm-01.jpg`, `prod-01.jpg` + pembaruan `src/lib/supabaseClient.ts`).
  - Total folder `public/` turun menjadi **`0.93 MB`** (jauh di bawah target `< 10 MB`).
- [x] **A2. Konfigurasi profil build Production (`Agent`):**
  - Dibuat skrip terisolasi `scripts/build-android-release.ps1` (`-Env prod` / `-Env stag`) yang menyuntikkan variabel **Production** (`https://ihdlwogvjfgawgsalgng.supabase.co`, `VITE_APP_MODE="PROD"`, `VITE_SITE_URL="https://zenfamilyspa.com"`) secara *process-scoped* tanpa mengubah `.env` Staging lokal.
- [x] **A3. Audit kode & build web (`Agent`):**
  - `compileSdkVersion = 36`, `targetSdkVersion = 36`, `minSdkVersion = 24` (`android/variables.gradle`), `versionCode 3` / `versionName "1.0.0"` (`android/app/build.gradle`) terverifikasi; `npx tsc --noEmit` & `npm run build` (`1.772` modul, `dist/` total `1.72 MB`) lulus dengan `0` kata kompetitor, `0` `console.log`, Workbox `NetworkOnly` untuk `*.supabase.co`, dan bundle terverifikasi menunjuk ke `ihdlwogvjfgawgsalgng` (`0` referensi Staging).
- [x] **A4. Build ulang Android `.aab` & `.apk` bertanda tangan (`Agent`):**
  - Dieksekusi via `powershell -ExecutionPolicy Bypass -File scripts/build-android-release.ps1 -Env prod` (`BUILD SUCCESSFUL`, `:app:processReleaseGoogleServices` aktif):
    - `android/app/build/outputs/bundle/release/app-release.aab`: **`4.53 MB`** (`4.746.470` byte, terverifikasi `jarsigner -verify`).
    - `android/app/build/outputs/apk/release/app-release.apk`: **`4.8 MB`** (`5.035.875` byte).
- [ ] **A5. Cadangkan kunci rilis (`User`):**
  - Simpan salinan terenkripsi `android/keystore/zen-members-upload.jks` dan `android/keystore.properties` di *password manager* / brankas perusahaan di luar Git.

---

### Fase B — Infrastruktur Cloud (Coolify, Supabase & Firebase Console)
- [x] **B1. Deploy & verifikasi Web Production di Coolify (`User` / `Agent`):**
  - Terverifikasi live di `https://members.zenfamilyspa.id` dengan seluruh endpoint publik mengembalikan **HTTP `200`**:
    - `https://members.zenfamilyspa.id/privacy-policy` (`text/html`, HTTP `200`)
    - `https://members.zenfamilyspa.id/account-deletion` (`text/html`, HTTP `200`)
    - `https://members.zenfamilyspa.id/.well-known/assetlinks.json` (`application/json`, HTTP `200`, SHA-256 Upload Key terpasang)
- [x] **B2. Verifikasi Redirect URLs di Supabase Production Studio (`User`):**
  - Terverifikasi pada proyek Production (`ihdlwogvjfgawgsalgng` / `zenspaproduction`): **Site URL** = `https://zenfamilyspa.com` dan ketiga Redirect URLs wajib sudah terdaftar lengkap:
    - `id.zenfamilyspa.members://auth/callback`
    - `https://members.zenfamilyspa.id/**`
    - `https://trial-members.zenfamilyspa.id/**`
- [x] **B3. Daftarkan SHA-1 & SHA-256 Upload Keystore ke Firebase Console (`User`):**
  - Terverifikasi pada proyek `zenfamilyauthentic` (`120918753452`) akun `support@zenfamilyspa.id` $\rightarrow$ aplikasi Android **`Zen Member` (`id.zenfamilyspa.members`)** — kedua sidik jari *Upload Keystore* sudah terdaftar dan tersimpan:
    - **SHA-1:** `0d:2e:87:6f:96:a6:eb:23:26:b0:a1:a5:cb:f2:fe:2d:8d:2d:3b:d4`
    - **SHA-256:** `9e:f8:8b:16:6b:ae:94:e6:12:af:c4:cc:7f:f9:d3:81:00:e5:25:68:e7:7e:53:f4:38:22:4a:16:02:79:95:26`
- [ ] **B4. Uji *sideload* `.apk` Production pada HP Android fisik (`User`):**
  - Pasang `app-release.apk` terbaru di perangkat Android nyata dan uji menyeluruh:
    1. Login Google OAuth (membuka Chrome Custom Tabs $\rightarrow$ kembali otomatis ke aplikasi).
    2. Cek di Supabase `users_profile` bahwa pengguna baru otomatis tercatat sebagai **Role `17` (`MEMBER`)** dan muncul di `web_members`.
    3. Cek kolom `web_members.fcm_token` terisi token FCM setelah izin notifikasi disetujui.
    4. Uji QR Member Card (`ZM-*`), OTP WhatsApp Fonnte, pengajuan Booking Pra-Konfirmasi + Chat Resepsionis, serta Visit Guest Rating.

---

### Fase C — Pembuatan Aplikasi, Aset Listing & *App Content* di Google Play Console
- [x] **C1. Buat aplikasi baru di Google Play Console (`User`):**
  - Terbuat pada akun `borist@nababancloud.net` (Developer ID `6295108009087271470`, App ID `4973356701190202263`):
    - **App name:** `Zen Members — Family Spa` (`id.zenfamilyspa.members`)
    - **Default language:** `English (United States) – en-US`
    - **App or game:** `App` | **Free or paid:** `Free`
- [x] **C2. Siapkan 5–6 screenshot HP potret (`User` / `Agent`):**
  - Telah diambil & diverifikasi 5 screenshot potret bersih (`1080×1920` PNG, tanpa kata terlarang) dari `https://members.zenfamilyspa.id` di `frontend/membersapp/store-assets/screenshots/`:
    1. `01-login-welcome.png` (Welcome, Sign in with Google/Apple & Explore as Guest)
    2. `02-home-hero.png` (Beranda & Navigasi)
    3. `03-news-promotions.png` (Berita & Promo Musiman)
    4. `04-treatments-menu.png` (Katalog Layanan & Perawatan)
    5. `05-outlets-directory.png` (Direktori Cabang Zen Family Spa)
  - *(Opsional: dapat ditambah/diganti dengan screenshot tampilan Member setelah login seperti QR Card / Activity / Account kapan saja).*
- [x] **C3. Lengkapi *Main Store Listing* (EN default + ID) & *Store Settings* (`User` + `Agent`):**
  - **Store settings (`Lifestyle`, `support@zenfamilyspa.id`, `https://zenfamilyspa.com`):** Sudah tersimpan & terpublikasi (*Category: Lifestyle*, *Contact details: Change published*).
  - **Main store listing (`en-US` default + `id`):** Seluruh teks (`0` kata terlarang) dan grafis sudah tersimpan lengkap (`Ready to send for review` / `0` error validasi):
    - **`en-US` (Default):** App name (`24/30`), Short description (`78/80`), Full description (`1303/4000`).
    - **`id` (Indonesian):** Ditambahkan via *Manage languages*; App name (`24/30`), Short description (`70/80`), Full description (`1488/4000`).
    - **Grafis:** *App icon* (`play-store-icon-512x512.png`, `512×512`), *Feature graphic* (`feature-graphic-1024x500.png`, `1024×500`), dan `5` *Phone screenshots* (`1080×1920`).
- [x] **C4. Lengkapi seluruh bagian *Policy & App Content* (`User` / `Agent`):**
  - **11/11 deklarasi berstatus *Actioned* (`0` *Needs attention*, 11 Des 2026):**
    1. *Privacy policy* (`https://members.zenfamilyspa.id/privacy-policy`)
    2. *App access / Sign in details* (*Guest Explore* + *Continue with Google* + OTP WhatsApp untuk *Booking Request*)
    3. *Ads* (`No`)
    4. *Content ratings (IARC)* (`All ages` / ESRB `Everyone` / PEGI `3` / IARC `Rated for 3+`)
    5. *Target audience and content* (`18 and over`, appeal to children: `No`)
    6. *Advertising ID* (`No`)
    7. *Government apps* (`No`)
    8. *Financial features* (`My app doesn't provide any financial features`)
    9. *Health apps* (`My app does not have any health features`)
    10. *Data safety* (`Personal info`, `Messages`, `Health and fitness`, `App activity`, `Device or other IDs`; *Collected only, Not shared*; *Encrypted in transit*; Deletion URL `https://members.zenfamilyspa.id/account-deletion`)
    11. *App-level trader status and Terms of Service* (`Yes, my trader status applies to this app`; URL *Terms of Service* dikosongkan sementara via Opsi B)
- [x] **C5. (Lanjutan — Opsi A) Tambahkan halaman `/terms-of-service` bilingual (EN/ID) & siap ditautkan di Play Console (`Agent` + `User`):**
  - **Catatan `frontend\tospage` (`https://tos.zenfamilyspa.id/terms-of-service`):** Terverifikasi sudah live (HTTP `200`), namun isinya khusus untuk **Zen Internal App** (*employees only*), sehingga **tidak boleh** dipakai ulang untuk aplikasi member publik agar tidak memicu penolakan review.
  - Rute `/terms-of-service` khusus *Zen Members* (bilingual EN/ID) telah ditambahkan di `src/pages/LegalPages.tsx`, `src/App.tsx`, `src/components/LoginView.tsx`, `src/pages/AccountPage.tsx`, dan `src/lib/appTranslations.ts`, serta sudah di-push ke `zenmemberapps:main` bersama `public/.well-known/assetlinks.json` (SHA-256 Play App Signing).
  - Setelah *redeploy* Coolify `https://members.zenfamilyspa.id` dan verifikasi `https://members.zenfamilyspa.id/terms-of-service` (HTTP `200`), lengkapi kolom URL *Terms of Service* pada menu *App content $\rightarrow$ App-level trader status and Terms of Service* di Play Console.

---

### Fase D — Upload Pertama (*Internal Testing*) & Sinkronisasi *Play App Signing Key*
- [x] **D1. Unggah `.aab` pertama ke *Internal Testing* (`User`):**
  - Rilis **`1.0.0 (3)`** (`versionCode = 3`, `targetSdkVersion = 36`, `minSdkVersion = 24+`, `Supported Android devices: 19,769`, `0` *blocking errors*) telah berhasil dipublikasikan ke *Internal testing* (`Available to internal testers`, 11 Des 10:42 AM).
  - Daftar tester **`Zen Internal Testers`** (`17` akun Gmail) telah dibuat, dicentang, dan disimpan di tab *Testers* sehingga *Track summary* kini berstatus **`Active`**.
  - *Opt-in URL* (`Join on the web`): `https://play.google.com/apps/internaltest/4701750467883485930`
- [ ] **D2. Salin & sinkronkan *App Signing Key Certificate* (`User` + `Agent`):**
  - Sertifikat aktif **Play App Signing — Classical key (In use)** telah diambil dari Play Console:
    - **SHA-1:** `30:DB:57:8F:51:AE:CC:A1:05:AC:4E:CD:DE:4B:C3:51:A8:66:01:F9`
    - **SHA-256:** `82:57:4E:5F:B1:A5:1A:DA:25:30:69:97:BB:6B:44:7E:30:C8:75:C7:45:9B:63:33:88:12:3C:74:F5:3B:DE:76`
  - **Firebase Console (`zenfamilyauthentic`):** Sudah ditambahkan & tersimpan di `Zen Member` (`id.zenfamilyspa.members`) bersama Upload Keystore (4 sidik jari aktif).
  - **`public/.well-known/assetlinks.json`:** SHA-256 Play App Signing sudah ditambahkan, tervalidasi JSON (`2` SHA-256 aktif), `.bak` sudah dibersihkan, dan di-commit/push ke `zenmemberapps:main` bersama `/terms-of-service` (`C5`). Tinggal **1x redeploy Coolify `https://members.zenfamilyspa.id`** agar live di web.
- [ ] **D3. Verifikasi aplikasi unduhan dari Play Store *Internal Testing* (`User`):**
  - Terima tautan *opt-in* Internal Testing di HP Android $\rightarrow$ instal aplikasi dari Play Store (bukan APK sideload).
  - Uji Google OAuth Sign-In dan penerimaan notifikasi FCM untuk memastikan sertifikat *Play App Signing* sudah sinkron dengan Firebase dan `assetlinks.json`.

---

### Fase E — *Closed Testing* Wajib Akun Personal (Min. 12 Tester × 14 Hari)
- [x] **E1. Kumpulkan daftar email tester (`User`):**
  - Sudah disiapkan dan tersimpan **`17` akun Gmail** dalam daftar **`Zen Internal Testers`** (memenuhi minimal 12 tester + 5 cadangan).
- [x] **E2. Konfigurasi, kirim & persetujuan awal *Closed Testing* (`User` / `Agent`):**
  - Track **`Closed testing - Alpha`** telah dikonfigurasi (`Countries`: `Indonesia`; `Testers`: `Zen Internal Testers` — `17` akun Gmail; rilis **`1.0.0 (3)`** `versionCode 3`, catatan rilis `en-US` & `id`, `Start full rollout`, `0` *blocking errors*).
  - **Status Review Google (11 Des 2026 11:58 AM):** Disetujui — **`Available to selected testers`** (`1 version code`, `Released on Dec 11 11:58 AM`).
  - *Opt-in URL* (siap dibagikan setelah redeploy Coolify `D2` selesai): `https://play.google.com/apps/testing/id.zenfamilyspa.members`
- [ ] **E3. Jalankan masa uji 14 hari berturut-turut (`User` + Tim Tester):**
  - Setelah rilis *Closed Testing* disetujui, kirim tautan *opt-in* kepada seluruh tester.
  - Pastikan minimal **12 tester** menekan *Become a tester*, menginstal dari Play Store, dan aktif membuka/menguji aplikasi secara berkala selama **14 hari penuh** serta mengisi catatan umpan balik.
- [ ] **E4. Pembaruan build jika ada temuan bug (`Agent` + `User`):**
  - Setiap unggahan ulang `.aab` wajib menaikkan `versionCode` (`2`, `3`, dst.) dan `versionName` di `android/app/build.gradle`.

---

### Fase F — Pengajuan Akses & Publikasi *Production* (Go-Live)
- [ ] **F1. Ajukan *Apply for Production Access* (`User`):**
  - Setelah syarat 12 tester × 14 hari terpenuhi di Play Console, isi formulir pengajuan akses Production (jelaskan ringkasan pengujian oleh staf/pelanggan Zen, umpan balik yang dikumpulkan, dan perbaikan yang dilakukan).
- [ ] **F2. Kirim rilis *Production* (`User`):**
  - Setelah akses Production disetujui Google, pastikan build `.aab` terbaru menggunakan konfigurasi **Production** (`ihdlwogvjfgawgsalgng`, `VITE_APP_MODE="PROD"`), lalu ajukan ke jalur **Production** (*Rollout 100%*).
- [ ] **F3. Pasca-Rilis & Lanjutan Fase 2.1 (`Agent` + `User`):**
  - Pantau status *Live on Google Play*, *Android Vitals* (crash/ANR), dan ulasan pengguna.
  - Lanjutkan **Fase 2.1**: tambahkan banner/tombol resmi **Download on Google Play** pada `frontend\website` (`zenfamilyspa.com`) yang mengarah ke tautan Play Store `id=id.zenfamilyspa.members`.

---

## 4. Ringkasan Pembagian Peran Eksekusi

| Tahap | Yang Dikerjakan Agent (Otomatis di Workspace) | Yang Dikerjakan Pengguna (Konsol Eksternal / Perangkat) |
| :--- | :--- | :--- |
| **Fase A** | Pangkas aset `public/assets/`, build & audit kode terbaru (`PROD`), generate `.aab`/`.apk` `< 15 MB` + verifikasi `jarsigner` | Cadangkan keystore `.jks` & `keystore.properties` |
| **Fase B** | Verifikasi endpoint HTTP `200` web Production & audit data Supabase | Redeploy Coolify `members.zenfamilyspa.id`, cek Redirect URLs Supabase, tambah SHA-1/SHA-256 ke Firebase, uji APK di HP |
| **Fase C** | Bantu penyusunan teks *Store Listing* / *Data Safety* bila diperlukan | Buat aplikasi di Play Console, ambil 5–6 screenshot HP, isi form *Store Listing* & *App Content* |
| **Fase D** | Tambah SHA-256 *App Signing* ke `assetlinks.json` & commit/push `zenmemberapps:main` | Upload `.aab` pertama ke *Internal Testing*, salin SHA *App Signing*, tambah ke Firebase, redeploy Coolify, uji install |
| **Fase E–F** | Naikkan `versionCode` & rebuild `.aab` bila ada perbaikan bug selama masa uji | Kumpulkan 15–20 tester Gmail, jalankan Closed Testing 14 hari, ajukan akses Production & rilis resmi |
