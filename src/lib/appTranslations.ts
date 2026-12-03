import type { Language } from './i18n';

export const appCopy: Record<
  Language,
  {
    stagingBadge: string;
    bottomNav: {
      home: string;
      card: string;
      wellness: string;
      activity: string;
      account: string;
    };
    login: {
      welcomeBadge: string;
      title: string;
      subtitle: string;
      googleBtn: string;
      appleBtn: string;
      appleSoonToast: string;
      appleSoonDesc: string;
      guestBtn: string;
      termsNote: string;
      privacyLink: string;
      deletionLink: string;
      signingIn: string;
    };
    authGate: {
      title: string;
      desc: string;
      loginNow: string;
    };
    card: {
      title: string;
      subtitle: string;
      memberSince: string;
      memberCode: string;
      tierLabel: string;
      pointsLabel: string;
      scanInstruction: string;
      preferredBranch: string;
      notSet: string;
      bookingSoonTitle: string;
      bookingSoonDesc: string;
    };
    wellness: {
      title: string;
      subtitle: string;
      personalInfo: string;
      fullName: string;
      phoneWa: string;
      phonePlaceholder: string;
      phoneInUse: string;
      birthDate: string;
      gender: string;
      genderNone: string;
      genderMale: string;
      genderFemale: string;
      city: string;
      preferredOutlet: string;
      selectOutlet: string;
      preferencesTitle: string;
      pressureLevel: string;
      pressureSoft: string;
      pressureMedium: string;
      pressureHard: string;
      therapistGender: string;
      therapistAny: string;
      therapistFemale: string;
      therapistMale: string;
      allergies: string;
      allergiesPlaceholder: string;
      medicalConditions: string;
      medicalPlaceholder: string;
      saveBtn: string;
      saving: string;
      saveSuccess: string;
      saveError: string;
      waVerifiedBadge: string;
      waUnverifiedBadge: string;
      waVerifyBtn: string;
      waSendingOtp: string;
      waOtpSent: string;
      waOtpPlaceholder: string;
  waVerifyNoSaveHint: string;
      waVerifyOtpBtn: string;
      waVerifying: string;
      waVerifySuccess: string;
      waResendIn: string;
      waResendBtn: string;
      waLockedHint: string;
      waFutureNotifTitle: string;
      waFutureNotifDesc: string;
      waRequestChangeBtn: string;
      waPendingBanner: string;
      waChangeModalTitle: string;
      waChangeNewLabel: string;
      waChangeReasonLabel: string;
      waChangeReasonPlaceholder: string;
      waChangeSubmitBtn: string;
      waChangeSuccess: string;
      waChangeCancel: string;
      commPrefsTitle: string;
      commPrefsAutoSaveHint: string;
      sendBillWaLabel: string;
      sendBillWaDesc: string;
      sendBillWaNeedVerify: string;
      sendBillWaVerifyToast: string;
      sendBillEmailLabel: string;
      sendBillEmailDesc: string;
      subscribeNewsletterLabel: string;
      subscribeNewsletterDesc: string;
      commPrefSaved: string;
      commPrefError: string;
    };
    activity: {
      title: string;
      subtitle: string;
      ratingsTab: string;
      reviewsTab: string;
      emptyRatings: string;
      emptyReviews: string;
      published: string;
      pendingMod: string;
      writeReviewCta: string;
    };
    account: {
      title: string;
      subtitle: string;
      languageLabel: string;
      languageDesc: string;
      pushLabel: string;
      pushActiveDesc: string;
      pushWebDesc: string;
      pushPendingDesc: string;
      privacyLabel: string;
      deletionLabel: string;
      appInfoProd: string;
      appInfoStaging: string;
      logoutBtn: string;
      loginBtn: string;
      guestStatus: string;
    };
  }
