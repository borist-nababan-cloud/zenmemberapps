import React from 'react';
import { ArrowLeft, Globe, Scale, ShieldCheck, Trash2, Mail, MessageCircle } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

export type LegalPageType = 'privacy' | 'terms' | 'deletion';

interface LegalPagesProps {
  page: LegalPageType;
  onBack: () => void;
  onSwitchPage: (page: LegalPageType) => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({ page, onBack, onSwitchPage }) => {
  const { language, setLanguage } = useLanguage();
  const isEn = language === 'en';

  return (
    <div className="min-h-screen bg-zen-linen text-zen-charcoal pb-16">
      <header className="sticky top-0 z-20 bg-zen-linen/95 backdrop-blur border-b border-zen-sand/50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-zen-moss hover:text-zen-charcoal transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEn ? 'Back to App' : 'Kembali ke Aplikasi'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'id' : 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-zen-sand/60 text-zen-charcoal shadow-sm"
          >
            <Globe className="w-3.5 h-3.5 text-zen-matcha" />
            <span className={language === 'en' ? 'font-bold text-zen-moss' : 'opacity-60'}>EN</span>
            <span className="opacity-40">|</span>
            <span className={language === 'id' ? 'font-bold text-zen-moss' : 'opacity-60'}>ID</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSwitchPage('privacy')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              page === 'privacy'
                ? 'bg-zen-matcha text-white'
                : 'bg-white border border-zen-sand/60 text-zen-charcoal'
            }`}
          >
            {isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPage('terms')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              page === 'terms'
                ? 'bg-zen-matcha text-white'
                : 'bg-white border border-zen-sand/60 text-zen-charcoal'
            }`}
          >
            {isEn ? 'Terms of Service' : 'Syarat & Ketentuan'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPage('deletion')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              page === 'deletion'
                ? 'bg-zen-matcha text-white'
                : 'bg-white border border-zen-sand/60 text-zen-charcoal'
            }`}
          >
            {isEn ? 'Account Deletion' : 'Penghapusan Akun'}
          </button>
        </div>

        {page === 'privacy' ? (
          <article className="bg-white rounded-3xl p-6 border border-zen-sand/50 shadow-sm space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">
                  {isEn ? 'Privacy Policy — Zen Members' : 'Kebijakan Privasi — Zen Members'}
                </h1>
                <p className="text-xs text-zen-charcoal/60 mt-1">
                  {isEn
                    ? 'Effective Date: December 1, 2026 • Package ID: id.zenfamilyspa.members'
                    : 'Tanggal Berlaku: 1 Desember 2026 • ID Paket: id.zenfamilyspa.members'}
                </p>
              </div>
            </div>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '1. Information We Collect' : '1. Informasi yang Kami Kumpulkan'}
              </h2>
              <p>
                {isEn
                  ? 'Zen Family Spa & Reflexology ("Zen") collects only the personal data necessary to provide membership services in the Zen Members App:'
                  : 'Zen Family Spa & Reflexology ("Zen") hanya mengumpulkan data pribadi yang diperlukan untuk menyediakan layanan keanggotaan pada aplikasi Zen Members:'}
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Google Account Identity: full name, email address, and profile photo obtained via Google OAuth.'
                    : 'Identitas Akun Google: nama lengkap, alamat email, dan foto profil yang diperoleh melalui Google OAuth.'}
                </li>
                <li>
                  {isEn
                    ? 'Member Profile: verified WhatsApp number (via OTP), date of birth, gender, city, and preferred Zen outlet.'
                    : 'Profil Member: nomor WhatsApp terverifikasi (melalui OTP), tanggal lahir, jenis kelamin, kota, dan cabang Zen favorit.'}
                </li>
                <li>
                  {isEn
                    ? 'Wellness Preferences: massage pressure preference, therapist gender preference, allergies, and medical notes that you voluntarily enter.'
                    : 'Preferensi Wellness: pilihan tekanan pijatan, preferensi gender terapis, alergi, dan catatan kondisi medis yang Anda isi secara sukarela.'}
                </li>
                <li>
                  {isEn
                    ? 'Service Activity & Device Telemetry: visit ratings, published reviews, CRM chat messages, app platform, installation timestamp, and Firebase Cloud Messaging (FCM) push token when notifications are permitted.'
                    : 'Aktivitas Layanan & Telemetri Perangkat: rating kunjungan, ulasan publik, pesan chat CRM, platform aplikasi, waktu instalasi, serta token notifikasi Firebase Cloud Messaging (FCM) apabila izin notifikasi diberikan.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '2. How We Use Your Data' : '2. Bagaimana Kami Menggunakan Data Anda'}
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Issuing your Digital Member Card QR (ZM-*) for front-desk verification across Zen outlets.'
                    : 'Menerbitkan QR Kartu Member Digital (ZM-*) untuk verifikasi cepat di meja resepsionis cabang Zen.'}
                </li>
                <li>
                  {isEn
                    ? 'Personalizing spa treatments safely based on your allergies, medical notes, and massage preferences.'
                    : 'Menyesuaikan layanan perawatan spa secara aman berdasarkan catatan alergi, kondisi medis, dan preferensi pijatan Anda.'}
                </li>
                <li>
                  {isEn
                    ? 'Sending WhatsApp OTP verification codes, membership alerts, and promotional announcements when enabled.'
                    : 'Mengirimkan kode verifikasi OTP WhatsApp, pembaruan keanggotaan, dan pengumuman promo apabila diaktifkan.'}
                </li>
                <li>
                  {isEn
                    ? 'We never sell, rent, or trade your personal information to third parties for advertising.'
                    : 'Kami tidak pernah menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pihak ketiga untuk periklanan.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '3. Data Security & Retention' : '3. Keamanan & Penyimpanan Data'}
              </h2>
              <p>
                {isEn
                  ? 'All data is transmitted over HTTPS/TLS and stored in Supabase PostgreSQL protected by strict Row Level Security (RLS), ensuring each member can access only their own profile and records. Data is retained while your membership remains active or until you request deletion.'
                  : 'Seluruh data dikirim melalui HTTPS/TLS dan disimpan di Supabase PostgreSQL dengan perlindungan Row Level Security (RLS) yang ketat sehingga setiap member hanya dapat mengakses profil dan riwayat miliknya sendiri. Data disimpan selama akun keanggotaan aktif atau hingga Anda mengajukan penghapusan.'}
              </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '4. Contact & Privacy Inquiries' : '4. Kontak & Pertanyaan Privasi'}
              </h2>
              <p>
                {isEn
                  ? 'Zen Family Spa & Reflexology (Head Office): Jl. Surya Sumantri No. 182, Bandung, Indonesia • Email: info@zenfamilyspa.com • WhatsApp: +62 812-2000-168.'
                  : 'Zen Family Spa & Reflexology (Kantor Pusat): Jl. Surya Sumantri No. 182, Bandung, Indonesia • Email: info@zenfamilyspa.com • WhatsApp: +62 812-2000-168.'}
              </p>
            </section>
          </article>
        ) : page === 'terms' ? (
          <article className="bg-white rounded-3xl p-6 border border-zen-sand/50 shadow-sm space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-zen-matcha/15 text-zen-moss flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">
                  {isEn ? 'Terms of Service — Zen Members' : 'Syarat & Ketentuan Layanan — Zen Members'}
                </h1>
                <p className="text-xs text-zen-charcoal/60 mt-1">
                  {isEn
                    ? 'Effective Date: December 11, 2026 • Package ID: id.zenfamilyspa.members'
                    : 'Tanggal Berlaku: 11 Desember 2026 • ID Paket: id.zenfamilyspa.members'}
                </p>
              </div>
            </div>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '1. Acceptance of Terms & Eligibility' : '1. Penerimaan Ketentuan & Kelayakan Pengguna'}
              </h2>
              <p>
                {isEn
                  ? 'By accessing or using the Zen Members application (operated by Zen Family Spa & Reflexology), you agree to be bound by these Terms of Service and our Privacy Policy. Membership services are intended for customers aged 18 years or older, or minors accompanied by a parent or legal guardian.'
                  : 'Dengan mengakses atau menggunakan aplikasi Zen Members (dikelola oleh Zen Family Spa & Reflexology), Anda menyetujui Syarat & Ketentuan Layanan ini serta Kebijakan Privasi kami. Layanan keanggotaan ditujukan bagi pelanggan berusia 18 tahun ke atas, atau di bawah pengawasan orang tua maupun wali sah.'}
              </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '2. Membership Account & WhatsApp Verification' : '2. Akun Keanggotaan & Verifikasi WhatsApp'}
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Member accounts are authenticated via Google Sign-In and assigned a personal Member ID (ZM-*) for front-desk verification.'
                    : 'Akun keanggotaan diautentikasi melalui Google Sign-In dan diberikan ID Member pribadi (ZM-*) untuk verifikasi di meja resepsionis.'}
                </li>
                <li>
                  {isEn
                    ? 'To submit reservation requests, you must verify an active WhatsApp number via 6-digit OTP. Once verified, the WhatsApp number is locked for account security and can only be changed through an admin-reviewed change request.'
                    : 'Untuk mengajukan permintaan reservasi, Anda wajib memverifikasi nomor WhatsApp aktif melalui kode OTP 6 digit. Setelah terverifikasi, nomor WhatsApp dikunci demi keamanan akun dan hanya dapat diubah melalui pengajuan perubahan yang ditinjau admin.'}
                </li>
                <li>
                  {isEn
                    ? 'You are responsible for maintaining the confidentiality of your device and Google account credentials.'
                    : 'Anda bertanggung jawab menjaga kerahasiaan perangkat dan kredensial akun Google yang terhubung dengan keanggotaan Anda.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '3. Booking Requests, Branch Availability & Pricing' : '3. Permintaan Booking, Ketersediaan Cabang & Tarif'}
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Reservation requests submitted through the app enter pre-confirmation status and require live chat review and approval from branch reception before becoming an official confirmed booking (BK.*).'
                    : 'Permintaan reservasi yang diajukan melalui aplikasi berstatus pra-konfirmasi dan memerlukan peninjauan serta persetujuan resepsionis cabang via chat sebelum menjadi booking resmi terkonfirmasi (BK.*).'}
                </li>
                <li>
                  {isEn
                    ? 'Treatment room and therapist availability depend on real-time capacity at the selected Zen outlet.'
                    : 'Ketersediaan ruang perawatan dan terapis bergantung pada kapasitas operasional cabang Zen yang dipilih.'}
                </li>
                <li>
                  {isEn
                    ? 'Treatment prices vary by city and outlet and are confirmed directly by branch reception or at the outlet prior to treatment.'
                    : 'Tarif perawatan bervariasi di setiap kota dan cabang serta dikonfirmasi langsung oleh resepsionis atau di lokasi cabang sebelum perawatan berlangsung.'}
                </li>
                <li>
                  {isEn
                    ? 'Members may cancel pending requests in the app or notify branch reception promptly if arriving late or rescheduling.'
                    : 'Member dapat membatalkan permintaan yang masih menunggu di dalam aplikasi atau segera menghubungi resepsionis cabang apabila terlambat maupun menjadwalkan ulang.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '4. Wellness Preferences & Non-Medical Health Notice' : '4. Preferensi Wellness & Pemberitahuan Non-Medis'}
              </h2>
              <p>
                {isEn
                  ? 'Any massage pressure preferences, allergies, or health notes you provide are strictly voluntary and used solely to help our therapists deliver a comfortable, safe relaxation session. Zen Family Spa & Reflexology provides non-medical wellness and reflexology services and does not replace professional medical advice, diagnosis, or clinical treatment.'
                  : 'Preferensi tekanan pijatan, informasi alergi, maupun catatan kesehatan yang Anda isi bersifat sukarela dan digunakan semata-mata agar terapis kami dapat memberikan sesi relaksasi yang aman serta nyaman. Zen Family Spa & Reflexology menyediakan layanan kebugaran dan refleksi non-medis serta tidak menggantikan saran medis, diagnosis, atau perawatan klinis profesional.'}
              </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '5. Digital Receipts, Visit Ratings & Acceptable Use' : '5. Struk Digital, Penilaian Kunjungan & Penggunaan Wajar'}
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Digital receipts and booking confirmations may be delivered via WhatsApp or Email according to your account preferences.'
                    : 'Struk transaksi digital dan konfirmasi booking dapat dikirimkan melalui WhatsApp atau Email sesuai preferensi akun Anda.'}
                </li>
                <li>
                  {isEn
                    ? 'Visit ratings are final once submitted; public reviews are subject to moderation to maintain respectful community standards.'
                    : 'Penilaian kunjungan bersifat final setelah dikirim; ulasan publik melalui proses moderasi untuk menjaga etika dan kenyamanan bersama.'}
                </li>
                <li>
                  {isEn
                    ? 'You agree not to submit false reservations, spam, abusive messages toward branch reception or therapists, automated scraping, or attempts to bypass application security.'
                    : 'Anda setuju untuk tidak membuat reservasi palsu, mengirim spam, menggunakan kata-kata tidak pantas kepada resepsionis maupun terapis, melakukan pengambilan data otomatis, atau mencoba menerobos keamanan aplikasi.'}
                </li>
              </ul>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '6. Intellectual Property & Third-Party Services' : '6. Hak Kekayaan Intelektual & Layanan Pihak Ketiga'}
              </h2>
              <p>
                {isEn
                  ? 'All Zen Family Spa & Reflexology trademarks, logos, visual assets, and application content remain the exclusive property of Zen. Authentication, messaging, and push delivery rely on third-party infrastructure (including Google, WhatsApp, and Firebase) governed by their respective terms.'
                  : 'Seluruh merek dagang, logo, aset visual, dan konten aplikasi Zen Family Spa & Reflexology merupakan milik eksklusif Zen. Layanan autentikasi, perpesanan, dan notifikasi push memanfaatkan infrastruktur pihak ketiga (termasuk Google, WhatsApp, dan Firebase) yang tunduk pada ketentuan masing-masing penyedia.'}
              </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '7. Account Suspension, Deletion & Governing Law' : '7. Penangguhan Akun, Penghapusan & Hukum yang Berlaku'}
              </h2>
              <p>
                {isEn
                  ? 'Zen reserves the right to suspend or restrict accounts that violate these Terms or misuse booking channels. You may stop using the app and request permanent account deletion at any time via our Account Deletion page. These Terms are governed by and construed under the laws of the Republic of Indonesia.'
                  : 'Zen berhak menangguhkan atau membatasi akun yang melanggar ketentuan ini maupun menyalahgunakan jalur reservasi. Anda dapat berhenti menggunakan aplikasi dan mengajukan penghapusan akun permanen kapan saja melalui halaman Penghapusan Akun. Ketentuan ini diatur dan ditafsirkan berdasarkan hukum Republik Indonesia.'}
              </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? '8. Contact & Member Support' : '8. Kontak & Dukungan Member'}
              </h2>
              <p>
                {isEn
                  ? 'Zen Family Spa & Reflexology (Head Office): Jl. Surya Sumantri No. 182, Bandung, Indonesia • Email: support@zenfamilyspa.id / info@zenfamilyspa.com • WhatsApp: +62 812-2000-168.'
                  : 'Zen Family Spa & Reflexology (Kantor Pusat): Jl. Surya Sumantri No. 182, Bandung, Indonesia • Email: support@zenfamilyspa.id / info@zenfamilyspa.com • WhatsApp: +62 812-2000-168.'}
              </p>
            </section>
          </article>
        ) : (
          <article className="bg-white rounded-3xl p-6 border border-zen-sand/50 shadow-sm space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-semibold text-zen-charcoal">
                  {isEn
                    ? 'Account & Data Deletion — Zen Members'
                    : 'Penghapusan Akun & Data — Zen Members'}
                </h1>
                <p className="text-xs text-zen-charcoal/60 mt-1">
                  {isEn
                    ? 'Google Play Account Deletion Guide • id.zenfamilyspa.members'
                    : 'Panduan Penghapusan Akun Google Play • id.zenfamilyspa.members'}
                </p>
              </div>
            </div>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? 'How to Request Account Deletion' : 'Cara Mengajukan Penghapusan Akun'}
              </h2>
              <p>
                {isEn
                  ? 'You can request permanent deletion of your Zen Members account (shared with zenfamilyspa.com member portal) at any time using one of the channels below:'
                  : 'Anda dapat mengajukan penghapusan permanen akun Zen Members Anda (termasuk akun portal member zenfamilyspa.com) kapan saja melalui salah satu saluran berikut:'}
              </p>
              <ol className="list-decimal pl-5 space-y-1.5">
                <li>
                  {isEn
                    ? 'Send an email from your registered Google email address to info@zenfamilyspa.com with the subject "Account Deletion Request — Zen Members" and include your Member ID (ZM-*) or verified WhatsApp number.'
                    : 'Kirim email dari alamat email Google Anda yang terdaftar ke info@zenfamilyspa.com dengan subjek "Permintaan Hapus Akun — Zen Members" serta cantumkan ID Member (ZM-*) atau nomor WhatsApp terdaftar.'}
                </li>
                <li>
                  {isEn
                    ? 'Or contact our Central Customer Support on WhatsApp at +62 812-2000-168 using your verified WhatsApp number.'
                    : 'Atau hubungi Layanan Pelanggan Pusat kami melalui WhatsApp di +62 812-2000-168 menggunakan nomor WhatsApp Anda yang terverifikasi.'}
                </li>
              </ol>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-zen-charcoal/85">
              <h2 className="font-serif text-lg font-semibold text-zen-charcoal">
                {isEn ? 'Data Deleted & Processing Time' : 'Data yang Dihapus & Waktu Pemrosesan'}
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {isEn
                    ? 'Identity & Authentication: Google OAuth user record, member profile (name, email, WhatsApp number, birth date, gender), wellness preferences, and FCM push tokens are permanently deleted within 7 business days after identity verification.'
                    : 'Identitas & Autentikasi: akun Google OAuth, profil member (nama, email, nomor WhatsApp, tanggal lahir, jenis kelamin), preferensi wellness, serta token notifikasi FCM akan dihapus permanen dalam waktu maksimal 7 hari kerja setelah verifikasi identitas.'}
                </li>
                <li>
                  {isEn
                    ? 'Legal & Financial Retention: Historical cashier transaction records that are legally required for financial/tax auditing remain anonymized without personal member linkage.'
                    : 'Retensi Hukum & Keuangan: riwayat transaksi kasir yang wajib disimpan untuk audit keuangan/pajak dipertahankan secara anonim tanpa tautan identitas pribadi Anda.'}
                </li>
              </ul>
            </section>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="mailto:info@zenfamilyspa.com?subject=Account%20Deletion%20Request%20-%20Zen%20Members"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-semibold transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{isEn ? 'Email Deletion Request' : 'Kirim Email Penghapusan'}</span>
              </a>
              <a
                href="https://wa.me/628122000168"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-zen-sand text-zen-charcoal text-xs font-semibold hover:border-zen-matcha transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-zen-matcha" />
                <span>{isEn ? 'Contact via WhatsApp' : 'Hubungi via WhatsApp'}</span>
              </a>
            </div>
          </article>
        )}
      </main>
    </div>
  );
};
