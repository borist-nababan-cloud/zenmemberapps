# PRODUCT REQUIREMENTS DOCUMENT (PRD)
**Nama Proyek:** ZenFlow Spa & Reflexology CRM (Omnichannel Web PWA & Mobile App)  
**Versi:** 2.0 (Arsitektur Single Codebase: React + Vite + PWA + Capacitor)  
**Tanggal:** 16 November 2026  
**Stack Teknologi:** React 18+, Vite, TypeScript, Tailwind CSS, Shadcn UI, Capacitor v6+, Supabase  

---

## 1. Ringkasan Eksekutif & Tujuan Produk
Aplikasi ini dirancang sebagai sistem manajemen hubungan pelanggan (CRM) dan reservasi *real-time* terpadu untuk bisnis **Spa, Body Massage, dan Foot Reflexology**. Dengan pendekatan **Single Codebase (PWA + Capacitor)**, aplikasi ini mampu melayani seluruh ekosistem pengguna dari satu basis kode:

1. **Pelanggan Walk-in & Online (Zero-Friction PWA):** Tamu dapat melakukan reservasi langsung dari browser seluler melalui pemindaian QR Code di meja resepsionis atau tautan WhatsApp/Instagram tanpa wajib mengunduh aplikasi terlebih dahulu.
2. **Member Loyal (Native Mobile App via Capacitor):** Pelanggan tetap dapat mengunduh aplikasi di Google Play Store / Apple App Store untuk mendapatkan notifikasi *push* (FCM/APNs), kartu keanggotaan digital, dan manajemen saldo paket sesi.
3. **Resepsionis, Terapis & Admin (Role-Based Web/Tablet View):** Tim operasional menjalankan modul jadwal harian, pemindaian QR *check-in*, catatan *treatment*, dan manajemen status ruangan dari perangkat tablet meja depan maupun *smartphone* pribadi.

### Target KPI Bisnis
* **Penurunan No-Show:** Minimal 40% melalui pengingat otomatis (H-1 & H-2 jam) dan sistem DP/potong kuota paket.
* **Konversi Booking Cepat:** Waktu pemesanan dari buka tautan hingga konfirmasi kurang dari 60 detik (tanpa hambatan instalasi).
* **Akurasi Jadwal (Zero Double-Booking):** 100% eliminasi bentrok antara jadwal terapis, ketersediaan tipe ruangan, dan jeda pembersihan (*cleaning buffer*).

---

## 2. Peran Pengguna (User Personas & Role Routing)
Aplikasi menggunakan satu pintu masuk (*unified login* / tamu tanpa login untuk *browsing*) dengan pemisahan tampilan berbasis peran (*Role-Based Access Control*):

| Peran (`role`) | Platform Utama | Kebutuhan & Akses Utama |
| :--- | :--- | :--- |
| **`customer`** | Mobile PWA & Capacitor App (Android/iOS) | Booking treatment, pilih terapis/ruangan, riwayat alergi/tekanan pijat, saldo paket sesi, poin loyalitas, & *push notification*. |
| **`therapist`** | Capacitor App / Mobile PWA | Melihat jadwal harian pribadi, membaca *wellness profile* klien sebelum sesi, update status sesi (*Start/Finish*), & mencatat observasi pasca-sesi. |
| **`receptionist`** | Tablet / Desktop Web PWA + Capacitor QR Scanner | *Check-in* tamu (scan QR), pantau status ruangan (*Available/In-Use/Cleaning*), *walk-in booking*, *extend session*, & verifikasi pembayaran. |
| **`admin`** | Desktop Web PWA | Konfigurasi outlet, master layanan & durasi *buffer*, manajemen *shift* terapis, promo/voucher, dan analitik retensi. |

---

## 3. Ruang Lingkup Fitur Utama (Functional Scope)

### 3.1. Modul Pelanggan (`Customer Portal`)
* **FR-01 — Instant Booking Flow (PWA & Native):**
  * Pemesanan 4 langkah: Pilih Outlet → Pilih Layanan & Durasi → Pilih Terapis (Opsional/Acak) & Jam → Konfirmasi & Pembayaran/Potong Paket.
  * Mendukung *Guest Checkout* (verifikasi OTP WhatsApp/Email) agar tamu baru tidak terhambat registrasi panjang.
