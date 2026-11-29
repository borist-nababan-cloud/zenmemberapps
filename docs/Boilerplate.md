zenflow-spa-crm/
├── capacitor.config.ts          # Konfigurasi App ID, Deep Links & Plugins Capacitor
├── vite.config.ts               # Konfigurasi Vite + vite-plugin-pwa (Manifest & SW)
├── supabase/
│   ├── migrations/              # Skema SQL, Indexes, RLS Policies, & RPC Functions
│   └── functions/               # Edge Functions (Payment Webhook, WhatsApp Reminder)
└── src/
    ├── components/
    │   ├── ui/                  # Komponen Shadcn UI (Button, Calendar, Sheet, Badge)
    │   ├── booking/             # Stepper booking, TherapistSelector, TimeSlotGrid
    │   └── frontdesk/           # LiveRoomBoard, QrScannerModal, ExtendSessionModal
    ├── hooks/
    │   ├── useAvailableSlots.ts # TanStack Query wrapper ke RPC get_available_slots
    │   ├── useRealtimeRooms.ts  # Supabase Realtime listener untuk status ruangan
    │   └── usePlatform.ts       # Deteksi PWA vs Capacitor Native
    ├── lib/
    │   ├── supabase.ts          # Inisialisasi Supabase Client & Generated DB Types
    │   └── nativeBridge.ts      # Abstraksi Push Notification & QR Scanner
    ├── pages/
    │   ├── customer/            # Home, BookingWizard, MyPackages, WellnessProfile
    │   ├── therapist/           # MySchedule, ClientBrief, SessionNotes
    │   ├── frontdesk/           # RoomMonitor, CheckInScanner, WalkInBooking
    │   └── admin/               # OutletSettings, ShiftManager, RetentionAnalytics
    └── store/
        └── useBookingStore.ts   # Zustand state untuk alur wizard reservasi