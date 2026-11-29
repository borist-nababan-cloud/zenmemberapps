# DOKUMEN PRD & SRS / SKPL
**Sistem Aplikasi Mobile CRM, Manajemen Jadwal & Operasional Spa, Body Massage, dan Foot Reflexology**

* **Versi Dokumen:** 1.0
* **Tech Stack Utama:** React Native (Expo / CLI - TypeScript), Supabase (PostgreSQL, Auth, Realtime, Edge Functions, Storage)
* **Target Pengguna:** Pelanggan (Customer App), Terapis & Resepsionis (Staff App), Pemilik/Manajer Outlet (Web/Tablet Admin)

---

# BAGIAN I: PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1. Ringkasan Eksekutif & Tujuan Produk
Bisnis jasa kebugaran (*spa, body massage, foot reflexology*) memiliki kompleksitas operasional tinggi karena ketergantungan simultan antara **ketersediaan terapis (skill & gender)**, **ketersediaan tipe ruangan/kursi**, serta **waktu jeda pembersihan (*turnaround time*)**. 

Aplikasi ini bertujuan mendigitalisasi pengalaman pemesanan pelanggan sekaligus menjadi pusat data CRM untuk meningkatkan retensi kunjungan berulang (*repeat visit*), mengurangi angka *no-show*, dan mencegah *double-booking* di lapangan.

### Metrik Keberhasilan (KPI)
* Penurunan angka *no-show* hingga **< 5%** melalui sistem DP dan pengingat otomatis.
* Peningkatan *repeat visit rate* pelanggan sebesar **25%** dalam 3 bulan pertama melalui fitur paket sesi dan loyalitas.
* **0% konflik jadwal** (*double-booking* ruangan maupun terapis) pada jam sibuk (*peak hours*).

## 2. Persona Pengguna (User Personas)
1. **Pelanggan (Customer):** Ingin memesan layanan dengan cepat, memilih terapis favorit, menyimpan preferensi tekanan pijatan/alergi agar tidak perlu menjelaskan ulang, dan memantau sisa kuota paket/poin.
2. **Terapis (Therapist):** Membutuhkan visibilitas jadwal harian secara *real-time*, membaca catatan keluhan/alergi tamu sebelum masuk ruangan, serta melihat rekap komisi/tip harian.
3. **Resepsionis / Front-Desk:** Membutuhkan kontrol penuh atas lalu lintas tamu (*check-in/check-out*), alokasi ruangan dinamis, pemantauan status pembersihan ruangan, dan penanganan *walk-in* maupun *extend session*.

## 3. Ruang Lingkup Fitur (Product Scope)

### A. Aplikasi Pelanggan (Customer App)
* **Autentikasi & Profil Kebugaran (Wellness Profile):** Login via No. HP (OTP) / Email. Form preferensi: tingkat tekanan (*Soft, Medium, Hard*), riwayat alergi minyak/aromaterapi, kondisi medis khusus (hamil, cedera), dan preferensi gender terapis.
* **Smart Booking Engine:** Pemilihan cabang, kategori layanan (*Foot Reflexology, Body Massage, Couple Spa*), durasi, pemilihan terapis (*Specific* atau *Any Available*), serta slot waktu valid secara *real-time*.
* **Manajemen Paket & Loyalitas:** Pembelian paket bundling (misal: *5x Reflexology + 1 Free*), pelacakan sisa kuota, masa berlaku, poin loyalitas, dan penukaran voucher.
* **Pembayaran & Kebijakan Reschedule:** Integrasi Payment Gateway (via Supabase Edge Functions) untuk pembayaran DP/Lunas, *reschedule* mandiri maksimal H-3 jam, serta notifikasi pengingat H-1 dan H-2 jam.
* **Ulasan & Tipping Digital:** Penilaian layanan pasca-sesi dan pemberian tip langsung ke saldo komisi terapis.

### B. Aplikasi Staf (Therapist & Receptionist App)
* **Therapist Mode:**
  * Agenda jadwal harian & status kesiapan (*Available, In-Session, Break*).
  * *Pre-Session Briefing*: Tampilan otomatis profil medis & catatan kunjungan terakhir klien 15 menit sebelum sesi dimulai.
  * *Post-Session Notes*: Input catatan area otot tegang atau rekomendasi perawatan berikutnya.
  * Dashboard komisi & tip transparan.
* **Receptionist / Floor Mode:**
  * *Live Floor Map*: Status ruangan & kursi refleksi (*Vacant/Clean, Occupied, Needs Cleaning, Maintenance*).
  * *Quick Check-In* (QR Scan) & *Walk-In Booking*.
  * Manajemen *Extend Session* (perpanjangan durasi) dan *Reassign Therapist* (penggantian terapis mendadak).