> = {
  en: {
    stagingBadge: 'STAGING MODE',
    bottomNav: {
      home: 'Home',
      card: 'Member Card',
      wellness: 'Wellness',
      activity: 'Activity',
      account: 'Account',
    },
    login: {
      welcomeBadge: 'Zen Family Spa & Reflexology',
      title: 'Your Zen Moment Awaits',
      subtitle: 'Sign in to access your Digital Member Card, personalized wellness preferences, and visit history.',
      googleBtn: 'Continue with Google',
      appleBtn: 'Sign in with Apple',
      appleSoonToast: 'Sign in with Apple — Coming Soon',
      appleSoonDesc: 'This feature will be updated soon. Please use Google Sign-In for now.',
      guestBtn: 'Explore as Guest',
      termsNote: 'By signing in, you agree to Zen Family Spa membership terms & privacy policy.',
      privacyLink: 'Privacy Policy',
      deletionLink: 'Account Deletion',
      signingIn: 'Connecting to Google...',
    },
    authGate: {
      title: 'Member Sign-In Required',
      desc: 'Sign in with your Google account to unlock your Digital Member Card, wellness preferences, and history.',
      loginNow: 'Sign In Now',
    },
    card: {
      title: 'Digital Member Card',
      subtitle: 'Show this QR code at reception upon arrival',
      memberSince: 'Member Since',
      memberCode: 'Member ID',
      tierLabel: 'Tier',
      pointsLabel: 'Points',
      scanInstruction: 'Present this QR code to our reception desk for quick member verification.',
      preferredBranch: 'Preferred Branch',
      notSet: 'Not selected yet',
      bookingSoonTitle: 'Online Booking & Digital Gift Certificates',
      bookingSoonDesc: 'Reservation requests (with reception approval) and Digital GC purchases will be available in the next update.',
    },
    wellness: {
      title: 'Wellness & Profile',
      subtitle: 'Personalize your massage pressure, allergies, and preferred branch',
      personalInfo: 'Personal Information',
      fullName: 'Full Name',
      phoneWa: 'WhatsApp Number',
      phonePlaceholder: 'e.g. 081234567890',
      phoneInUse: 'This WhatsApp number is already registered to another member account.',
      birthDate: 'Date of Birth',
      gender: 'Gender',
      genderNone: 'Prefer not to say',
      genderMale: 'Male',
      genderFemale: 'Female',
      city: 'City',
      preferredOutlet: 'Preferred Branch',
      selectOutlet: 'Select a branch...',
      preferencesTitle: 'Treatment Preferences',
      pressureLevel: 'Massage Pressure Level',
      pressureSoft: 'Soft',
      pressureMedium: 'Medium',
      pressureHard: 'Hard',
      therapistGender: 'Preferred Therapist Gender',
      therapistAny: 'Any',
      therapistFemale: 'Female',
      therapistMale: 'Male',
      allergies: 'Allergies / Sensitivities',
      allergiesPlaceholder: 'e.g. Sensitive to lavender oil, lemongrass...',
      medicalConditions: 'Medical Conditions / Notes',
      medicalPlaceholder: 'e.g. Lower back pain, pregnancy, high blood pressure...',
      saveBtn: 'Save Profile & Preferences',
      saving: 'Saving...',
      saveSuccess: 'Your profile and wellness preferences have been saved.',
      saveError: 'Failed to save changes. Please try again.',
      waVerifiedBadge: 'Verified',
      waUnverifiedBadge: 'Not Verified',
      waVerifyBtn: 'Verify via WhatsApp',
      waSendingOtp: 'Sending OTP...',
      waOtpSent: 'A 6-digit OTP has been sent to your WhatsApp.',
      waOtpPlaceholder: 'Enter 6-digit OTP',
    waVerifyNoSaveHint: 'No need to save your profile first. Verifying this OTP saves your WhatsApp number automatically. Changing the number requires a new OTP.',
      waVerifyOtpBtn: 'Confirm OTP',
      waVerifying: 'Verifying...',
      waVerifySuccess: 'WhatsApp verified and locked to your member account.',
      waResendIn: 'Resend in',
      waResendBtn: 'Resend OTP',
      waLockedHint: 'Verified WhatsApp number is locked for your account security.',
      waFutureNotifTitle: 'Future Member ID & Digital Receipts',
      waFutureNotifDesc: 'In future updates, your verified WhatsApp number will serve as your official Member ID and all transaction receipts will be sent directly to this number.',
      waRequestChangeBtn: 'Request Change WA Number',
      waPendingBanner: 'Change request to {phone} is pending admin review.',
      waChangeModalTitle: 'Request WhatsApp Number Change',
      waChangeNewLabel: 'New WhatsApp Number',
      waChangeReasonLabel: 'Reason for Change',
      waChangeReasonPlaceholder: 'e.g. Lost SIM card or switched to a new personal number...',
      waChangeSubmitBtn: 'Submit Request',
      waChangeSuccess: 'Your WhatsApp change request has been submitted for admin review.',
      waChangeCancel: 'Cancel',
      commPrefsTitle: 'Receipts & Communications',
      commPrefsAutoSaveHint: 'Changes are saved automatically',
      sendBillWaLabel: 'Send Bill via WhatsApp',
      sendBillWaDesc: 'Receive digital receipts on your verified WhatsApp ({phone})',
      sendBillWaNeedVerify: 'Requires a verified WhatsApp number above before receiving receipts',
      sendBillWaVerifyToast: 'Please verify your WhatsApp number above to enable WhatsApp receipts.',
      sendBillEmailLabel: 'Send Bill via Email',
      sendBillEmailDesc: 'Receive digital receipts at {email}',
      subscribeNewsletterLabel: 'Subscribe Newsletter',
      subscribeNewsletterDesc: 'Receive exclusive wellness tips, seasonal promos, and branch updates',
      commPrefSaved: 'Preference updated.',
      commPrefError: 'Failed to update preference. Please try again.',
    },
    activity: {
      title: 'My Activity',
      subtitle: 'Your visit ratings and published spa reviews',
      ratingsTab: 'Visit Ratings',
      reviewsTab: 'Public Reviews',
      emptyRatings: 'You have not submitted any visit ratings yet.',
      emptyReviews: 'You have not written any public reviews yet.',
      published: 'Published',
      pendingMod: 'Pending Review',
      writeReviewCta: 'Write a Review',
    },
    account: {
      title: 'Account & Settings',
      subtitle: 'Manage your session and language preference',
      languageLabel: 'App Language',
      languageDesc: 'Switch between English (Default) and Bahasa Indonesia',
      pushLabel: 'Push Notifications',
      pushActiveDesc: 'Active on this device for promo & member alerts',
      pushWebDesc: 'Available on the Zen Members Android app',
      pushPendingDesc: 'Enable notification permission on your device settings',
      privacyLabel: 'Privacy Policy',
      deletionLabel: 'Account & Data Deletion',
      appInfoProd: 'Zen Members App • v1.0.0',
      appInfoStaging: 'Zen Members App • Staging Preview',
      logoutBtn: 'Sign Out',
      loginBtn: 'Sign In as Member',
      guestStatus: 'Browsing as Guest',
    },
  },
  id: {
    stagingBadge: 'MODE STAGING',
    bottomNav: {
      home: 'Beranda',
      card: 'Kartu Member',
      wellness: 'Wellness',
      activity: 'Aktivitas',
      account: 'Akun',
    },
    login: {
      welcomeBadge: 'Zen Family Spa & Reflexology',
      title: 'Ketenangan Anda Menanti',
      subtitle: 'Masuk untuk mengakses Kartu Member Digital, preferensi pijat pribadi, dan riwayat kunjungan Anda.',
      googleBtn: 'Lanjutkan dengan Google',
      appleBtn: 'Masuk dengan Apple',
      appleSoonToast: 'Masuk dengan Apple — Segera Hadir',
      appleSoonDesc: 'Fitur ini akan segera diperbarui. Silakan gunakan masuk dengan Google untuk saat ini.',
      guestBtn: 'Jelajahi sebagai Tamu',
      termsNote: 'Dengan masuk, Anda menyetujui ketentuan keanggotaan & kebijakan privasi Zen Family Spa.',
      privacyLink: 'Kebijakan Privasi',
      deletionLink: 'Penghapusan Akun',
      signingIn: 'Menghubungkan ke Google...',
    },
    authGate: {
      title: 'Perlu Masuk sebagai Member',
      desc: 'Masuk dengan akun Google Anda untuk membuka Kartu Member Digital, preferensi wellness, dan riwayat kunjungan.',
      loginNow: 'Masuk Sekarang',
    },
    card: {
      title: 'Kartu Member Digital',
      subtitle: 'Tunjukkan kode QR ini kepada resepsionis saat tiba',
      memberSince: 'Member Sejak',
      memberCode: 'ID Member',
      tierLabel: 'Tingkat',
      pointsLabel: 'Poin',
      scanInstruction: 'Tunjukkan kode QR ini di meja resepsionis untuk verifikasi keanggotaan dengan cepat.',
      preferredBranch: 'Cabang Favorit',
      notSet: 'Belum dipilih',
      bookingSoonTitle: 'Booking Online & Gift Certificate Digital',
      bookingSoonDesc: 'Pengajuan reservasi (dengan persetujuan resepsionis) dan pembelian GC Digital akan tersedia pada pembaruan berikutnya.',
    },
    wellness: {
      title: 'Wellness & Profil',
      subtitle: 'Atur preferensi tekanan pijat, alergi, dan cabang favorit Anda',
      personalInfo: 'Informasi Pribadi',
      fullName: 'Nama Lengkap',
      phoneWa: 'Nomor WhatsApp',
      phonePlaceholder: 'cth. 081234567890',
      phoneInUse: 'Nomor WhatsApp ini sudah terdaftar pada akun member lain.',
      birthDate: 'Tanggal Lahir',
      gender: 'Jenis Kelamin',
      genderNone: 'Tidak ingin menyebutkan',
      genderMale: 'Pria',
      genderFemale: 'Wanita',
      city: 'Kota',
      preferredOutlet: 'Cabang Favorit',
      selectOutlet: 'Pilih cabang...',
      preferencesTitle: 'Preferensi Perawatan',
      pressureLevel: 'Tingkat Tekanan Pijatan',
      pressureSoft: 'Lembut',
      pressureMedium: 'Sedang',
      pressureHard: 'Kuat',
      therapistGender: 'Preferensi Gender Terapis',
      therapistAny: 'Bebas',
      therapistFemale: 'Wanita',
      therapistMale: 'Pria',
      allergies: 'Alergi / Sensitivitas',
      allergiesPlaceholder: 'cth. Sensitif terhadap minyak lavender, serai...',
      medicalConditions: 'Kondisi Medis / Catatan Khusus',
      medicalPlaceholder: 'cth. Nyeri punggung bawah, hamil, hipertensi...',
      saveBtn: 'Simpan Profil & Preferensi',
      saving: 'Menyimpan...',
      saveSuccess: 'Profil dan preferensi wellness Anda berhasil disimpan.',
      saveError: 'Gagal menyimpan perubahan. Silakan coba lagi.',
      waVerifiedBadge: 'Terverifikasi',
      waUnverifiedBadge: 'Belum Verifikasi',
      waVerifyBtn: 'Verifikasi via WhatsApp',
      waSendingOtp: 'Mengirim OTP...',
      waOtpSent: 'Kode OTP 6 digit telah dikirim ke WhatsApp Anda.',
      waOtpPlaceholder: 'Masukkan 6 digit OTP',
    waVerifyNoSaveHint: 'Tidak perlu menyimpan profil terlebih dahulu. Verifikasi OTP otomatis menyimpan nomor WhatsApp Anda. Mengganti nomor memerlukan OTP baru.',
      waVerifyOtpBtn: 'Konfirmasi OTP',
      waVerifying: 'Memverifikasi...',
      waVerifySuccess: 'Nomor WhatsApp terverifikasi dan dikunci ke akun member Anda.',
      waResendIn: 'Kirim ulang dalam',
      waResendBtn: 'Kirim Ulang OTP',
      waLockedHint: 'Nomor WhatsApp terverifikasi dikunci demi keamanan akun Anda.',
      waFutureNotifTitle: 'ID Member & Struk Digital Masa Mendatang',
      waFutureNotifDesc: 'Pada pembaruan mendatang, nomor WhatsApp terverifikasi ini akan menjadi ID Member resmi Anda dan seluruh struk transaksi akan dikirim ke nomor ini.',
      waRequestChangeBtn: 'Ajukan Ubah Nomor WA',
      waPendingBanner: 'Permintaan ubah nomor ke {phone} sedang menunggu peninjauan admin.',
      waChangeModalTitle: 'Ajukan Perubahan Nomor WhatsApp',
      waChangeNewLabel: 'Nomor WhatsApp Baru',
      waChangeReasonLabel: 'Alasan Perubahan',
      waChangeReasonPlaceholder: 'cth. Nomor lama hilang atau ganti nomor pribadi baru...',
      waChangeSubmitBtn: 'Kirim Pengajuan',
      waChangeSuccess: 'Pengajuan perubahan nomor WhatsApp berhasil dikirim untuk ditinjau admin.',
      waChangeCancel: 'Batal',
      commPrefsTitle: 'Struk Digital & Komunikasi',
      commPrefsAutoSaveHint: 'Perubahan disimpan otomatis',
      sendBillWaLabel: 'Kirim Struk via WhatsApp',
      sendBillWaDesc: 'Terima struk transaksi ke WhatsApp terverifikasi ({phone})',
      sendBillWaNeedVerify: 'Memerlukan verifikasi nomor WhatsApp di atas terlebih dahulu',
      sendBillWaVerifyToast: 'Silakan verifikasi nomor WhatsApp Anda di atas untuk mengaktifkan pengiriman struk WA.',
      sendBillEmailLabel: 'Kirim Struk via Email',
      sendBillEmailDesc: 'Terima struk transaksi ke email {email}',
      subscribeNewsletterLabel: 'Langganan Newsletter',
      subscribeNewsletterDesc: 'Dapatkan tips wellness, promo musiman, dan kabar cabang terbaru',
      commPrefSaved: 'Preferensi berhasil diperbarui.',
      commPrefError: 'Gagal memperbarui preferensi. Silakan coba lagi.',
    },
    activity: {
      title: 'Aktivitas Saya',
      subtitle: 'Riwayat penilaian kunjungan dan ulasan spa Anda',
      ratingsTab: 'Rating Kunjungan',
      reviewsTab: 'Ulasan Publik',
      emptyRatings: 'Anda belum pernah mengirimkan rating kunjungan.',
      emptyReviews: 'Anda belum menulis ulasan publik.',
      published: 'Tayang',
      pendingMod: 'Menunggu Moderasi',
      writeReviewCta: 'Tulis Ulasan',
    },
    account: {
      title: 'Akun & Pengaturan',
      subtitle: 'Kelola sesi akun dan pilihan bahasa aplikasi',
      languageLabel: 'Bahasa Aplikasi',
      languageDesc: 'Ubah antara English (Bawaan) dan Bahasa Indonesia',
      pushLabel: 'Notifikasi Push',
      pushActiveDesc: 'Aktif di perangkat ini untuk info promo & keanggotaan',
      pushWebDesc: 'Tersedia pada aplikasi Android Zen Members',
      pushPendingDesc: 'Aktifkan izin notifikasi di pengaturan perangkat Anda',
      privacyLabel: 'Kebijakan Privasi',
      deletionLabel: 'Penghapusan Akun & Data',
      appInfoProd: 'Zen Members App • v1.0.0',
      appInfoStaging: 'Zen Members App • Pratinjau Staging',
      logoutBtn: 'Keluar',
      loginBtn: 'Masuk sebagai Member',
      guestStatus: 'Menjelajah sebagai Tamu',
    },
  },
};
