export interface RageAnalysis {
  score: number;
  tier: "calm" | "warm" | "high" | "critical";
  label: string;
  barColor: string;
  textColor: string;
  borderColor: string;
  segmentsFilled: number;
  capsPoints: number;
  punctuationPoints: number;
  burstPoints: number;
  lexiconPoints: number;
}

const EMOTIONAL_WORDS = [
  "woy",
  "woi",
  "mulu",
  "gila",
  "ngaco",
  "seenaknya",
  "capek",
  "kesel",
  "kesal",
  "parah",
  "resign",
  "budak",
  "maksa",
  "telat",
  "revisi",
  "lembur",
  "nyalahin",
  "salahin",
  "bodoh",
  "tolol",
  "bego",
  "anjing",
  "anjir",
  "bangsat",
  "kampret",
  "brengsek",
  "bacot",
  "ribet",
  "males",
  "malas",
  "muak",
  "emosi",
  "marah",
  "bohong",
  "nipu",
  "ngaret",
  "muter",
  "dadakan",
  "seenak",
  "gak jelas",
  "ga jelas",
  "nggak jelas",
  "wtf",
  "ridiculous",
  "unacceptable",
  "insane",
  "tired",
  "annoying",
  "stupid",
];

/**
 * Pure client-side Rage Meter heuristic (PRD 4.1):
 * Caps Lock up to 35 pts, emotional punctuation up to 25 pts,
 * typing WPM burst up to 15 pts, local emotional lexicon up to 25 pts.
 */
export function calculateRageScore(text: string, wpmBurst = 0): RageAnalysis {
  const trimmed = text.trim();
  if (!trimmed) {
    return buildRageResult(0, 0, 0, 0, 0);
  }

  // 1. Caps lock ratio (max 35)
  const letters = trimmed.match(/[a-zA-Z]/g) ?? [];
  const upperLetters = trimmed.match(/[A-Z]/g) ?? [];
  let capsPoints = 0;
  if (letters.length >= 4) {
    const ratio = upperLetters.length / letters.length;
    // Ignore normal sentence-start capitalization (~5-8%)
    const excessRatio = Math.max(0, ratio - 0.12);
    capsPoints = Math.min(35, Math.round((excessRatio / 0.65) * 35));
  }

  // 2. Emotional punctuation: !, ??, ..., ?! (max 25)
  const exclamations = (trimmed.match(/!/g) ?? []).length;
  const multiQuestion = (trimmed.match(/\?{2,}/g) ?? []).length;
  const comboPunct = (trimmed.match(/[!?]{2,}/g) ?? []).length;
  const ellipsis = (trimmed.match(/\.{3,}/g) ?? []).length;
  const punctuationPoints = Math.min(
    25,
    exclamations * 6 + multiQuestion * 7 + comboPunct * 5 + ellipsis * 4
  );

  // 3. Typing speed burst (max 15; baseline normal ~35 WPM, burst >= 95 WPM hits max)
  const burstPoints =
    wpmBurst > 40 ? Math.min(15, Math.round(((wpmBurst - 40) / 55) * 15)) : 0;

  // 4. Local emotional lexicon (max 25)
  const lower = trimmed.toLowerCase();
  let hits = 0;
  for (const word of EMOTIONAL_WORDS) {
    if (lower.includes(word)) {
      hits += 1;
    }
  }
  const lexiconPoints = Math.min(25, hits * 7);

  // Small baseline warmth when user has written a full frustrated sentence
  const base = trimmed.length >= 25 && hits > 0 ? 8 : 0;
  const score = Math.min(
    100,
    Math.max(0, capsPoints + punctuationPoints + burstPoints + lexiconPoints + base)
  );

  return buildRageResult(score, capsPoints, punctuationPoints, burstPoints, lexiconPoints);
}

function buildRageResult(
  score: number,
  capsPoints: number,
  punctuationPoints: number,
  burstPoints: number,
  lexiconPoints: number
): RageAnalysis {
  const segmentsFilled = score === 0 ? 0 : Math.max(1, Math.round((score / 100) * 20));

  if (score <= 30) {
    return {
      score,
      tier: "calm",
      label: "Kesal Ringan",
      barColor: "#71717A",
      textColor: "#A1A1AA",
      borderColor: "#3F3F46",
      segmentsFilled,
      capsPoints,
      punctuationPoints,
      burstPoints,
      lexiconPoints,
    };
  }

  if (score <= 60) {
    return {
      score,
      tier: "warm",
      label: "Mulai Panas",
      barColor: "#EA580C",
      textColor: "#FB923C",
      borderColor: "#EA580C",
      segmentsFilled,
      capsPoints,
      punctuationPoints,
      burstPoints,
      lexiconPoints,
    };
  }

  if (score <= 85) {
    return {
      score,
      tier: "high",
      label: "Darah Tinggi",
      barColor: "#E11D48",
      textColor: "#FB7185",
      borderColor: "#E11D48",
      segmentsFilled,
      capsPoints,
      punctuationPoints,
      burstPoints,
      lexiconPoints,
    };
  }

  return {
    score,
    tier: "critical",
    label: "Siap Resign",
    barColor: "#DC2626",
    textColor: "#F87171",
    borderColor: "#DC2626",
    segmentsFilled,
    capsPoints,
    punctuationPoints,
    burstPoints,
    lexiconPoints,
  };
}