---

# BAGIAN II: SOFTWARE REQUIREMENTS SPECIFICATION (SRS / SKPL)

## 1. Arsitektur Sistem (React Native & Supabase)
* **Frontend (Mobile):** React Native (TypeScript), TanStack Query (server-state caching), Zustand (client-state), React Navigation.
* **Backend as a Service (Supabase):**
  * **PostgreSQL:** Penyimpanan data transaksional dengan *Row-Level Security* (RLS) ketat berdasarkan peran (`customer`, `therapist`, `receptionist`, `admin`).
  * **Database Functions (RPC) & Triggers:** Menangani kalkulasi slot ketersediaan, penguncian transaksi (*concurrency lock*), dan perhitungan otomatis poin/komisi.
  * **Supabase Realtime:** Sinkronisasi langsung perubahan status ruangan dan jadwal pada layar resepsionis dan terapis tanpa *refresh* manual.
  * **Supabase Edge Functions (Deno):** Webhook handler untuk Payment Gateway (Midtrans/Xendit) dan penjadwalan *Push Notification* (Expo Push / Firebase FCM) serta WhatsApp API.

## 2. Kebutuhan Fungsional (Functional Requirements)

| ID | Modul | Deskripsi Spesifikasi Fungsional |
| :--- | :--- | :--- |
| **FR-01** | **Manajemen Profil & CRM** | Sistem harus menyimpan data `wellness_profile` (tekanan, alergi, kondisi medis) per pengguna dan menampilkannya secara otomatis pada setiap *booking* baru milik pengguna tersebut. |
| **FR-02** | **Kalkulasi Blok Waktu** | Sistem harus memisahkan interval waktu menjadi dua: `Therapist_Interval` (`[T_start, T_start + D_service]`) dan `Room_Interval` (`[T_start - B_prep, T_start + D_service + B_clean]`). |
| **FR-03** | **Validasi Sumber Daya Ganda** | Slot waktu hanya ditampilkan sebagai *Available* jika memenuhi secara bersamaan: (1) Minimal ada 1 terapis aktif dalam jam shift dengan *skill* dan *gender* sesuai tanpa bentrok jadwal, DAN (2) Minimal ada 1 ruangan dengan tipe yang sesuai yang tidak bentrok pada `Room_Interval`. |
| **FR-04** | **Aturan Couple Treatment** | Jika layanan bertipe `COUPLE`, sistem wajib mengunci **1 ruangan bertipe `COUPLE_ROOM`** dan **2 terapis yang memenuhi syarat** pada interval waktu yang identik. |
| **FR-05** | **Concurrency & Soft-Lock** | Saat pelanggan menekan tombol *Checkout*, sistem membuat baris reservasi berstatus `PENDING_PAYMENT` selama **10 menit** menggunakan transaksi atomik (`SELECT ... FOR UPDATE` di PostgreSQL) untuk mencegah *race condition*. |
| **FR-06** | **Dynamic Room Assignment** | Pelanggan hanya memilih layanan dan terapis (bukan nomor ruangan). Sistem mengalokasikan ID ruangan secara otomatis dan dapat menggeser nomor ruangan antar-tipe yang sama untuk mengoptimalkan celah waktu (*anti-fragmentation*). |
| **FR-07** | **Siklus Status Ruangan** | Setelah sesi berakhir (`COMPLETED`), status ruangan otomatis berubah menjadi `NEEDS_CLEANING` selama durasi `B_clean` (misal 15 menit), dan baru dapat diubah ke `AVAILABLE` setelah staf menekan konfirmasi selesai pembersihan atau buffer waktu habis. |
| **FR-08** | **Manajemen Paket Sesi** | Saat pembayaran menggunakan paket sesi, sistem memotong saldo `remaining_credits` pada tabel `customer_packages` secara atomik dan mengembalikannya jika pembatalan dilakukan sesuai aturan H-3 jam. |
| **FR-09** | **Catatan Klinis/Terapi** | Terapis dapat menambahkan `session_notes` pasca-treatment. Catatan ini bersifat *internal-only* (tidak dapat diakses oleh peran `customer` melalui kebijakan RLS). |

