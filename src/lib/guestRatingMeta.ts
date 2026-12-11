import type { Language } from './i18n';
import { appCopy } from './appTranslations';

export type RatingDimension = 'outlet' | 'therapist' | 'room';

export const SMILE_LABELS: Record<
  Language,
  readonly { score: 1 | 2 | 3 | 4 | 5; label: string }[]
> = {
  id: [
    { score: 1, label: 'Sangat Kecewa' },
    { score: 2, label: 'Kurang Puas' },
    { score: 3, label: 'Cukup' },
    { score: 4, label: 'Puas' },
    { score: 5, label: 'Sangat Puas' },
  ],
  en: [
    { score: 1, label: 'Very Poor' },
    { score: 2, label: 'Poor' },
    { score: 3, label: 'Average' },
    { score: 4, label: 'Good' },
    { score: 5, label: 'Excellent' },
  ],
};

export const QUICK_TAGS_META: Record<
  Language,
  Record<RatingDimension, { positive: readonly string[]; improve: readonly string[] }>
> = {
  id: {
    outlet: {
      positive: ['Resepsionis Ramah', 'Lobi Nyaman & Harum', 'Proses Cepat', 'Suasana Tenang'],
      improve: ['Antrean Lama', 'Pelayanan Kurang Ramah', 'Area Parkir Penuh', 'Suara Bising'],
    },
    therapist: {
      positive: ['Tekanan Pijat Pas', 'Teknik Profesional', 'Sopan & Ramah', 'Tepat Waktu'],
      improve: ['Tekanan Kurang Pas', 'Teknik Perlu Ditingkatkan', 'Kurang Komunikatif', 'Durasi Kurang'],
    },
    room: {
      positive: ['Sangat Bersih', 'Aroma Menenangkan', 'Suhu Sejuk Pas', 'Linen Nyaman'],
      improve: ['Kurang Bersih', 'Suhu Terlalu Dingin/Panas', 'Aroma Kurang Segar', 'Suara Terdengar'],
    },
  },
  en: {
    outlet: {
      positive: ['Warm Reception', 'Calming Lobby', 'Fast Check-in', 'Peaceful Atmosphere'],
      improve: ['Long Waiting Time', 'Staff Hospitality', 'Parking Limited', 'Noise Level'],
    },
    therapist: {
      positive: ['Perfect Pressure', 'Skilled Technique', 'Warm & Polite', 'On-Time Session'],
      improve: ['Pressure Adjustment', 'Technique Consistency', 'Communication', 'Duration'],
    },
    room: {
      positive: ['Spotless Clean', 'Soothing Aroma', 'Comfortable Temp', 'Fresh Linens'],
      improve: ['Cleanliness', 'Too Cold / Warm', 'Room Scent', 'Sound Insulation'],
    },
  },
};

export function getQuickTags(
  lang: Language,
  dimension: RatingDimension,
  score: number
): readonly string[] {
  if (score <= 0) return [];
  const bucket = score >= 4 ? 'positive' : 'improve';
  return QUICK_TAGS_META[lang][dimension][bucket];
}

export function getSmileLabel(lang: Language, score: number): string {
  return SMILE_LABELS[lang].find((item) => item.score === score)?.label || '';
}

export function getTherapistDeptLabel(dept: string | null | undefined, lang: Language): string | null {
  if (!dept) return null;
  const upper = dept.trim().toUpperCase();
  const copy = appCopy[lang].activity;
  if (upper === 'TR') return copy.deptTR;
  if (upper === 'TB') return copy.deptTB;
  return dept;
}

export function formatVisitDate(dateStr: string | null | undefined, lang: Language): string {
  if (!dateStr) return '-';
  try {
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
    const parsed = new Date(isDateOnly ? `${dateStr}T00:00:00+07:00` : dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatSubmittedDateTime(isoStr: string | null | undefined, lang: Language): string {
  if (!isoStr) return '-';
  try {
    const parsed = new Date(isoStr);
    if (Number.isNaN(parsed.getTime())) return isoStr;
    return parsed.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr;
  }
}

export function mapGuestRatingError(code: string | undefined, lang: Language): string {
  const copy = appCopy[lang].activity;
  switch (code) {
    case 'INVALID_CODE':
    case 'NOT_FOUND':
      return copy.errVisitNotFound;
    case 'ALREADY_SUBMITTED':
      return copy.errAlreadySubmitted;
    case 'INVALID_RATING':
      return copy.fixErrorsHeading;
    case 'INVALID_NAME':
      return copy.errGuestName;
    case 'INVALID_EMAIL':
      return copy.errGuestEmail;
    default:
      return copy.errSubmitGeneric;
  }
}
