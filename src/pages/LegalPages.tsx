import React from 'react';
import { ArrowLeft, Globe, ShieldCheck, Trash2, Mail, MessageCircle } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

export type LegalPageType = 'privacy' | 'deletion';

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
        <div className="flex gap-2">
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