## 3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | ID | Spesifikasi Teknis |
| :--- | :--- | :--- |
| **Performa** | **NFR-01** | Query pencarian slot ketersediaan (RPC `get_available_slots`) harus merespons dalam waktu **< 400 ms** untuk rentang 1 hari penuh dengan hingga 30 terapis dan 20 ruangan. |
| **Keamanan & Privasi** | **NFR-02** | Seluruh tabel di Supabase wajib mengaktifkan **Row-Level Security (RLS)**. Pelanggan hanya bisa membaca/mengubah data miliknya sendiri (`auth.uid() = user_id`). Data riwayat medis hanya bisa dibaca oleh terapis yang ditugaskan pada sesi aktif terkait. |
| **Integritas Data** | **NFR-03** | Penggunaan *PostgreSQL Exclusion Constraints* (`EXCLUDE USING gist`) atau *Row-Level Locking* pada RPC booking untuk menjamin **0% kemungkinan double-booking** meski terjadi 100 request bersamaan pada detik yang sama. |
| **Real-time & Offline** | **NFR-04** | Perubahan status check-in dan status kebersihan ruangan harus tersinkronisasi ke seluruh perangkat staf dalam waktu **< 1.5 detik** melalui Supabase Realtime Channels. |
| **Kompatibilitas** | **NFR-05** | Aplikasi React Native mendukung minimal **iOS 14.0+** dan **Android 9.0 (API 28)+** dengan tata letak responsif untuk smartphone (Pelanggan/Terapis) dan tablet (Resepsionis). |

## 4. Desain Skema Database (Supabase / PostgreSQL)

Berikut adalah struktur tabel inti yang dirancang untuk mendukung kebutuhan di atas dan dapat langsung diintegrasikan ke dalam proyek Supabase yang sudah ada:

