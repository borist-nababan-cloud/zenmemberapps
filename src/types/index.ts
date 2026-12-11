export interface Outlet {
  kode_outlet: string;
  name_outlet: string;
  alamat?: string | null;
  city?: string | null;
  province?: string | null;
  no_telp?: string | null;
  no_wa?: string | null;
  email?: string | null;
  location?: {
    lat?: number;
    lng?: number;
    maps_url?: string;
  } | string | null;
}

export interface ServiceOutletAvailability {
  kode_outlet: string;
  name_outlet: string;
  city?: string | null;
  no_wa?: string | null;
  custom_notes?: string | null;
}

export interface Service {
  id: string;
  service_code: string;
  name: string;
  name_en?: string | null;
  category: string;
  category_en?: string | null;
  duration_minutes: number;
  price?: number;
  description?: string | null;
  description_en?: string | null;
  benefits?: string | null;
  benefits_en?: string[] | null;
  image_url?: string | null;
  is_featured?: boolean;
  sort_order: number;
  available_outlets?: ServiceOutletAvailability[];
}

export interface Facility {
  id: string;
  facility_code: string;
  name: string;
  name_en?: string | null;
  category: string;
  category_en?: string | null;
  description?: string | null;
  description_en?: string | null;
  icon_name?: string | null;
  image_url_1?: string | null;
  image_url_2?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface OutletFacility {
  id: string;
  kode_outlet: string;
  facility_id: string;
  custom_notes?: string | null;
  custom_image_url_1?: string | null;
  custom_image_url_2?: string | null;
  is_available: boolean;
  facility?: Facility;
}

export interface ReservationFormData {
  customer_name: string;
  phone: string;
  kode_outlet: string;
  service_name: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  notes?: string;
}

export interface WebGalleryItem {
  id: string;
  title: string;
  title_en?: string | null;
  description?: string | null;
  description_en?: string | null;
  category: string;
  category_en?: string | null;
  image_url: string;
  kode_outlet?: string | null;
  active: boolean;
  sort_order: number;
}

export interface WellnessNotes {
  allergies?: string;
  medical_conditions?: string;
  pressure_level?: 'soft' | 'medium' | 'hard';
  preferred_therapist_gender?: 'any' | 'male' | 'female';
}

export interface WebMember {
  id: string;
  auth_user_id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  phone_wa?: string | null;
  fixline?: string | null;
  shipping_address?: string | null;
  city?: string | null;
  province?: string | null;
  zip_code?: string | null;
  birth_date?: string | null;
  gender?: 'male' | 'female' | null;
  preferred_outlet?: string | null;
  wellness_notes?: WellnessNotes | null;
  fcm_token?: string | null;
  app_platform?: string | null;
  app_installed_at?: string | null;
  last_active_at?: string | null;
  loyalty_points?: number;
  tier_level?: 'SILVER' | 'GOLD' | 'PLATINUM';
  member_code?: string | null;
  send_bill_wa?: boolean;
  send_bill_email?: boolean;
  subscribe_newsletter?: boolean;
  active: boolean;
  pin_setup: boolean;
  phone_otentication: boolean;
  register_date: string;
  created_at?: string;
  update_at?: string;
}

export interface MemberRatingItem {
  uid: string;
  ratingcode: string;
  kode_outlet: string;
  name_outlet: string;
  rate_outlet: number;
  rate_therapist: number;
  rate_room: number;
  avg_rate: number;
  quick_tags?: string[] | null;
  notes?: string | null;
  created_at: string;
}

export interface GuestRatingOutletInfo {
  kode_outlet: string;
  name_outlet: string;
  alamat?: string | null;
  city?: string | null;
}

export interface GuestRatingTherapistInfo {
  kodekaryawan?: string | null;
  idkaryawan?: string | null;
  departemen?: string | null;
  photo_url?: string | null;
}

export interface GuestRatingRoomInfo {
  room_id: string;
  jenis_jasa?: string | null;
  room_gender?: string | null;
  keterangan?: string | null;
}

export interface PendingGuestRatingItem {
  uid: string;
  ratingcode: string;
  tanggal: string | null;
  created_at: string;
  outlet: GuestRatingOutletInfo;
  therapist: GuestRatingTherapistInfo | null;
  room: GuestRatingRoomInfo | null;
}

export interface RatedGuestRatingItem {
  uid: string;
  ratingcode: string;
  tanggal: string | null;
  submitted_at: string;
  created_at: string;
  outlet: GuestRatingOutletInfo;
  therapist: GuestRatingTherapistInfo | null;
  room: GuestRatingRoomInfo | null;
  outlet_rate: number;
  outlet_tags: string[];
  outlet_notes?: string | null;
  tr_rate: number;
  tr_tags: string[];
  tr_notes?: string | null;
  room_rate: number;
  room_tags: string[];
  room_notes?: string | null;
  avg_rate: number;
  as_anonim: boolean;
  language: 'id' | 'en' | string;
}

export interface MemberGuestRatingsActivity {
  pending_total_count: number;
  pending: PendingGuestRatingItem[];
  rated: RatedGuestRatingItem[];
}

export interface SubmitMemberRatingPayload {
  ratingcode: string;
  outlet_rate: number;
  tr_rate: number;
  room_rate: number;
  outlet_tags: string[];
  outlet_notes: string;
  tr_tags: string[];
  tr_notes: string;
  room_tags: string[];
  room_notes: string;
  as_anonim: boolean;
  guest_name: string;
  guest_email: string;
  language: 'id' | 'en';
}

export type SubmitMemberRatingResult =
  | {
      success: true;
      submission_uid: string;
      avg_rate: number;
      is_bad_rating: boolean;
      submitted_at: string;
    }
  | {
      success: false;
      code: string;
    };

export interface WaChangeRequest {
  id: string;
  member_id: string;
  auth_user_id: string;
  old_phone_wa: string;
  new_phone_wa: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  review_notes?: string | null;
  created_at: string;
}

export interface WebTestimonial {
  id: string;
  auth_user_id: string;
  member_id?: string | null;
  customer_name: string;
  customer_avatar?: string | null;
  kode_outlet?: string | null;
  rating: number; // 1 to 5
  comment: string;
  photo_url?: string | null;
  published: boolean;
  created_at: string;
  update_at?: string;
  master_outlet?: {
    kode_outlet: string;
    name_outlet: string;
    city: string;
  } | null;
}

export interface ChatRoom {
  id: string;
  member_id: string | null;
  auth_user_id?: string | null;
  member_name: string;
  member_phone: string | null;
  kode_outlet: string | null;
  category: 'RESERVASI' | 'HOLDING' | 'GENERAL';
  status: 'BOT' | 'WAITING_STAFF' | 'ACTIVE' | 'RESOLVED';
  unread_by_outlet: boolean;
  unread_by_admin: boolean;
  unread_by_member: boolean;
  last_message: string | null;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_type: 'MEMBER' | 'BOT' | 'OUTLET_STAFF' | 'WEB_ADMIN';
  sender_name: string;
  sender_id: string | null;
  message_text: string;
  metadata?: any;
  is_read: boolean;
  created_at: string;
}

export interface ChatKnowledge {
  id: string;
  category: string;
  keyword: string;
  keyword_en?: string | null;
  question: string;
  question_en?: string | null;
  answer: string;
  answer_en?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface WebNewsPromo {
  id: string;
  title: string;
  title_en?: string | null;
  subtitle?: string | null;
  subtitle_en?: string | null;
  description?: string | null;
  description_en?: string | null;
  image_url: string;
  badge_text?: string | null;
  cta_url?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export type BookingRequestStatus =
  | 'PENDING_CONFIRMATION'
  | 'IN_DISCUSSION'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED_BY_MEMBER';

export type OfficialBookingStatus =
  | 'PENDING_APPROVAL'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface BookingRequestGuestInput {
  guest_order?: number;
  guest_name: string;
  guest_gender?: 'L' | 'P' | null;
  service_type: 'RF' | 'BM';
  preferred_therapist_gender?: 'any' | 'male' | 'female';
  guest_notes?: string | null;
}

export interface MemberBookingRequest {
  id: string;
  request_number: string;
  kode_outlet: string;
  name_outlet: string;
  city?: string | null;
  alamat?: string | null;
  outlet_wa?: string | null;
  requested_date: string;
  requested_time: string;
  guest_count: number;
  guests_payload: BookingRequestGuestInput[];
  notes?: string | null;
  chat_room_id?: string | null;
  chat_status?: string | null;
  unread_by_member?: boolean;
  last_message?: string | null;
  last_message_at?: string | null;
  status: BookingRequestStatus;
  posted_booking_id?: string | null;
  posted_booking_number?: string | null;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberConfirmedBookingGuest {
  id: string;
  guest_order: number;
  guest_name: string;
  guest_gender?: 'L' | 'P' | null;
  service_type: 'RF' | 'BM';
  therapist_assigned: boolean;
  guest_notes?: string | null;
}

export interface MemberConfirmedBooking {
  id: string;
  booking_number: string;
  kode_outlet: string;
  name_outlet: string;
  city?: string | null;
  alamat?: string | null;
  outlet_wa?: string | null;
  booking_date: string;
  booking_time: string;
  contact_name: string;
  guest_count: number;
  status: OfficialBookingStatus;
  source: string;
  notes?: string | null;
  created_at: string;
  guests: MemberConfirmedBookingGuest[];
}

export interface MemberBookingOverview {
  active_request_count: number;
  requests: MemberBookingRequest[];
  bookings: MemberConfirmedBooking[];
}


