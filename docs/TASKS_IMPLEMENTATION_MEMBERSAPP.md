# Rencana Tugas & Implementasi: Zen Members App (`frontend\membersapp`)

**Status Dokumen:** Implementasi Berjalan (*Fase 0, Fase 1, & fondasi rilis Play Store/FCM/App Links selesai; diperbarui 1 Desember 2026 — lihat `PROJECT_SUMMARY_MEMBER_APP.md`*)  
**Tanggal Disusun:** 29 November 2026  
**Target Aplikasi:** Zen Members App (PWA + Capacitor Android/Play Store & iOS)  
**Lingkungan Pengembangan Awal:** Supabase **Staging** (`okchlapizmhoueeeldrh`) $\rightarrow$ Production (`ihdlwogvjfgawgsalgng`)

---

## 1. Prinsip Arsitektur & Batasan Bisnis Wajib

1. **Prioritas Tahap Awal — Manajemen Member & Adopsi Play Store:**
   - Karena Website Statis (`frontend\website`) sudah memiliki fitur login member (`public.web_members` via Google OAuth), **fokus fase awal** adalah mengelola data member (*Wellness Profile*, Kartu Member Digital, riwayat kunjungan/ulasan, direktori layanan/cabang, serta CRM chat) melalui **Zen Members App**.
   - Website Statis akan menampilkan ajakan/tautan terarah agar member yang sudah login segera menginstal **Zen Members App** dari **Google Play Store**.
2. **Aturan Booking — Persetujuan Resepsionis (*No Auto-Assign Therapist/Room*):**
   - Member **tidak** mendapatkan alokasi terapis ataupun ruangan secara otomatis dari sistem.
   - Member hanya mengirimkan **Permintaan Reservasi (*Booking Request*)**, dan statusnya wajib menunggu **persetujuan (*Approval*) dari Resepsionis cabang** (setelah resepsionis memeriksa ketersediaan aktual di kasir lokal `ZenSystem Desktop`).
3. **Tahap Akhir — Booking & Pembelian Gift Certificate (GC):**
   - Implementasi **Booking (dengan persetujuan resepsionis)** dan **Pembelian Digital GC** ditempatkan pada **fase paling akhir** setelah fondasi aplikasi, manajemen member, serta rilis Play Store stabil.
4. **Kepatuhan Aturan Ekosistem Zen:**
   - **Isolasi Namespace (`web_*****`):** Seluruh tabel/view baru wajib menggunakan prefix `web_*****` (memperluas `public.web_members`) dan **dilarang** mengubah/menabrak tabel `profiles`, `users_profile`, `ot_pos_*`, maupun `ot_hrd_*`.
   - **Standar UI & Bahasa:** Bahasa Indonesia baku (opsional bilingual `[ ID | EN ]` selaras `frontend\website`), palet Zen Luxury (`#889D35` Matcha, `#D2C0A7` Sand, `#F8F5F1` Linen, `#3C3C32` River Stone).
   - **Keamanan & Resiliensi Klien:** Wajib menerapkan `resilientAuthLock`, `fetchWithTimeout`, bypass Service Worker untuk `*.supabase.co`, dan stripping `console`/`debugger` pada build produksi.

---

## Fase 0: Persiapan Fondasi, Repositori & Skema Database Staging

**Tujuan:** Menyiapkan kerangka proyek `frontend\membersapp`, integrasi Capacitor Android, dan perluasan skema `web_members` di Supabase Staging tanpa mengganggu aplikasi lain.

- [x] **0.1. Inisialisasi Proyek Frontend (`frontend\membersapp`)**
  - [x] Buat proyek React 18 + Vite + TypeScript (Strict Mode) + Tailwind CSS + Shadcn UI.
  - [x] Konfigurasi `vite-plugin-pwa` (Workbox `NetworkOnly` untuk `*.supabase.co`, `autoUpdate`, ikon & manifest Zen).
  - [x] Siapkan `src/lib/supabase.ts` dengan pola `resilientAuthLock` & `fetchWithTimeout` (mengadopsi standar `warehousemanagement` & `worklogs`), serta konfigurasi `.env.staging` dan `.env.production`. _(implementasi aktual: `src/lib/supabaseClient.ts` dengan FIFO auth mutex pengganti Navigator Lock steal; `.env.example` tersedia)_
  - [x] Siapkan `Dockerfile` multi-stage (`node:22-alpine` $\rightarrow$ `nginx:alpine`) dan `nginx.conf` (`/healthz`, anti-stale cache `index.html`) untuk preview/PWA di Coolify Staging.
