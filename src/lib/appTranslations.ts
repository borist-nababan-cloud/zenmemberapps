import type { Language } from './i18n';

export const appCopy: Record<
  Language,
  {
    stagingBadge: string;
    bottomNav: {
      home: string;
      card: string;
      book: string;
      activity: string;
      account: string;
    };
    homeMember: {
      greetingPrefix: string;
      subtitle: string;
      preferredBranchLabel: string;
      waVerifiedPill: string;
      waVerifyPrompt: string;
      bookNowBtn: string;
      viewCardBtn: string;
    };
    booking: {
      title: string;
      subtitle: string;
      newTab: string;
      myBookingsTab: string;
      branchesTab: string;
      waGateTitle: string;
      waGateDesc: string;
      waGateBtn: string;
      preConfirmNotice: string;
      branchLabel: string;
      selectBranchPlaceholder: string;
      dateLabel: string;
      timeLabel: string;
      guestsTitle: string;
      addGuestBtn: string;
      guestPrefix: string;
      guestNameLabel: string;
      guestNamePlaceholder: string;
      guestGenderLabel: string;
      genderNone: string;
      genderMale: string;
      genderFemale: string;
      serviceTypeLabel: string;
      serviceRF: string;
      serviceBM: string;
      therapistGenderPrefLabel: string;
      prefAny: string;
      prefFemale: string;
      prefMale: string;
      guestNotesLabel: string;
      guestNotesPlaceholder: string;
      overallNotesLabel: string;
      overallNotesPlaceholder: string;
      wellnessAttachedNote: string;
      submitRequestBtn: string;
      submittingBtn: string;
      submitSuccess: string;
      errSelectBranch: string;
      errGuestName: string;
      activeLimitInfo: string;
      requestsSectionTitle: string;
      emptyRequests: string;
      confirmedSectionTitle: string;
      emptyConfirmed: string;
      statusPending: string;
      statusInDiscussion: string;
      statusApproved: string;
      statusRejected: string;
      statusCancelled: string;
      officialConfirmed: string;
      officialCheckedIn: string;
      officialCompleted: string;
      officialCancelled: string;
      officialNoShow: string;
      chatReceptionBtn: string;
      unreadMsgBadge: string;
      cancelRequestBtn: string;
      cancelConfirmTitle: string;
      cancelConfirmDesc: string;
      cancelReasonPlaceholder: string;
      confirmCancelBtn: string;
      keepRequestBtn: string;
      cancelSuccess: string;
      officialCodeLabel: string;
      therapistAssignedYes: string;
      therapistAssignedSoon: string;
      chatTitle: string;
      chatSubtitle: string;
      chatInputPlaceholder: string;
      chatSendBtn: string;
      chatEmpty: string;
      chatClosedNotice: string;
      bookThisBranchBtn: string;
      refreshBtn: string;
      guestCountUnit: string;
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
      termsLink: string;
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
      refreshBtn: string;
      toRateTab: string;
      ratedTab: string;
      emptyToRate: string;
      emptyRated: string;
      rateNowBtn: string;
      viewDetailsBtn: string;
      readOnlyBadge: string;
      submittedBadge: string;
      recentLimitNote: string;
      loadError: string;
      visitDateLabel: string;
      ratingCodeLabel: string;
      deptTR: string;
      deptTB: string;
      therapistCodeLabel: string;
      therapistIdLabel: string;
      roomPrefix: string;
      outletLabel: string;
      therapistLabel: string;
      suiteLabel: string;
      sectionOutletTitle: string;
      sectionOutletSub: string;
      sectionOutletPlaceholder: string;
      sectionTherapistTitle: string;
      sectionTherapistSub: string;
      sectionTherapistPlaceholder: string;
      sectionTherapistMissing: string;
      sectionRoomTitle: string;
      sectionRoomSub: string;
      sectionRoomPlaceholder: string;
      sectionRoomMissing: string;
      quickTagsPositive: string;
      quickTagsImprove: string;
      optionalNotesLabel: string;
      charCountSuffix: string;
      anonTitle: string;
      anonDesc: string;
      memberIdentityBadge: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      submitBtn: string;
      submittingBtn: string;
      fixErrorsHeading: string;
      errOutletRate: string;
      errTrRate: string;
      errRoomRate: string;
      errGuestName: string;
      errGuestEmail: string;
      errAlreadySubmitted: string;
      errVisitNotFound: string;
      errSubmitGeneric: string;
      thankYouTitle: string;
      thankYouDesc: string;
      overallRatingLabel: string;
      publicReviewPrompt: string;
      writePublicReviewBtn: string;
      doneBtn: string;
      detailTitle: string;
      submittedOnLabel: string;
      submittedAnonBadge: string;
      submittedMemberBadge: string;
      noCommentsText: string;
      closeBtn: string;
    };
    account: {
      title: string;
      subtitle: string;
      saveProfileBtn: string;
      saveProfileSuccess: string;
      myPublicReviewsLabel: string;
      myPublicReviewsDesc: string;
      myReviewsModalTitle: string;
      myReviewsModalSubtitle: string;
      loadingReviews: string;
      emptyReviews: string;
      published: string;
      pendingMod: string;
      writeReviewCta: string;
      closeBtn: string;
      languageLabel: string;
      languageDesc: string;
      pushLabel: string;
      pushActiveDesc: string;
      pushWebDesc: string;
      pushPendingDesc: string;
      privacyLabel: string;
      termsLabel: string;
      deletionLabel: string;
      appInfoProd: string;
      appInfoStaging: string;
      profileTab: string;
      wellnessTab: string;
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
      book: 'Book',
      activity: 'Activity',
      account: 'Account',
    },
    homeMember: {
      greetingPrefix: 'Welcome back,',
      subtitle: 'Plan your next calming spa & reflexology session in a few taps.',
      preferredBranchLabel: 'Preferred Branch',
      waVerifiedPill: 'WhatsApp Verified',
      waVerifyPrompt: 'Verify WhatsApp to book',
      bookNowBtn: 'Book Now',
      viewCardBtn: 'Member QR',
    },
    booking: {
      title: 'Spa Booking',
      subtitle: 'Submit a reservation request and confirm directly with branch reception',
      newTab: 'New Booking',
      myBookingsTab: 'My Bookings',
      branchesTab: 'Branches',
      waGateTitle: 'WhatsApp Verification Required',
      waGateDesc: 'For smooth booking confirmation and digital bills, please verify your WhatsApp number via OTP in your Account profile first.',
      waGateBtn: 'Verify WhatsApp Now',
      preConfirmNotice: 'Your request will be reviewed and confirmed via live chat with our branch receptionist before becoming an official booking.',
      branchLabel: 'Select Branch',
      selectBranchPlaceholder: 'Choose a Zen branch...',
      dateLabel: 'Preferred Date',
      timeLabel: 'Estimated Arrival Time',
      guestsTitle: 'Guests & Treatments',
      addGuestBtn: 'Add Guest',
      guestPrefix: 'Guest',
      guestNameLabel: 'Guest Name',
      guestNamePlaceholder: 'Full name',
      guestGenderLabel: 'Guest Gender',
      genderNone: 'Not specified',
      genderMale: 'Male (L)',
      genderFemale: 'Female (P)',
      serviceTypeLabel: 'Treatment Type',
      serviceRF: 'Foot Reflexology (RF)',
      serviceBM: 'Body Massage (BM)',
      therapistGenderPrefLabel: 'Therapist Preference',
      prefAny: 'Any',
      prefFemale: 'Female',
      prefMale: 'Male',
      guestNotesLabel: 'Guest Note (Optional)',
      guestNotesPlaceholder: 'e.g. Focus on shoulders, quiet room...',
      overallNotesLabel: 'Additional Notes (Optional)',
      overallNotesPlaceholder: 'Special arrival request or group preference...',
      wellnessAttachedNote: 'Your saved Wellness preferences will be shared automatically with branch reception.',
      submitRequestBtn: 'Send Booking Request',
      submittingBtn: 'Sending Request...',
      submitSuccess: 'Booking request sent! You can chat with branch reception below.',
      errSelectBranch: 'Please select a Zen branch first.',
      errGuestName: 'Please fill in the name for every guest.',
      activeLimitInfo: 'Maximum 3 active pre-confirmation requests at once.',
      requestsSectionTitle: 'Pre-Confirmation Requests',
      emptyRequests: 'You have no booking requests yet.',
      confirmedSectionTitle: 'Confirmed Official Bookings',
      emptyConfirmed: 'No official bookings yet. Approved requests will appear here with an official booking code.',
      statusPending: 'Waiting Reception',
      statusInDiscussion: 'In Discussion',
      statusApproved: 'Approved & Posted',
      statusRejected: 'Declined',
      statusCancelled: 'Cancelled',
      officialConfirmed: 'Confirmed',
      officialCheckedIn: 'Checked In',
      officialCompleted: 'Completed',
      officialCancelled: 'Cancelled',
      officialNoShow: 'No Show',
      chatReceptionBtn: 'Chat with Reception',
      unreadMsgBadge: 'New message',
      cancelRequestBtn: 'Cancel Request',
      cancelConfirmTitle: 'Cancel Booking Request?',
      cancelConfirmDesc: 'This pre-confirmation request will be closed and branch reception will be notified.',
      cancelReasonPlaceholder: 'Optional reason for cancelling...',
      confirmCancelBtn: 'Yes, Cancel Request',
      keepRequestBtn: 'Keep Request',
      cancelSuccess: 'Booking request cancelled.',
      officialCodeLabel: 'Booking No.',
      therapistAssignedYes: 'Therapist assigned by reception',
      therapistAssignedSoon: 'Therapist assignment in progress',
      chatTitle: 'Reception Confirmation Chat',
      chatSubtitle: 'Discuss slot availability and treatment details directly with the branch',
      chatInputPlaceholder: 'Type a message to reception...',
      chatSendBtn: 'Send',
      chatEmpty: 'Starting conversation with branch reception...',
      chatClosedNotice: 'This booking request is closed. Start a new booking request if you need another schedule.',
      bookThisBranchBtn: 'Book at This Branch',
      refreshBtn: 'Refresh',
      guestCountUnit: 'guests',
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
      termsLink: 'Terms of Service',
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
      title: 'Wellness Preferences',
      subtitle: 'Personalize your massage pressure, allergies, and communication preferences',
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
      saveBtn: 'Save Preferences',
      saving: 'Saving...',
      saveSuccess: 'Your wellness preferences have been saved.',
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
      sendBillWaNeedVerify: 'Requires a verified WhatsApp number in the Account tab before receiving receipts',
      sendBillWaVerifyToast: 'Please verify your WhatsApp number in the Account tab to enable WhatsApp receipts.',
      sendBillEmailLabel: 'Send Bill via Email',
      sendBillEmailDesc: 'Receive digital receipts at {email}',
      subscribeNewsletterLabel: 'Subscribe Newsletter',
      subscribeNewsletterDesc: 'Receive exclusive wellness tips, seasonal promos, and branch updates',
      commPrefSaved: 'Preference updated.',
      commPrefError: 'Failed to update preference. Please try again.',
    },
    activity: {
      title: 'Visit Ratings',
      subtitle: 'Rate your recent spa visits and view submitted feedback',
      refreshBtn: 'Refresh',
      toRateTab: 'To Rate',
      ratedTab: 'Already Rated',
      emptyToRate: 'All recent visits have been rated. Thank you for your feedback!',
      emptyRated: 'You have not submitted any visit ratings yet.',
      rateNowBtn: 'Rate Now',
      viewDetailsBtn: 'View Details',
      readOnlyBadge: 'Read-Only',
      submittedBadge: 'Submitted',
      recentLimitNote: 'Showing up to your 10 most recent visits per tab.',
      loadError: 'Unable to load your visit ratings right now.',
      visitDateLabel: 'Visit Date',
      ratingCodeLabel: 'Rating Code',
      deptTR: 'Reflexology Therapist (TR)',
      deptTB: 'Body Massage Therapist (TB)',
      therapistCodeLabel: 'Code',
      therapistIdLabel: 'ID',
      roomPrefix: 'Suite',
      outletLabel: 'Outlet',
      therapistLabel: 'Therapist',
      suiteLabel: 'Suite',
      sectionOutletTitle: 'Branch & Reception Rating',
      sectionOutletSub: 'How was our front office hospitality, lobby ambiance, and overall branch comfort?',
      sectionOutletPlaceholder: 'Tell us about your branch experience...',
      sectionTherapistTitle: 'Therapist Rating',
      sectionTherapistSub: 'How was your therapist’s massage technique, pressure, and attentiveness?',
      sectionTherapistPlaceholder: 'How was your therapist’s service?',
      sectionTherapistMissing: 'Therapist details were not attached to this visit.',
      sectionRoomTitle: 'Treatment Suite Rating',
      sectionRoomSub: 'How was the linen cleanliness, room aroma, temperature, and tranquility?',
      sectionRoomPlaceholder: 'How was the room environment?',
      sectionRoomMissing: 'Room details were not attached to this visit.',
      quickTagsPositive: 'What stood out (optional)',
      quickTagsImprove: 'What could be improved (optional)',
      optionalNotesLabel: 'Additional Comments (Optional)',
      charCountSuffix: 'chars',
      anonTitle: 'Submit Anonymously',
      anonDesc: 'Keep your name and email hidden from the branch care team. Leave unchecked to submit with your member profile.',
      memberIdentityBadge: 'Submitting as Member',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@email.com',
      submitBtn: 'Submit Rating',
      submittingBtn: 'Submitting Rating...',
      fixErrorsHeading: 'Please review the highlighted items:',
      errOutletRate: 'Please select a rating for the branch.',
      errTrRate: 'Please select a rating for the therapist.',
      errRoomRate: 'Please select a rating for the treatment suite.',
      errGuestName: 'Name is required (at least 2 characters) when not anonymous.',
      errGuestEmail: 'Please enter a valid email address when not anonymous.',
      errAlreadySubmitted: 'This visit has already been rated and cannot be edited.',
      errVisitNotFound: 'This visit code is no longer available.',
      errSubmitGeneric: 'Temporary connection issue. Please try again.',
      thankYouTitle: 'Thank You for Your Feedback',
      thankYouDesc: 'Your rating has been safely recorded and cannot be edited to preserve authenticity.',
      overallRatingLabel: 'Overall Rating',
      publicReviewPrompt: 'Want to share your experience on our public testimonials page?',
      writePublicReviewBtn: 'Write a Public Review',
      doneBtn: 'Done',
      detailTitle: 'Submitted Visit Rating',
      submittedOnLabel: 'Submitted on',
      submittedAnonBadge: 'Submitted Anonymously',
      submittedMemberBadge: 'Submitted as Member',
      noCommentsText: 'No additional comments.',
      closeBtn: 'Close',
    },
    account: {
      title: 'Account & Settings',
      subtitle: 'Manage your personal profile, WhatsApp verification, and app settings',
      saveProfileBtn: 'Save Profile',
      saveProfileSuccess: 'Your personal profile has been saved.',
      myPublicReviewsLabel: 'My Public Reviews',
      myPublicReviewsDesc: 'View moderation status or write a public review',
      myReviewsModalTitle: 'My Public Reviews',
      myReviewsModalSubtitle: 'Public stories you have submitted for the Zen website',
      loadingReviews: 'Loading your reviews...',
      emptyReviews: 'You have not written any public reviews yet.',
      published: 'Published',
      pendingMod: 'Pending Review',
      writeReviewCta: 'Write a Review',
      closeBtn: 'Close',
      languageLabel: 'App Language',
      languageDesc: 'Switch between English (Default) and Bahasa Indonesia',
      pushLabel: 'Push Notifications',
      pushActiveDesc: 'Active on this device for promo & member alerts',
      pushWebDesc: 'Available on the Zen Members Android app',
      pushPendingDesc: 'Enable notification permission on your device settings',
      privacyLabel: 'Privacy Policy',
      termsLabel: 'Terms of Service',
      deletionLabel: 'Account & Data Deletion',
      appInfoProd: 'Zen Members App • v1.0.0',
      appInfoStaging: 'Zen Members App • Staging Preview',
      profileTab: 'Profile',
      wellnessTab: 'Wellness',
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
      book: 'Booking',
      activity: 'Aktivitas',
      account: 'Akun',
    },
    homeMember: {
      greetingPrefix: 'Selamat datang,',
      subtitle: 'Rencanakan sesi pijat & refleksi keluarga Anda dengan cepat.',
      preferredBranchLabel: 'Cabang Favorit',
      waVerifiedPill: 'WhatsApp Terverifikasi',
      waVerifyPrompt: 'Verifikasi WA untuk booking',
      bookNowBtn: 'Book Now',
      viewCardBtn: 'QR Member',
    },
    booking: {
      title: 'Booking Perawatan',
      subtitle: 'Ajukan permintaan reservasi dan konfirmasi langsung dengan resepsionis cabang',
      newTab: 'Buat Booking',
      myBookingsTab: 'Booking Saya',
      branchesTab: 'Cabang',
      waGateTitle: 'Verifikasi WhatsApp Diperlukan',
      waGateDesc: 'Demi kelancaran konfirmasi reservasi dan pengiriman struk digital, silakan verifikasi nomor WhatsApp Anda via OTP di tab Akun terlebih dahulu.',
      waGateBtn: 'Verifikasi WhatsApp Sekarang',
      preConfirmNotice: 'Permintaan Anda akan dibahas dan dikonfirmasi via chat bersama resepsionis cabang sebelum menjadi booking resmi.',
      branchLabel: 'Pilih Cabang',
      selectBranchPlaceholder: 'Pilih cabang Zen...',
      dateLabel: 'Tanggal Kedatangan',
      timeLabel: 'Perkiraan Jam Kedatangan',
      guestsTitle: 'Daftar Tamu & Layanan',
      addGuestBtn: 'Tambah Tamu',
      guestPrefix: 'Tamu',
      guestNameLabel: 'Nama Tamu',
      guestNamePlaceholder: 'Nama lengkap',
      guestGenderLabel: 'Gender Tamu',
      genderNone: 'Tidak disebutkan',
      genderMale: 'Laki-laki (L)',
      genderFemale: 'Perempuan (P)',
      serviceTypeLabel: 'Jenis Perawatan',
      serviceRF: 'Foot Reflexology (RF)',
      serviceBM: 'Body Massage (BM)',
      therapistGenderPrefLabel: 'Preferensi Terapis',
      prefAny: 'Bebas',
      prefFemale: 'Wanita',
      prefMale: 'Pria',
      guestNotesLabel: 'Catatan Tamu (Opsional)',
      guestNotesPlaceholder: 'cth. Fokus bahu, ruang tenang...',
      overallNotesLabel: 'Catatan Tambahan (Opsional)',
      overallNotesPlaceholder: 'Permintaan khusus kedatangan atau catatan rombongan...',
      wellnessAttachedNote: 'Preferensi Wellness Anda akan otomatis dilampirkan untuk resepsionis cabang.',
      submitRequestBtn: 'Kirim Permintaan Booking',
      submittingBtn: 'Mengirim Permintaan...',
      submitSuccess: 'Permintaan booking terkirim! Silakan lanjutkan konfirmasi dengan resepsionis.',
      errSelectBranch: 'Silakan pilih cabang Zen terlebih dahulu.',
      errGuestName: 'Nama untuk setiap tamu wajib diisi.',
      activeLimitInfo: 'Maksimal 3 permintaan pra-konfirmasi aktif secara bersamaan.',
      requestsSectionTitle: 'Permintaan Pra-Konfirmasi',
      emptyRequests: 'Belum ada permintaan booking yang diajukan.',
      confirmedSectionTitle: 'Booking Resmi Terkonfirmasi',
      emptyConfirmed: 'Belum ada booking resmi. Permintaan yang disetujui resepsionis akan tampil di sini dengan kode booking resmi.',
      statusPending: 'Menunggu Resepsionis',
      statusInDiscussion: 'Dalam Diskusi',
      statusApproved: 'Disetujui & Terdaftar',
      statusRejected: 'Ditolak',
      statusCancelled: 'Dibatalkan',
      officialConfirmed: 'Terkonfirmasi',
      officialCheckedIn: 'Sudah Datang',
      officialCompleted: 'Selesai',
      officialCancelled: 'Dibatalkan',
      officialNoShow: 'Tidak Hadir',
      chatReceptionBtn: 'Chat Resepsionis',
      unreadMsgBadge: 'Pesan baru',
      cancelRequestBtn: 'Batalkan Permintaan',
      cancelConfirmTitle: 'Batalkan Permintaan Booking?',
      cancelConfirmDesc: 'Permintaan pra-konfirmasi ini akan ditutup dan resepsionis cabang akan diberitahu.',
      cancelReasonPlaceholder: 'Alasan pembatalan (opsional)...',
      confirmCancelBtn: 'Ya, Batalkan',
      keepRequestBtn: 'Tetap Ajukan',
      cancelSuccess: 'Permintaan booking berhasil dibatalkan.',
      officialCodeLabel: 'No. Booking',
      therapistAssignedYes: 'Terapis telah dijadwalkan oleh resepsionis',
      therapistAssignedSoon: 'Penjadwalan terapis sedang diproses',
      chatTitle: 'Chat Konfirmasi Resepsionis',
      chatSubtitle: 'Diskusikan ketersediaan jam dan detail perawatan langsung dengan cabang',
      chatInputPlaceholder: 'Tulis pesan untuk resepsionis...',
      chatSendBtn: 'Kirim',
      chatEmpty: 'Memulai percakapan dengan resepsionis cabang...',
      chatClosedNotice: 'Permintaan booking ini sudah ditutup. Buat permintaan baru jika ingin menjadwalkan ulang.',
      bookThisBranchBtn: 'Book di Cabang Ini',
      refreshBtn: 'Segarkan',
      guestCountUnit: 'tamu',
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
      termsLink: 'Syarat & Ketentuan',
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
      title: 'Preferensi Wellness',
      subtitle: 'Atur tekanan pijatan, alergi, dan preferensi komunikasi Anda',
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
      saveBtn: 'Simpan Preferensi',
      saving: 'Menyimpan...',
      saveSuccess: 'Preferensi wellness Anda berhasil disimpan.',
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
      sendBillWaNeedVerify: 'Memerlukan verifikasi nomor WhatsApp di tab Akun terlebih dahulu',
      sendBillWaVerifyToast: 'Silakan verifikasi nomor WhatsApp Anda di tab Akun untuk mengaktifkan pengiriman struk WA.',
      sendBillEmailLabel: 'Kirim Struk via Email',
      sendBillEmailDesc: 'Terima struk transaksi ke email {email}',
      subscribeNewsletterLabel: 'Langganan Newsletter',
      subscribeNewsletterDesc: 'Dapatkan tips wellness, promo musiman, dan kabar cabang terbaru',
      commPrefSaved: 'Preferensi berhasil diperbarui.',
      commPrefError: 'Gagal memperbarui preferensi. Silakan coba lagi.',
    },
    activity: {
      title: 'Penilaian Kunjungan',
      subtitle: 'Beri penilaian kunjungan Anda dan lihat masukan yang telah dikirim',
      refreshBtn: 'Segarkan',
      toRateTab: 'Belum Dinilai',
      ratedTab: 'Sudah Dinilai',
      emptyToRate: 'Seluruh kunjungan terbaru Anda sudah dinilai. Terima kasih atas masukannya!',
      emptyRated: 'Anda belum pernah mengirimkan penilaian kunjungan.',
      rateNowBtn: 'Beri Penilaian',
      viewDetailsBtn: 'Lihat Detail',
      readOnlyBadge: 'Hanya Baca',
      submittedBadge: 'Terkirim',
      recentLimitNote: 'Menampilkan maksimal 10 kunjungan terbaru per tab.',
      loadError: 'Gagal memuat riwayat penilaian kunjungan.',
      visitDateLabel: 'Tanggal Kunjungan',
      ratingCodeLabel: 'Kode Penilaian',
      deptTR: 'Terapis Refleksi (TR)',
      deptTB: 'Terapis Body Massage (TB)',
      therapistCodeLabel: 'Kode',
      therapistIdLabel: 'ID',
      roomPrefix: 'Ruang',
      outletLabel: 'Outlet',
      therapistLabel: 'Terapis',
      suiteLabel: 'Ruangan',
      sectionOutletTitle: 'Penilaian Cabang & Resepsionis',
      sectionOutletSub: 'Bagaimana keramahan tim front office, suasana lobi, dan kenyamanan cabang kami?',
      sectionOutletPlaceholder: 'Ceritakan kesan Anda terhadap pelayanan cabang...',
      sectionTherapistTitle: 'Penilaian Terapis',
      sectionTherapistSub: 'Bagaimana ketepatan teknik pijat, tekanan, dan keramahan terapis Anda?',
      sectionTherapistPlaceholder: 'Ceritakan kesan Anda terhadap pelayanan terapis...',
      sectionTherapistMissing: 'Informasi detail terapis tidak tercantum pada kunjungan ini.',
      sectionRoomTitle: 'Penilaian Ruang Perawatan',
      sectionRoomSub: 'Bagaimana kebersihan linen, aroma ruangan, suhu, dan ketenangan kamar?',
      sectionRoomPlaceholder: 'Ceritakan kenyamanan ruang perawatan Anda...',
      sectionRoomMissing: 'Informasi detail ruangan tidak tercantum pada kunjungan ini.',
      quickTagsPositive: 'Yang Anda sukai (opsional)',
      quickTagsImprove: 'Yang perlu kami tingkatkan (opsional)',
      optionalNotesLabel: 'Catatan Tambahan (Opsional)',
      charCountSuffix: 'karakter',
      anonTitle: 'Kirim secara Anonim',
      anonDesc: 'Sembunyikan nama dan email Anda dari tim layanan cabang. Biarkan tidak dicentang untuk mengirim sebagai member.',
      memberIdentityBadge: 'Dikirim sebagai Member',
      nameLabel: 'Nama Lengkap',
      namePlaceholder: 'Masukkan nama Anda',
      emailLabel: 'Alamat Email',
      emailPlaceholder: 'nama@email.com',
      submitBtn: 'Kirim Penilaian',
      submittingBtn: 'Mengirim Penilaian...',
      fixErrorsHeading: 'Mohon lengkapi bagian berikut:',
      errOutletRate: 'Pilih nilai untuk cabang/outlet.',
      errTrRate: 'Pilih nilai untuk terapis.',
      errRoomRate: 'Pilih nilai untuk ruangan.',
      errGuestName: 'Nama wajib diisi (minimal 2 karakter) jika tidak anonim.',
      errGuestEmail: 'Masukkan alamat email yang valid jika tidak anonim.',
      errAlreadySubmitted: 'Penilaian untuk kunjungan ini sudah tercatat dan tidak dapat diubah.',
      errVisitNotFound: 'Kode kunjungan tidak ditemukan.',
      errSubmitGeneric: 'Terjadi gangguan koneksi sementara. Silakan coba lagi.',
      thankYouTitle: 'Terima Kasih atas Penilaian Anda',
      thankYouDesc: 'Penilaian Anda telah tersimpan aman dan bersifat final untuk menjaga keaslian masukan.',
      overallRatingLabel: 'Rata-Rata Penilaian',
      publicReviewPrompt: 'Ingin berbagi cerita di halaman ulasan publik kami?',
      writePublicReviewBtn: 'Tulis Ulasan Publik',
      doneBtn: 'Selesai',
      detailTitle: 'Detail Penilaian Kunjungan',
      submittedOnLabel: 'Dikirim pada',
      submittedAnonBadge: 'Dikirim secara Anonim',
      submittedMemberBadge: 'Dikirim sebagai Member',
      noCommentsText: 'Tidak ada catatan tambahan.',
      closeBtn: 'Tutup',
    },
    account: {
      title: 'Akun & Pengaturan',
      subtitle: 'Kelola profil pribadi, verifikasi WhatsApp, dan pengaturan aplikasi',
      saveProfileBtn: 'Simpan Profil',
      saveProfileSuccess: 'Profil pribadi Anda berhasil disimpan.',
      myPublicReviewsLabel: 'Ulasan Publik Saya',
      myPublicReviewsDesc: 'Lihat status moderasi atau tulis ulasan publik',
      myReviewsModalTitle: 'Ulasan Publik Saya',
      myReviewsModalSubtitle: 'Cerita pengalaman yang Anda kirim untuk halaman publik Zen',
      loadingReviews: 'Memuat ulasan Anda...',
      emptyReviews: 'Anda belum menulis ulasan publik.',
      published: 'Tayang',
      pendingMod: 'Menunggu Moderasi',
      writeReviewCta: 'Tulis Ulasan',
      closeBtn: 'Tutup',
      languageLabel: 'Bahasa Aplikasi',
      languageDesc: 'Ubah antara English (Bawaan) dan Bahasa Indonesia',
      pushLabel: 'Notifikasi Push',
      pushActiveDesc: 'Aktif di perangkat ini untuk info promo & keanggotaan',
      pushWebDesc: 'Tersedia pada aplikasi Android Zen Members',
      pushPendingDesc: 'Aktifkan izin notifikasi di pengaturan perangkat Anda',
      privacyLabel: 'Kebijakan Privasi',
      termsLabel: 'Syarat & Ketentuan',
      deletionLabel: 'Penghapusan Akun & Data',
      appInfoProd: 'Zen Members App • v1.0.0',
      appInfoStaging: 'Zen Members App • Pratinjau Staging',
      profileTab: 'Profil',
      wellnessTab: 'Wellness',
      logoutBtn: 'Keluar',
      loginBtn: 'Masuk sebagai Member',
      guestStatus: 'Menjelajah sebagai Tamu',
    },
  },
};
