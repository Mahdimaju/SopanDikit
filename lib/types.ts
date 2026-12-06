export type TargetRole = "ATASAN" | "KLIEN" | "REKAN" | "HRD" | "BIROKRASI";
export type Channel = "EMAIL" | "WHATSAPP" | "SLACK";
export type ToneLevel = 1 | 2 | 3 | 4;
export type Language = "ID" | "EN";

export interface TranslateRequest {
  inputText: string;
  targetRole: TargetRole;
  channel: Channel;
  toneLevel: ToneLevel;
  language: Language;
}

export interface TranslateResponse {
  requestId: string;
  translatedText: string;
  censoredInput: string;
  hrSafetyScore: number;
  hrSafetyNote: string;
  strategyNote: string;
  remainingQuota: number;
  quotaLimit: number;
  engine: "ai" | "local";
}

export interface QuotaResponse {
  remaining: number;
  limit: number;
  used: number;
  resetAt: string;
}

export interface WorkPreset {
  id: string;
  title: string;
  category: string;
  summary: string;
  sampleInput: string;
  targetRole: TargetRole;
  channel: Channel;
  toneLevel: ToneLevel;
  language: Language;
}

export const DAILY_GUEST_LIMIT = 5;
export const MIN_INPUT_CHARS = 5;
export const MAX_INPUT_CHARS = 1500;

export const TARGET_ROLES: { id: TargetRole; label: string; shortLabel: string }[] = [
  { id: "ATASAN", label: "Atasan", shortLabel: "Atasan" },
  { id: "KLIEN", label: "Klien", shortLabel: "Klien" },
  { id: "REKAN", label: "Rekan Kerja", shortLabel: "Rekan" },
  { id: "HRD", label: "HRD", shortLabel: "HRD" },
  { id: "BIROKRASI", label: "Instansi / Birokrasi", shortLabel: "Instansi" },
];

export const CHANNELS: { id: Channel; label: string; shortLabel: string }[] = [
  { id: "EMAIL", label: "Email Formal", shortLabel: "Email" },
  { id: "WHATSAPP", label: "WhatsApp Kerja", shortLabel: "WhatsApp" },
  { id: "SLACK", label: "Slack / Teams", shortLabel: "Slack / Teams" },
];

export const TONE_LEVELS: {
  level: ToneLevel;
  name: string;
  shortName: string;
  characteristic: string;
  preview: string;
  goal: string;
}[] = [
  {
    level: 1,
    name: "Diplomatis",
    shortName: "Diplomatis",
    characteristic: "Hangat, apresiatif, fokus solusi bersama.",
    preview: "Meredam gesekan dan menjaga relasi kerja tetap sehat.",
    goal: "Meredam konflik dan menjaga hubungan jangka panjang.",
  },
  {
    level: 2,
    name: "Tegas Profesional",
    shortName: "Tegas",
    characteristic: "Objektif, ringkas, merujuk fakta dan kesepakatan.",
    preview: "Menetapkan batasan kerja dan ruang lingkup secara jelas.",
    goal: "Menetapkan batasan kerja (boundaries) tanpa nada emosional.",
  },
  {
    level: 3,
    name: "Pasif-Agresif Korporat",
    shortName: "Pasif-Agresif",
    characteristic: "Sangat sopan di permukaan dengan pengingat halus berbasis bukti.",
    preview: "Mengingatkan kelalaian lawan bicara tanpa serangan terbuka.",
    goal: "Membuat lawan bicara sadar kesalahannya lewat bahasa korporat halus.",
  },
  {
    level: 4,
    name: "CC Atasan (Paper Trail)",
    shortName: "CC Atasan",
    characteristic: "Formal, kronologis, menyebut tanggal, ruang lingkup, dan tanggung jawab eksplisit.",
    preview: "Menciptakan dokumentasi tertulis yang kuat untuk perlindungan diri.",
    goal: "Membangun jejak tertulis formal untuk eskalasi dan perlindungan audit.",
  },
];

export const WORK_PRESETS: WorkPreset[] = [
  {
    id: "tolak-revisi-scope",
    title: "Tolak Revisi di Luar Scope",
    category: "Freelance & Agensi",
    summary: "Klien meminta tambahan fitur di luar kontrak awal tanpa penyesuaian biaya.",
    sampleInput:
      "Revisi mulu gak kelar-kelar, ini udah di luar kesepakatan awal woy! Bayar dulu invoice sebelumnya Rp 12.500.000 baru gue kerjain tambahan dari Pak Budi!",
    targetRole: "KLIEN",
    channel: "WHATSAPP",
    toneLevel: 2,
    language: "ID",
  },
  {
    id: "tagih-invoice-telat",
    title: "Tagih Invoice Telat Bayar",
    category: "Freelance & Agensi",
    summary: "Pembayaran sudah melewati jatuh tempo berkali-kali sementara klien terus menunda.",
    sampleInput:
      "Udah telat 3 minggu invoice Rp 8.000.000 belum cair juga, ditanya malah dibaca doang! Kalo besok PT Maju Mundur belum transfer, file master gak bakal saya kirim!",
    targetRole: "KLIEN",
    channel: "EMAIL",
    toneLevel: 3,
    language: "ID",
  },
  {
    id: "tolak-kerja-weekend",
    title: "Tolak Kerja Weekend Mendadak",
    category: "Batasan Kerja",
    summary: "Permintaan revisi atau meeting mendadak di hari Sabtu/Minggu tanpa urgensi jelas.",
    sampleInput:
      "Gila kali ya jam 9 malam hari Sabtu nyuruh beresin deck buat Senin pagi?! Gue juga butuh istirahat, bukan budak 24 jam!",
    targetRole: "ATASAN",
    channel: "WHATSAPP",
    toneLevel: 2,
    language: "ID",
  },
  {
    id: "klarifikasi-bukan-salah-saya",
    title: "Klarifikasi Bukan Salah Saya",
    category: "Paper Trail",
    summary: "Dituduh menghambat jadwal padahal data dari tim lain yang terlambat diserahkan.",
    sampleInput:
      "Seenaknya aja nyalahin tim gue di grup! Padahal data dari Mas Raka baru dikirim kemarin sore jam 17.30, terus sekarang gue yang disalahin telat?!",
    targetRole: "REKAN",
    channel: "SLACK",
    toneLevel: 4,
    language: "ID",
  },
  {
    id: "minta-kenaikan-gaji",
    title: "Negosiasi Beban Kerja & Kompensasi",
    category: "Karier & HRD",
    summary: "Tanggung jawab bertambah dua kali lipat sejak orang lain resign, tapi gaji tetap.",
    sampleInput:
      "Kerjaan tiga orang dilempar ke gue semua sejak bulan lalu, tapi gaji gak naik sepeser pun! Kalau gak ada penyesuaian yang masuk akal, mending gue cari tempat lain.",
    targetRole: "HRD",
    channel: "EMAIL",
    toneLevel: 2,
    language: "ID",
  },
  {
    id: "rapat-mendadak-tanpa-agenda",
    title: "Tolak Rapat Mendadak Tanpa Agenda",
    category: "Produktivitas",
    summary: "Undangan rapat mendadak 10 menit sebelum mulai tanpa konteks atau agenda jelas.",
    sampleInput:
      "Dikit-dikit meeting dadakan gak ada agenda jelas, kerjaan utama gue kapan selesainya kalau seharian cuma dengerin obrolan muter-muter?!",
    targetRole: "REKAN",
    channel: "SLACK",
    toneLevel: 3,
    language: "ID",
  },
];