- [x] **0.2. Konfigurasi Capacitor (Target Google Play Store)**
  - [x] Inisialisasi Capacitor v6+ (`appId: id.zenfamilyspa.members`, `appName: Zen Members`) dan generate folder `android/` (`npx cap add android`, SDK 35, Java 17).
  - [x] Buat `src/lib/nativeBridge.ts` untuk memisahkan fitur native (`Capacitor.isNativePlatform()`) vs browser PWA (`@capacitor/push-notifications`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`).
  - [x] Siapkan Deep Linking (`id.zenfamilyspa.members://auth/callback`) & Android App Links (`android:autoVerify="true"` + `public/.well-known/assetlinks.json` + rute Nginx) agar Google OAuth di Android kembali mulus ke dalam aplikasi Capacitor.
- [x] **0.3. Migrasi Database Supabase Staging & Production (`backend\supabase`)**
  - [x] Buat dan jalankan migrasi `20261129220000_extend_web_members_for_membersapp.sql` & `20261129230000_create_web_wa_otp_and_change_requests.sql` untuk memperluas `public.web_members` (`gender`, `preferred_outlet`, `wellness_notes` JSONB, `fcm_token`, `app_platform`, `app_installed_at`, `last_active_at`, `loyalty_points`, `tier_level`, `member_code`), RPC `get_my_member_ratings()`, serta tabel `web_wa_otp_requests` & `web_wa_change_requests` di Staging & Production (`zensupabase` `f593a20`).
  - [x] Pastikan kebijakan RLS ketat: member hanya membaca/mengubah baris miliknya (`auth_user_id = auth.uid()`), kunci `phone_wa`/`phone_otentication` via trigger `trg_web_members_lock_verified_phone`, serta Edge Functions `send-wa-otp` & `verify-wa-otp` (`FONNTE_TOKEN` + `--no-verify-jwt`) aktif di Staging & Production. _(kebijakan baca manajemen member WHMS Role 5, 8, 13, 18 menyusul pada Fase 3.1)_
  - [x] Daftarkan URL callback `membersapp` ke **Redirect URLs** di Supabase Authentication Studio. _(Staging `https://trial-members.zenfamilyspa.id/**`, Production `https://members.zenfamilyspa.id/**`, & Custom URL Scheme `id.zenfamilyspa.members://auth/callback` selesai)_

---

## Fase 1: Manajemen Member, Autentikasi & *Wellness Profile* (Prioritas Utama)

**Tujuan:** Member yang sebelumnya login di Web Static memiliki aplikasi khusus untuk mengelola identitas keanggotaan, preferensi pijat, dan riwayat interaksi mereka.

- [~] **1.1. Autentikasi Terpadu & Onboarding Member**
  - [x] Implementasikan login Google OAuth (PKCE) yang langsung tersinkron ke `public.web_members` (memastikan 1 akun Google di Web Static = 1 akun di Zen Members App).
  - [x] Implementasikan halaman lengkapi profil wajib saat login perdana (Nama Lengkap, Nomor WhatsApp aktif dengan validasi RPC `check_member_phone_wa_available`, verifikasi OTP WhatsApp via Fonnte `send-wa-otp` & `verify-wa-otp`, kunci nomor terverifikasi, serta pengajuan ubah nomor `web_wa_change_requests`, Tanggal Lahir, Gender).
  - [x] Catat stempel waktu `app_installed_at` & `fcm_token` (jika dibuka melalui aplikasi Capacitor) untuk melacak konversi pengguna Web Static $\rightarrow$ Mobile App. _(`app_installed_at`, `last_active_at`, `app_platform` via `recordMemberAppTelemetry`; `fcm_token` via `registerNativePushNotifications` + `saveMemberFcmToken`)_
- [x] **1.2. Beranda Member & Kartu Keanggotaan Digital**
  - [x] Bangun **Digital Member Card** dengan QR Code unik ID Member (`web_members.id` / kode member) agar mudah dipindai/dicatat di meja resepsionis cabang saat *walk-in*.
  - [x] Tampilkan ringkasan status keanggotaan, poin loyalitas (persiapan), serta carousel **Berita & Promo** aktif dari `public.web_news_promo`.
- [x] **1.3. Modul *Client Wellness & Preference Profile***
  - [x] Bangun form pengelolaan preferensi treatment:
    - Tingkat tekanan pijatan (*Soft*, *Medium*, *Hard*).
    - Alergi (*essential oil*, bahan scrub, dll.).
    - Kondisi medis / kontraindikasi (hamil, cedera, tekanan darah tinggi, dll.).
    - Preferensi gender terapis (*Bebas*, *Pria*, *Wanita*).
- [x] **1.4. Direktori Cabang, Layanan & Riwayat Aktivitas Member**
  - [x] Tampilkan daftar cabang aktif (`master_outlet` + fasilitas `web_outlet_facilities` + tombol buka Google Maps & WhatsApp cabang).
  - [x] Tampilkan katalog layanan (`web_services` + ketersediaan cabang `web_outlet_services`, tetap mematuhi *Zero-Price Standard* di fase ini).
  - [x] Tampilkan tab **Riwayat Saya**: daftar rating yang pernah dikirim member (`web_guest_rating_submissions`) dan ulasan testimoni (`web_testimonials`).
- [x] **1.5. Dukungan Bilingual (`[ ID | EN ]`)**
  - [x] Terapkan sistem i18n ringan (**`en` default**, `id` opsional, toggle `[ EN | ID ]` tersimpan di `localStorage` `zen_members_language`) selaras dengan `frontend\website` menggunakan helper `getLocalizedText()`.

---

## Fase 2: Integrasi Ajakan Instalasi di Web Static & Rilis Google Play Store

**Tujuan:** Mengarahkan seluruh member yang login di Website Statis (`frontend\website`) untuk mengunduh dan menggunakan **Zen Members App** dari Google Play Store.

- [ ] **2.1. Pembaruan Website Statis (`frontend\website`)**
  - [ ] Buat backup `.bak` file target sebelum modifikasi sesuai aturan wajib.
  - [ ] Tambahkan **Banner / Kartu Ajakan Instalasi Zen Members App** khusus bagi pengguna yang sudah login di `frontend\website` (dan tombol unduh di bagian Footer / Menu Member) dengan tautan langsung ke halaman **Google Play Store** resmi.
  - [ ] Tambahkan deteksi perangkat cerdas: tampilkan badge *"Unduh di Google Play"* untuk Android, serta opsi *"Buka versi Web App (PWA)"* untuk iOS/Desktop selama aplikasi iOS belum rilis.
- [~] **2.2. Persiapan & Publikasi Google Play Store**
  - [x] Siapkan aset grafis Play Store (`store-assets/play-store-icon-512x512.png`, `store-assets/feature-graphic-1024x500.png`, ikon Android `mipmap-*`, splash screen Zen Linen, serta salinan listing EN & ID di `docs/PLAY_STORE_RELEASE.md`). _(tinggal screenshot perangkat nyata saat internal test)_
  - [x] Siapkan halaman Kebijakan Privasi (*Privacy Policy* `/privacy-policy`) & Penghapusan Akun (*Account Deletion URL* `/account-deletion`) di `src/pages/LegalPages.tsx` + tautan di `AccountPage` & `LoginView`.
  - [~] Build Android App Bundle (`.aab` *release signed*), lakukan uji coba *Internal Testing* / *Closed Testing* menggunakan lingkungan Staging, lalu publikasikan ke Production Play Store setelah verifikasi selesai. _(signed `app-release.aab` & `app-release.apk` sudah berhasil di-build; upload ke Play Console menunggu langkah manual pengguna)_
- [x] **2.3. Push Notification Dasar (FCM)**
  - [x] Integrasikan `@capacitor/push-notifications` (`registerNativePushNotifications` di `nativeBridge.ts`, `saveMemberFcmToken` ke `web_members.fcm_token`, izin `POST_NOTIFICATIONS`, channel `zen_members_updates`, toast foreground & navigasi tap, serta `android/app/google-services.json` aktif pada build rilis `.aab`/`.apk`).

---

## Fase 3: Manajemen Member di WHMS & Integrasi CRM Chat

**Tujuan:** Memberikan visibilitas dan kontrol manajemen member kepada tim pusat/holding di WHMS serta menyatukan komunikasi CRM di dalam aplikasi.

- [ ] **3.1. Modul Manajemen Member di WHMS (`frontend\warehousemanagement`)**
  - [ ] Tambahkan halaman baru di bawah grup **Web Data** (akses ketat Role `[5, 8, 13, 18]`, dibungkus `<DashboardLayout>`, dan perbarui `MENU_ACCESS_MATRIX.md`):
    - Daftar seluruh `web_members` beserta filter status instalasi aplikasi (`Sudah Install App` vs `Hanya Web`), cabang favorit, dan tanggal lahir/bulan ulang tahun.
    - Statistik adopsi aplikasi member (Total Member Web vs Total Member App).
- [x] **3.2. Integrasi CRM Web Chat di `membersapp`**
  - [x] Hubungkan fitur bantuan/chat di dalam `membersapp` ke tabel `web_chat_rooms`, `web_chat_messages`, dan `web_chat_knowledge` yang sudah ada (sehingga percakapan member langsung masuk ke **WHM Inbox Outlet / Inbox Holding** serta memicu notifikasi `tmrWebChat` di kasir). _(Tombol peluncur `FloatingChatWidget` berupa ikon bulat ringkas di atas `BottomNav`, commit `f476d24`)_

---

## Fase 4: Implementasi Booking dengan Persetujuan Resepsionis (*Tahap Akhir — Bagian 1*)

**Tujuan:** Memungkinkan member mengajukan permintaan reservasi tanpa mengunci terapis/ruangan secara otomatis, melainkan melalui alur persetujuan (*approval*) oleh Resepsionis cabang.

- [ ] **4.1. Skema Database Permintaan Booking (`web_bookings`)**
  - [ ] Buat migrasi tabel `public.web_bookings` (dan `web_booking_logs`) dengan kolom:
    - `booking_code` (unik, untuk QR Check-In), `member_id` (FK `web_members`), `kode_outlet` (FK `master_outlet`), `service_id` (FK `web_services`).
    - `requested_date`, `requested_time`, `preferred_therapist_gender`, `preferred_therapist_name` (opsional, sebatas preferensi, bukan penguncian jadwal), `guest_count` (Single / Couple), `member_notes` (otomatis melampirkan ringkasan `wellness_notes`).
    - `status`: `PENDING_APPROVAL` $\rightarrow$ `APPROVED` / `REJECTED` / `RESCHEDULE_PROPOSED` / `CHECKED_IN` / `COMPLETED` / `CANCELLED_BY_MEMBER`.
    - Kolom hasil persetujuan resepsionis: `approved_by` (`users_profile.id`), `approved_at`, `confirmed_time`, `assigned_room_label` (opsional teks/catatan), `reception_notes`, `rejection_reason`.
  - [ ] Aktifkan `web_bookings` pada publikasi `supabase_realtime`.
- [ ] **4.2. Antarmuka Pengajuan Booking di `membersapp`**
  - [ ] Wizard 3 langkah ringkas: **Pilih Cabang** $\rightarrow$ **Pilih Layanan & Durasi** $\rightarrow$ **Pilih Tanggal, Jam Perkiraan & Preferensi** $\rightarrow$ **Konfirmasi Pengajuan**.
  - [ ] Tampilkan informasi jelas kepada member: *"Permintaan reservasi Anda akan dikonfirmasi oleh resepsionis cabang maksimal dalam X menit."*
  - [ ] Halaman **Reservasi Saya**: lacak status *real-time* (`Menunggu Persetujuan`, `Disetujui` + tampilkan QR Check-In, `Diusulkan Jam Lain`, atau `Ditolak` beserta alasannya) dan tombol batalkan reservasi.
- [ ] **4.3. Antarmuka Persetujuan Resepsionis (WHMS + Notifikasi `ZenSystem Desktop`)**
  - [ ] Tambahkan modul **Persetujuan Booking Online** di WHMS (akses Role `6, 19, 8` terkunci pada `kode_outlet` masing-masing cabang) untuk melihat daftar pengajuan `PENDING_APPROVAL` beserta `wellness_notes` member.
  - [ ] Resepsionis memeriksa jadwal aktual di kasir lokal `ZenSystem Desktop`, lalu menekan **Setujui**, **Usulkan Jam Baru**, atau **Tolak** (dengan alasan).
  - [ ] Perluas timer polling `tmrWebChat` (atau tambah timer ringan) di `ZenSystem Desktop` (`FMain.pas`) untuk membunyikan alarm/toast di komputer kasir cabang setiap kali ada `web_bookings` baru berstatus `PENDING_APPROVAL`.
  - [ ] Kirim notifikasi hasil persetujuan ke member via Push Notification (FCM) dan/atau WhatsApp (`n8n`).

---

## Fase 5: Implementasi Pembelian Gift Certificate / Digital GC (*Tahap Akhir — Bagian 2*)

**Tujuan:** Memungkinkan member membeli Digital Gift Certificate (GC) langsung dari `membersapp` yang otomatis kompatibel dengan pemindaian QR 24 karakter di kasir `ZenSystem Desktop`.

- [ ] **5.1. Skema Harga Layanan & Order GC (`web_gc_orders`)**
  - [ ] Buat tabel `public.web_gc_orders` (status: `PENDING_PAYMENT`, `PAID`, `EXPIRED`, `FAILED`, `CANCELLED`) yang terhubung ke `web_members` dan `web_services` (beserta konfigurasi harga resmi GC online per kategori/cabang).
  - [ ] Pastikan setelah pembayaran lunas, sistem men-generate record resmi ke `public.ot_pos_gc_transaction` dengan standar eksisting: `qrcode` **24 karakter unik**, `gc_number` berprefix khusus (misal `MBAPP.*`), `expired_date` (+120 hari sesuai aturan `FPosPembayaranPay.pas`), dan `is_active = true`.
- [ ] **5.2. Integrasi Payment Gateway (Supabase Edge Functions)**
  - [ ] Pilih & integrasikan Payment Gateway (Midtrans / Xendit) melalui Edge Function `create-gc-payment` dan webhook `gc-payment-webhook` (wajib verifikasi signature server-side & idempoten).
  - [ ] Tambahkan *pg_cron* atau mekanisme kedaluwarsa otomatis untuk `web_gc_orders` yang tidak dibayar melewati batas waktu.
- [ ] **5.3. Antarmuka Beli GC & Dompet Voucher (`My GC Wallet`) di `membersapp`**
  - [ ] Katalog paket/nominal Gift Certificate yang dapat dibeli oleh member + halaman checkout Payment Gateway (QRIS / Virtual Account / E-Wallet).
  - [ ] Halaman **Dompet GC Saya**:
    - Menampilkan daftar GC aktif milik member lengkap dengan gambar e-voucher, **2D QR Code (24 karakter)** dan **1D Barcode** agar langsung terbaca oleh scanner kasir `ZenSystem Desktop` (`btnFindGCClick`).
    - Menampilkan status masa berlaku (`expired_date`) dan riwayat pemakaian (`has_used`, `used_at`, cabang pemakaian).
    - Fitur opsional: **Kirim / Hadiahkan GC** ke sesama member atau unduh gambar e-voucher JPEG untuk dibagikan via WhatsApp.

---

## Ringkasan Urutan Eksekusi

| Urutan | Fase | Fokus Utama | Ketergantungan Sistem |
| :---: | :--- | :--- | :--- |
| **1** | **Fase 0** | Setup repo `membersapp`, Capacitor Android, & skema `web_members` Staging | Supabase Staging, Coolify |
| **2** | **Fase 1** | Manajemen Member, Google OAuth, Kartu Member Digital, & *Wellness Profile* | `web_members`, `master_outlet`, `web_services` |
| **3** | **Fase 2** | Ajakan instalasi Play Store di `frontend\website` & rilis Play Store | `frontend\website`, Google Play Console |
| **4** | **Fase 3** | Panel Manajemen Member di WHMS & integrasi CRM Chat | `frontend\warehousemanagement`, `web_chat_*` |
| **5** | **Fase 4** | **Booking** (dengan persetujuan resepsionis, tanpa auto-assign terapis/ruang) | WHMS (`Role 6, 19`), `ZenSystem Desktop`, `n8n` |
| **6** | **Fase 5** | **Pembelian Digital GC** & Dompet GC (terintegrasi kasir `ZenSystem`) | Payment Gateway, Edge Functions, `ot_pos_gc_transaction` |

> Legenda: `[x]` selesai, `[~]` sebagian, `[ ]` belum. Sisa langkah eksternal / fase berikutnya: menambahkan SHA-1 & SHA-256 Upload Keystore ke Firebase Console, menambahkan SHA-256 Play App Signing ke `public/.well-known/assetlinks.json` & Firebase, mengunggah `.aab` ke Google Play Console, banner install Play Store di `frontend\website` (Fase 2.1), serta modul manajemen member & approval `web_wa_change_requests` di WHMS (Fase 3.1).