```sql
-- 1. Ekstensi untuk validasi rentang waktu anti-bentrok
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Profil Pengguna & Preferensi Kebugaran (CRM)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone_number TEXT UNIQUE,
    gender TEXT CHECK (gender IN ('MALE', 'FEMALE')),
    role TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'THERAPIST', 'RECEPTIONIST', 'ADMIN')),
    loyalty_points INTEGER DEFAULT 0,
    -- Data CRM Spesifik Spa
    preferred_pressure TEXT DEFAULT 'MEDIUM' CHECK (preferred_pressure IN ('SOFT', 'MEDIUM', 'HARD')),
    preferred_therapist_gender TEXT DEFAULT 'ANY' CHECK (preferred_therapist_gender IN ('MALE', 'FEMALE', 'ANY')),
    allergies TEXT,
    medical_conditions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Master Ruangan & Kursi Refleksi
CREATE TABLE public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL,
    name TEXT NOT NULL, -- Contoh: "Reflexology Chair 01", "VIP Couple Room A"
    room_type TEXT NOT NULL CHECK (room_type IN ('REFLEXOLOGY_CHAIR', 'SINGLE_ROOM', 'COUPLE_ROOM', 'VIP_ROOM')),
    status TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'NEEDS_CLEANING', 'MAINTENANCE')),
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. Master Layanan & Durasi Buffer
CREATE TABLE public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL, -- Contoh: "Traditional Balinese Massage 90m"
    category TEXT NOT NULL CHECK (category IN ('REFLEXOLOGY', 'BODY_MASSAGE', 'COUPLE_SPA', 'PACKAGE')),
    duration_minutes INTEGER NOT NULL,
    prep_buffer_minutes INTEGER NOT NULL DEFAULT 5,
    cleaning_buffer_minutes INTEGER NOT NULL DEFAULT 15,
    required_room_type TEXT NOT NULL,
    required_therapist_count INTEGER NOT NULL DEFAULT 1,
    price NUMERIC(12, 2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- 5. Kompetensi Terapis & Shift Kerja
CREATE TABLE public.therapist_skills (
    therapist_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
    PRIMARY KEY (therapist_id, service_id)
);

CREATE TABLE public.therapist_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    therapist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL,
    shift_date DATE NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    break_start TIMESTAMPTZ,
    break_end TIMESTAMPTZ
);

-- 6. Tabel Utama Reservasi (Bookings)
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code TEXT UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.profiles(id),
    branch_id UUID NOT NULL,
    service_id UUID NOT NULL REFERENCES public.services(id),
    room_id UUID NOT NULL REFERENCES public.rooms(id),
    
    -- Waktu Layanan (Untuk Terapis)
    service_start TIMESTAMPTZ NOT NULL,
    service_end TIMESTAMPTZ NOT NULL,
    
    -- Waktu Blok Ruangan (Termasuk Prep & Cleaning Buffer)
    room_block_start TIMESTAMPTZ NOT NULL,
    room_block_end TIMESTAMPTZ NOT NULL,
    
    status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT' 
        CHECK (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'NO_SHOW')),
    lock_expires_at TIMESTAMPTZ, -- Batas waktu 10 menit untuk PENDING_PAYMENT
    total_price NUMERIC(12, 2) NOT NULL,
    customer_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Alokasi Terapis per Booking (Mendukung Single maupun Couple Treatment)
CREATE TABLE public.booking_therapists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    therapist_id UUID NOT NULL REFERENCES public.profiles(id),
    service_start TIMESTAMPTZ NOT NULL,
    service_end TIMESTAMPTZ NOT NULL,
    commission_amount NUMERIC(12, 2) DEFAULT 0,
    tip_amount NUMERIC(12, 2) DEFAULT 0
);

-- 8. Catatan Pasca-Sesi Terapis (Internal CRM Notes)
CREATE TABLE public.treatment_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    therapist_id UUID NOT NULL REFERENCES public.profiles(id),
    customer_id UUID NOT NULL REFERENCES public.profiles(id),
    focus_areas TEXT, -- Contoh: "Otot bahu kanan kaku, tekanan dikurangi di pinggang"
    oil_used TEXT,
    therapist_recommendation TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Paket Sesi & Saldo Kredit Pelanggan
CREATE TABLE public.customer_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES public.profiles(id),
    package_name TEXT NOT NULL,
    service_id UUID NOT NULL REFERENCES public.services(id),
    total_credits INTEGER NOT NULL,
    remaining_credits INTEGER NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 5. Logika Backend (Supabase RPC & RLS)

### A. Kebijakan Keamanan (Row-Level Security)
1. **Tabel `bookings`:**
   * `SELECT`: Pelanggan hanya melihat `customer_id = auth.uid()`. Terapis melihat booking di mana `id` ada di `booking_therapists` dengan `therapist_id = auth.uid()`. Resepsionis/Admin dapat melihat semua booking di `branch_id` mereka.
2. **Tabel `treatment_notes`:**
   * `SELECT / INSERT`: Hanya diizinkan untuk `role IN ('THERAPIST', 'RECEPTIONIST', 'ADMIN')`. Diblokir sepenuhnya untuk `role = 'CUSTOMER'`.

### B. Alur Eksekusi RPC `create_booking_with_lock`
Untuk mencegah *race condition* pada aplikasi React Native, pembuatan reservasi tidak dilakukan dengan `supabase.from('bookings').insert(...)` biasa dari sisi klien, melainkan memanggil fungsi PostgreSQL `supabase.rpc('create_booking_with_lock', params)`:

1. **Bersihkan Lock Kedaluwarsa:** Ubah status booking yang `status = 'PENDING_PAYMENT'` dan `lock_expires_at < NOW()` menjadi `'EXPIRED'`.
2. **Kunci Sumber Daya (`FOR UPDATE`):** Lakukan penguncian baris pada `therapist_shifts` untuk terapis terpilih dan `rooms` untuk tipe ruangan terkait pada tanggal tersebut.
3. **Validasi Ulang Overlap:**
   * Pastikan tidak ada baris di `booking_therapists` (yang status booking induknya bukan `CANCELLED`/`EXPIRED`/`NO_SHOW`) yang beririsan dengan `[service_start, service_end]`.
   * Pilih 1 `room_id` aktif yang sesuai `required_room_type` dan tidak memiliki irisan pada `bookings.[room_block_start, room_block_end]`.
4. **Insert & Commit:** Jika valid, simpan data ke `bookings` dan `booking_therapists` dengan `lock_expires_at = NOW() + INTERVAL '10 minutes'`, lalu kembalikan `booking_id` ke aplikasi React Native untuk dilanjutkan ke halaman pembayaran.

---

## 6. Struktur Proyek React Native (Direkomendasikan)

Agar aplikasi mudah dikelola antara mode Pelanggan dan mode Staf (atau dipisah menjadi dua *build* dari satu *codebase* monorepo), gunakan struktur berikut:

```text
src/
├── api/
│   ├── supabase.ts              # Inisialisasi Supabase Client & AsyncStorage/MMKV
│   ├── bookingService.ts        # Wrapper pemanggilan RPC get_available_slots & create_booking
│   └── realtimeService.ts       # Listener perubahan status ruangan & jadwal
├── features/
│   ├── auth/                    # Login OTP, pemilihan role, onboarding Wellness Profile
│   ├── booking/                 # Pemilihan layanan, kalender slot, pemilihan terapis, checkout
│   ├── crm/                     # Riwayat treatment, paket sesi, poin loyalitas, voucher
│   ├── therapist/               # Agenda harian terapis, briefing alergi/tekanan, input treatment notes
│   └── reception/               # Live floor map ruangan, QR check-in, extend session
├── store/
│   └── useBookingStore.ts       # State sementara alur booking (Zustand)
└── types/
    └── database.types.ts        # Generated types otomatis dari `supabase gen types typescript`
```