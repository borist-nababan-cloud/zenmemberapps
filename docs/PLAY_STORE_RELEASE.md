# Panduan Rilis Google Play Store: Zen Members (`id.zenfamilyspa.members`)

Dokumen ini merangkum konfigurasi Android native, penandatanganan rilis (`.aab`), verifikasi Deep Link / Android App Links, integrasi FCM, serta materi *listing* Google Play Console untuk **Zen Members App**.

---

## 1. Informasi Paket & Build Rilis

- **Application ID / Package Name:** `id.zenfamilyspa.members`
- **Target & Compile SDK:** Android 15 (API `35`), `minSdkVersion` `23`
- **Versi Awal:** `versionCode 1`, `versionName "1.0.0"`
- **Lokasi Output Build:**
  - Android App Bundle (untuk Google Play Store): `android/app/build/outputs/bundle/release/app-release.aab`
  - Signed Release APK (untuk uji pasang langsung): `android/app/build/outputs/apk/release/app-release.apk`
- **Perintah Build Ulang (dengan JDK 17/21 Android Studio):**
  ```powershell
  $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
  $env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
  npm run android:aab
  ```

---

## 2. Upload Keystore & Digital Asset Links (`assetlinks.json`)

- **Upload Keystore Lokal (diabaikan `.gitignore`):**
  - File Keystore: `android/keystore/zen-members-upload.jks`
  - Konfigurasi Signing: `android/keystore.properties`
  - Alias: `zen-members-upload`
  - **Penting:** Simpan cadangan aman file `zen-members-upload.jks` dan `keystore.properties` di luar repositori (misal *password manager* / brankas perusahaan). Kehilangan *upload keystore* memerlukan proses reset kunci di Google Play Console.
- **SHA-256 Upload Key:**
  `9E:F8:8B:16:6B:AE:94:E6:12:AF:C4:CC:7F:F9:D3:81:00:E5:25:68:E7:7E:53:F4:38:22:4A:16:02:79:95:26`
- **File Verifikasi App Links:**
  `public/.well-known/assetlinks.json` (otomatis terpasang di `https://members.zenfamilyspa.id/.well-known/assetlinks.json` dan `https://trial-members.zenfamilyspa.id/.well-known/assetlinks.json` melalui `nginx.conf`).
  - **Catatan Play App Signing:** Setelah mengunggah `.aab` ke Google Play Console (*Internal Testing*), salin **SHA-256 App Signing Key Certificate** dari menu *Setup $\rightarrow$ App signing* dan tambahkan ke array `sha256_cert_fingerprints` di `public/.well-known/assetlinks.json` lalu redeploy web Coolify agar HTTPS App Links terverifikasi penuh oleh Android.

---

## 3. OAuth Deep Link & Supabase Redirect URLs

Pastikan URL berikut terdaftar di **Supabase Dashboard $\rightarrow$ Authentication $\rightarrow$ URL Configuration $\rightarrow$ Redirect URLs** (Staging & Production):
- `id.zenfamilyspa.members://auth/callback` *(Custom URL Scheme native Android/iOS)*
- `https://members.zenfamilyspa.id/**`
- `https://trial-members.zenfamilyspa.id/**`

---

## 4. Aktivasi Firebase Cloud Messaging (FCM)

Kode klien (`@capacitor/push-notifications`, `registerNativePushNotifications` di `src/lib/nativeBridge.ts`, dan `saveMemberFcmToken` ke `public.web_members.fcm_token`) sudah terintegrasi penuh, termasuk izin `POST_NOTIFICATIONS` (Android 13+) dan channel `zen_members_updates`.

Agar token FCM aktif pada perangkat Android:
1. Buat atau buka proyek **Firebase Console** dan tambahkan aplikasi Android dengan package name **`id.zenfamilyspa.members`**.
2. Daftarkan SHA-1 / SHA-256 dari *Upload Keystore* (dan nantinya *App Signing Key* Play Console).
3. Unduh **`google-services.json`** dan letakkan di:
   `frontend/membersapp/android/app/google-services.json` *(diabaikan oleh `.gitignore`)*.
4. Jalankan ulang `npm run android:aab` (plugin `com.google.gms.google-services` otomatis aktif saat `google-services.json` terdeteksi).

---

## 5. URL Wajib Google Play Console (Tersedia Built-In di Aplikasi)

Aplikasi web/PWA dan Android telah menyediakan rute langsung berikut (bilingual EN/ID):
- **Privacy Policy URL:** `https://members.zenfamilyspa.id/privacy-policy`
- **Account & Data Deletion URL:** `https://members.zenfamilyspa.id/account-deletion`

---

## 6. Aset Grafis & Teks Listing Play Store

- **Lokasi Aset Grafis (`store-assets/`):**
  - App Icon (512×512 PNG): `store-assets/play-store-icon-512x512.png`
  - Feature Graphic (1024×500 PNG): `store-assets/feature-graphic-1024x500.png`
- **Teks Listing — English (Default):**
  - **App Name:** Zen Members — Family Spa
  - **Short Description (maks. 80 kar.):**
    `Official Zen Family Spa & Reflexology member card, wellness profile & outlets.`
  - **Full Description:**
    Experience effortless wellness with the official Zen Family Spa & Reflexology Members App.
    - **Digital Member Card (QR):** Present your personal Member ID QR (`ZM-*`) at reception across 10+ Zen outlets.
    - **Wellness & Preference Profile:** Save your massage pressure level, therapist gender preference, allergies, and medical notes for safe, consistent care.
    - **News & Exclusive Promotions:** Stay updated with active seasonal offers and branch announcements.
    - **Branch & Treatment Directory:** Explore body massage, foot reflexology, outlet facilities, Google Maps directions, and direct concierge chat.
    - **Verified WhatsApp & Activity:** Secure your member profile with WhatsApp OTP verification and review your visit ratings.

- **Teks Listing — Bahasa Indonesia:**
  - **Nama Aplikasi:** Zen Members — Family Spa
  - **Deskripsi Singkat (maks. 80 kar.):**
    `Kartu member digital, profil wellness & direktori resmi Zen Family Spa.`
  - **Deskripsi Lengkap:**
    Nikmati kemudahan layanan keanggotaan resmi Zen Family Spa & Reflexology melalui aplikasi Zen Members.
    - **Kartu Member Digital (QR):** Tunjukkan QR ID Member Anda (`ZM-*`) di meja resepsionis pada lebih dari 10 cabang Zen.
    - **Profil Wellness & Preferensi:** Simpan preferensi tekanan pijat, gender terapis, alergi, dan catatan kesehatan untuk kenyamanan perawatan Anda.
    - **Berita & Promo Eksklusif:** Dapatkan informasi penawaran khusus dan pengumuman cabang terbaru.
    - **Direktori Cabang & Layanan:** Jelajahi pilihan Body Massage, Foot Reflexology, fasilitas cabang, petunjuk arah Google Maps, dan layanan chat terpadu.
    - **Verifikasi WhatsApp & Aktivitas:** Amankan akun Anda dengan verifikasi OTP WhatsApp dan pantau riwayat penilaian kunjungan.