* **FR-02 — Client Wellness & Preference Profile:**
  * Menyimpan alergi (*essential oil*, bahan scrub), kontraindikasi medis (hamil, cedera punggung, hipertensi), serta tingkat tekanan pijatan (*Soft*, *Medium*, *Hard*).
* **FR-03 — Session Packages & Loyalty Wallet:**
  * Pelacakan sisa kuota paket (contoh: *Paket 5x Foot Reflexology 90 Menit*) beserta masa berlaku dan riwayat poin loyalitas.
* **FR-04 — Hybrid Notification & Calendar Sync:**
  * *Push Notification* via Capacitor FCM/APNs untuk pengguna aplikasi terinstal, serta *fallback* notifikasi WhatsApp/Email dan tombol *Add to Calendar (.ics)* untuk pengguna browser PWA.

### 3.2. Modul Operasional Terapis & Resepsionis (`Staff Portal`)
* **FR-05 — Pre-Session Brief & Post-Treatment Notes:**
  * 15 menit sebelum sesi dimulai, terapis menerima ringkasan keluhan dan pantangan medis klien. Setelah sesi selesai, terapis wajib mengisi catatan singkat area tubuh yang bermasalah.
* **FR-06 — Live Room & Chair Board (Front-Desk):**
  * Papan visual status ruangan (*Single Room*, *Couple Room*, *VIP Room*, *Reflexology Chair*) dengan hitung mundur sisa waktu sesi dan timer waktu pembersihan (*cleaning buffer*).
* **FR-07 — Native QR Check-In & Extend Session:**
  * Memanfaatkan plugin `@capacitor/barcode-scanner` untuk memindai QR booking tamu saat tiba, serta fitur pengecekan otomatis perpanjangan durasi (+30 menit) di tengah sesi.

### 3.3. Modul Manajemen & Retensi (`Admin Portal`)
* **FR-08 — Multi-Resource & Buffer Configuration:**
  * Pengaturan durasi layanan (`D_service`), waktu persiapan (`B_prep`), dan waktu pembersihan ruangan (`B_clean`) per jenis layanan.
* **FR-09 — Automated Retention Triggers:**
  * Identifikasi otomatis pelanggan yang tidak berkunjung lebih dari 30 hari (*churn risk*) untuk memicu pengiriman voucher *rebooking*.

---
---

# SPESIFIKASI PERANGKAT LUNAK (SRS / SKPL)

## 1. Arsitektur Sistem & Teknologi

```text
+-------------------------------------------------------------------+
|                     SINGLE CODEBASE (FRONTEND)                    |
|   React 18 + Vite + TypeScript + Tailwind CSS + Shadcn UI         |
|   State & Data Fetching: TanStack Query + Zustand                 |
+---------------------------------+---------------------------------+
                                  |
             +--------------------+--------------------+
             |                                         |
             v                                         v
+-------------------------+               +-------------------------+
|   WEB / PWA RUNTIME     |               | CAPACITOR NATIVE BRIDGE |
| - Vite PWA Plugin       |               | - @capacitor/android    |
| - Service Worker Cache  |               | - @capacitor/ios        |
| - Web Manifest          |               | - Push Notifications    |
|                         |               | - Barcode/QR Scanner    |
|                         |               | - Haptics & App Badge   |
+------------+------------+               +------------+------------+
             |                                         |
             +--------------------+--------------------+
                                  |
                                  v (HTTPS / WSS)
+-------------------------------------------------------------------+
|                       SUPABASE BACKEND (BaaS)                     |
| - Supabase Auth (Email, Phone OTP, JWT Custom Claims)             |
| - PostgreSQL 15+ (Relational Tables, Exclusion Constraints, RPC)  |
| - Row Level Security (RLS) Policies                               |
| - Supabase Realtime (Live Room & Booking Board Updates)           |
| - Edge Functions (Webhooks Payment Gateway & WhatsApp API)        |
+-------------------------------------------------------------------+