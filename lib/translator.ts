import type {
  Channel,
  Language,
  TargetRole,
  ToneLevel,
  TranslateRequest,
} from "./types";

const MIN_INPUT_CHARS = 5;
const MAX_INPUT_CHARS = 1500;

export interface TranslationOutput {
  translatedText: string;
  censoredInput: string;
  hrSafetyScore: number;
  hrSafetyNote: string;
  strategyNote: string;
  flaggedUnsafe: boolean;
  engine: "ai" | "local";
}

const VALID_ROLES = new Set<TargetRole>(["ATASAN", "KLIEN", "REKAN", "HRD", "BIROKRASI"]);
const VALID_CHANNELS = new Set<Channel>(["EMAIL", "WHATSAPP", "SLACK"]);
const VALID_LANGUAGES = new Set<Language>(["ID", "EN"]);

export function validateTranslateInput(
  body: unknown
): { ok: true; data: TranslateRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Format permintaan tidak valid." };
  }
  const raw = body as Record<string, unknown>;
  const inputText = typeof raw.inputText === "string" ? raw.inputText.trim() : "";
  if (inputText.length < MIN_INPUT_CHARS) {
    return {
      ok: false,
      error: `Teks minimal ${MIN_INPUT_CHARS} karakter agar konteks bisa diterjemahkan.`,
    };
  }
  if (inputText.length > MAX_INPUT_CHARS) {
    return {
      ok: false,
      error: `Teks maksimal ${MAX_INPUT_CHARS} karakter.`,
    };
  }

  const targetRole = raw.targetRole as TargetRole;
  const channel = raw.channel as Channel;
  const toneLevel = Number(raw.toneLevel) as ToneLevel;
  const language = (raw.language === "EN" ? "EN" : "ID") as Language;

  if (!VALID_ROLES.has(targetRole)) {
    return { ok: false, error: "Pilihan penerima tidak valid." };
  }
  if (!VALID_CHANNELS.has(channel)) {
    return { ok: false, error: "Pilihan kanal komunikasi tidak valid." };
  }
  if (![1, 2, 3, 4].includes(toneLevel)) {
    return { ok: false, error: "Level ketajaman harus antara 1 sampai 4." };
  }
  if (!VALID_LANGUAGES.has(language)) {
    return { ok: false, error: "Pilihan bahasa tidak valid." };
  }

  return {
    ok: true,
    data: { inputText, targetRole, channel, toneLevel, language },
  };
}

const UNSAFE_PATTERNS: RegExp[] = [
  /\b(bunuh|membunuh|kubunuh|bacok|tusuk|tembak|ledakkan|bom\b|bakar rumah|santet sampai mati|pukul sampai mati|gebukin sampai)\b/i,
  /\b(i will kill|going to kill|shoot you|murder you|bomb the office)\b/i,
  /\b(sebar(kan)? (ktp|nik|foto bugil|data pribadi|alamat rumah)|doxx?ing|peras|memeras|blackmail)\b/i,
  /\b(dasar (cina|pribumi|kafir|arab|jawa|batak|papua) (anjing|babi|sampah|bangsat))\b/i,
];

export function checkSafety(inputText: string): boolean {
  return UNSAFE_PATTERNS.some((pattern) => pattern.test(inputText));
}

export function censorSensitiveData(inputText: string): string {
  let result = inputText;

  // Emails
  result = result.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[EMAIL]");

  // Indonesian phone numbers (+628..., 08..., 628...)
  result = result.replace(/(?:\+62|62|0)8[\d\s-]{7,13}\d/g, "[NO_HP]");

  // Rupiah / money amounts (Rp 12.500.000, Rp5jt, 10 juta, 500rb, USD 500, $500)
  result = result.replace(
    /\b(?:rp\.?\s?[\d.,]+(?:\s?(?:juta|jt|ribu|rb|miliar))?|[\d.,]+\s?(?:juta|jt|ribu|rb)\b|(?:usd|idr)\s?[\d.,]+|\$[\d.,]+)/gi,
    "[NOMINAL]"
  );

  // Bank account / long ID numbers (10-16 digits)
  result = result.replace(/\b\d{10,16}\b/g, "[REKENING]");

  // Company names (PT / CV / Tbk followed by 1-3 capitalized words)
  result = result.replace(
    /\b(?:PT|CV|UD|Firma)\.?\s+[A-Z][a-zA-Z0-9]+(?:\s+[A-Z][a-zA-Z0-9]+){0,2}\b/g,
    "[PERUSAHAAN]"
  );

  // Personal names preceded by Indonesian honorifics
  result = result.replace(
    /\b(Pak|Bu|Bapak|Ibu|Mas|Mbak|Mba|Koh|Ci|Bang|Kak|Bro|Sis)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g,
    "$1 [NAMA]"
  );

  return result;
}

type Topic =
  | "SCOPE_REVISION"
  | "INVOICE_PAYMENT"
  | "WEEKEND_OVERTIME"
  | "BLAME_CLARIFICATION"
  | "COMPENSATION"
  | "MEETING_DISRUPTION"
  | "MISSED_DEADLINE"
  | "RUDE_CUSTOMER"
  | "GENERAL";

function detectTopic(lower: string): Topic {
  if (/(revisi|scope|kesepakatan awal|kontrak|tambahan fitur|di luar)/.test(lower)) {
    return "SCOPE_REVISION";
  }
  if (/(invoice|bayar|transfer|tagihan|termin|cair|hutang|utang|lunas|dp\b)/.test(lower)) {
    return "INVOICE_PAYMENT";
  }
  if (/(weekend|sabtu|minggu|lembur|malam|di luar jam|libur|istirahat|24 jam|cuti)/.test(lower)) {
    return "WEEKEND_OVERTIME";
  }
  if (/(nyalahin|salahin|bukan salah|tuduh|kambing hitam|padahal data|baru dikirim)/.test(lower)) {
    return "BLAME_CLARIFICATION";
  }
  if (/(gaji|kompensasi|naik gaji|kerjaan .* orang|beban kerja|promosi|bonus|underpaid)/.test(lower)) {
    return "COMPENSATION";
  }
  if (/(meeting|rapat|call|zoom|agenda|dadakan|mendadak)/.test(lower)) {
    return "MEETING_DISRUPTION";
  }
  if (/(telat|deadline|molor|ngaret|belum dikerjain|lalai|lelet|keteteran)/.test(lower)) {
    return "MISSED_DEADLINE";
  }
  if (/(pelanggan|customer|komplain|kasar|ngamuk|refund|marah-marah)/.test(lower)) {
    return "RUDE_CUSTOMER";
  }
  return "GENERAL";
}

function cleanSubstance(input: string): string {
  const stripped = input
    .replace(
      /\b(woy|woi|anjing|anjir|bangsat|kampret|brengsek|tolol|bego|bodoh|gila|bacot|sialan|fuck|shit|wtf)\b/gi,
      ""
    )
    .replace(/[!?]{2,}/g, ".")
    .replace(/\s+/g, " ")
    .trim();

  if (!stripped) return "kendala kerja yang sedang berjalan";
  const lower = stripped.toLowerCase();
  // Keep a concise cleaned summary without shouting caps
  const normalized =
    stripped === stripped.toUpperCase() && stripped.length > 8
      ? lower.charAt(0).toUpperCase() + lower.slice(1)
      : stripped;
  return normalized.length > 140 ? `${normalized.slice(0, 137).trim()}...` : normalized;
}

const ROLE_SALUTATIONS_ID: Record<TargetRole, { formal: string; casual: string }> = {
  ATASAN: { formal: "Yth. Bapak/Ibu,", casual: "Halo Pak/Bu," },
  KLIEN: { formal: "Yth. Bapak/Ibu,", casual: "Halo Pak/Bu," },
  REKAN: { formal: "Halo Rekan,", casual: "Halo," },
  HRD: { formal: "Yth. Tim HRD,", casual: "Halo Tim HRD," },
  BIROKRASI: { formal: "Yth. Bapak/Ibu Pimpinan,", casual: "Selamat pagi/siang Bapak/Ibu," },
};

const ROLE_SALUTATIONS_EN: Record<TargetRole, { formal: string; casual: string }> = {
  ATASAN: { formal: "Dear Manager,", casual: "Hi," },
  KLIEN: { formal: "Dear Client,", casual: "Hi," },
  REKAN: { formal: "Hello,", casual: "Hi," },
  HRD: { formal: "Dear HR Team,", casual: "Hi HR Team," },
  BIROKRASI: { formal: "Dear Sir/Madam,", casual: "Hello," },
};

const SUBJECTS_ID: Record<Topic, Record<ToneLevel, string>> = {
  SCOPE_REVISION: {
    1: "Penyesuaian Ruang Lingkup Pekerjaan",
    2: "Konfirmasi Batas Ruang Lingkup & Penyesuaian Tambahan",
    3: "Merujuk Kesepakatan Awal Ruang Lingkup Proyek",
    4: "Dokumentasi Tambahan Scope di Luar Kontrak Awal",
  },
  INVOICE_PAYMENT: {
    1: "Pengingat Ramah Pembayaran Invoice",
    2: "Tindak Lanjut Pembayaran Invoice Jatuh Tempo",
    3: "Konfirmasi Status Transfer Invoice Tertunda",
    4: "Kronologi & Pengingat Resmi Keterlambatan Pembayaran",
  },
  WEEKEND_OVERTIME: {
    1: "Penyesuaian Jadwal Pengerjaan di Hari Kerja",
    2: "Konfirmasi Ketersediaan di Luar Jam Kerja",
    3: "Konfirmasi Jam Operasional & Prioritas Hari Senin",
    4: "Catatan Penjadwalan Tugas di Luar Jam Kerja Resmi",
  },
  BLAME_CLARIFICATION: {
    1: "Klarifikasi Alur & Sinkronisasi Jadwal Tim",
    2: "Klarifikasi Kronologi Penerimaan Data & Jadwal",
    3: "Meluruskan Urutan Waktu Serah Terima Pekerjaan",
    4: "Klarifikasi Resmi & Jejak Waktu Ketergantungan Data",
  },
  COMPENSATION: {
    1: "Diskusi Evaluasi Beban Kerja & Penyesuaian Peran",
    2: "Pengajuan Peninjauan Kompensasi Sesuai Ruang Lingkup Baru",
    3: "Permintaan Evaluasi Kesesuaian Beban Kerja & Remunerasi",
    4: "Dokumentasi Penambahan Tanggung Jawab & Permintaan Review Resmi",
  },
  MEETING_DISRUPTION: {
    1: "Usulan Agenda Singkat Sebelum Rapat",
    2: "Konfirmasi Agenda & Penjadwalan Ulang Rapat",
    3: "Permintaan Konteks Tertulis Sebelum Menjadwalkan Panggilan",
    4: "Penyesuaian Jadwal Rapat Demi Menjaga Target Deliverable",
  },
  MISSED_DEADLINE: {
    1: "Sinkronisasi Status & Bantuan Penyelesaian Target",
    2: "Tindak Lanjut Keterlambatan & Batas Waktu Baru",
    3: "Pengingat Jadwal Deliverable yang Melewati Tenggat",
    4: "Catatan Resmi Keterlambatan & Dampaknya pada Linimasa",
  },
  RUDE_CUSTOMER: {
    1: "Pembaruan Penanganan Kendala Anda",
    2: "Klarifikasi Prosedur & Batasan Komunikasi Layanan",
    3: "Tindak Lanjut Sesuai Prosedur Layanan Resmi",
    4: "Dokumentasi Penanganan Keluhan & Standar Komunikasi",
  },
  GENERAL: {
    1: "Koordinasi & Penyelesaian Kendala Kerja",
    2: "Klarifikasi & Penetapan Batasan Pekerjaan",
    3: "Tindak Lanjut Sesuai Kesepakatan Kerja",
    4: "Dokumentasi Resmi & Klarifikasi Tanggung Jawab",
  },
};

const BODIES_ID: Record<Topic, Record<ToneLevel, string>> = {
  SCOPE_REVISION: {
    1: "Terima kasih atas masukan dan arahannya. Agar hasil tetap maksimal, permintaan tambahan ini berada di luar ruang lingkup awal yang kita sepakati. Bagaimana jika kita selesaikan dulu daftar pekerjaan utama, lalu kita atur penawaran terpisah untuk penyesuaian baru ini?",
    2: "Terima kasih atas masukannya. Meninjau kembali ruang lingkup yang kita sepakati di awal, penyesuaian ini masuk ke kategori penambahan fitur. Saya siap mengerjakannya segera setelah penyesuaian invoice dan termin sebelumnya terselesaikan.",
    3: "Terima kasih atas tambahan permintaannya. Sebagaimana tercantum pada kesepakatan awal kita sebelumnya, poin ini tidak termasuk dalam paket revisi yang disetujui. Mohon konfirmasi persetujuan biaya tambahan beserta penyelesaian tagihan berjalan agar pengerjaan bisa saya lanjutkan.",
    4: "Sebagai dokumentasi tertulis atas proyek ini: ruang lingkup awal telah disetujui dan diselesaikan sesuai daftar terlampir. Permintaan terbaru yang masuk tergolong penambahan di luar kontrak (change request). Pengerjaan tambahan baru akan dijadwalkan setelah persetujuan tertulis atas penyesuaian biaya dan pelunasan termin sebelumnya diterima.",
  },
  INVOICE_PAYMENT: {
    1: "Semoga kabar Bapak/Ibu baik. Saya ingin mengingatkan dengan hangat mengenai invoice sebelumnya yang sudah melewati tanggal jatuh tempo. Mohon bantuannya untuk mengabarkan perkiraan jadwal transfer agar administrasi dan penyerahan file final dapat segera saya rampungkan.",
    2: "Menindaklanjuti invoice yang telah melewati jatuh tempo, hingga hari ini pembayaran tersebut belum kami terima. Mohon konfirmasi tanggal pasti penyelesaian pembayaran. Penyerahan file master akan langsung saya lakukan begitu bukti transfer terverifikasi.",
    3: "Izin menindaklanjuti kembali pesan sebelumnya yang tampaknya terlewat. Mengingat invoice sudah melewati tenggat pembayaran cukup lama, mohon kepastian jadwal transfernya hari ini agar proses penyerahan aset final tidak tertahan lebih lanjut.",
    4: "Sebagai catatan resmi penagihan: invoice telah diterbitkan dan melewati tanggal jatuh tempo tanpa konfirmasi jadwal pelunasan hingga saat ini. Sesuai ketentuan kerja sama kita, penyerahan file master ditahan sementara sampai pembayaran lunas diterima. Mohon konfirmasi tertulis untuk tindak lanjut administrasi.",
  },
  WEEKEND_OVERTIME: {
    1: "Terima kasih atas informasinya. Saat ini saya sedang berada di luar jam kerja akhir pekan sehingga belum bisa langsung menanganinya. Saya akan memprioritaskan tugas ini di jam pertama hari Senin pagi agar hasilnya tetap rapi dan teliti.",
    2: "Terima kasih atas arahannya. Permintaan ini masuk di luar jam kerja akhir pekan, sehingga saya baru dapat mengerjakannya mulai hari Senin pukul 09.00. Jika ada bagian yang perlu diprioritaskan lebih dulu di hari Senin, mohon kabarkan agar saya sesuaikan urutannya.",
    3: "Terima kasih sudah mengabari di akhir pekan. Sesuai jam operasional kerja yang berlaku, saya akan langsung memproses permintaan ini pada hari kerja berikutnya di Senin pagi. Mohon konfirmasi apabila ada penyesuaian prioritas dari pekerjaan lain yang sedang berjalan.",
    4: "Sebagai catatan penjadwalan: permintaan diterima di luar jam kerja resmi (akhir pekan). Tanpa instruksi lembur tertulis dan penyesuaian tenggat untuk tugas utama lainnya, pengerjaan dijadwalkan mulai hari kerja berikutnya pukul 09.00 dengan estimasi selesai sesuai kapasitas normal.",
  },
  BLAME_CLARIFICATION: {
    1: "Izin meluruskan alur kerjanya agar kita semua melihat gambaran yang sama. Bahan yang saya perlukan baru diterima kemarin sore sehingga proses dari sisi saya baru bisa dimulai setelah itu. Mari kita fokus mempercepat penyelesaiannya bersama hari ini.",
    2: "Izin menyampaikan klarifikasi berdasarkan fakta linimasa. Data pendukung yang menjadi prasyarat pengerjaan baru saya terima kemarin sore. Dengan demikian, keterlambatan jadwal bukan berasal dari tahap pengerjaan saya. Saat ini proses tetap saya kebut sesuai urutan yang realistis.",
    3: "Sekadar meluruskan agar tidak terjadi salah paham di forum ini: sebagaimana tercatat pada riwayat pesan sebelumnya, bahan utama baru diserahkan kemarin sore. Proses dari sisi saya baru mungkin dimulai setelah data tersebut lengkap.",
    4: "Untuk keperluan dokumentasi kronologis tim: (1) Prasyarat data baru diterima pada sore hari kemarin sesuai stempel waktu pesan terlampir; (2) Pengerjaan dari sisi saya langsung dimulai segera setelah data masuk. Mohon evaluasi linimasa merujuk pada urutan serah terima tersebut agar pembagian tanggung jawab tercatat akurat.",
  },
  COMPENSATION: {
    1: "Saya sangat menghargai kepercayaan yang diberikan untuk menangani tambahan tanggung jawab sejak bulan lalu. Agar kontribusi saya tetap berkelanjutan, saya ingin mengajak berdiskusi mengenai penyesuaian beban kerja serta evaluasi kompensasi yang selaras dengan peran saat ini.",
    2: "Sejak bulan lalu, cakupan tanggung jawab saya bertambah signifikan untuk menutup peran yang kosong. Saya berkomitmen menjaga kualitas kerja, namun saya perlu mengajukan peninjauan ulang kompensasi dan pembagian beban kerja agar selaras dengan lingkup tanggung jawab aktual.",
    3: "Mengingat selama sebulan terakhir saya menjalankan ruang lingkup kerja yang melampaui deskripsi jabatan awal tanpa perubahan struktur tim, saya memohon jadwal diskusi resmi untuk membahas penyesuaian kompensasi atau redistribusi tugas yang proporsional.",
    4: "Sebagai catatan resmi untuk evaluasi HR: terhitung sejak bulan lalu saya menangani tambahan ruang lingkup operasional di luar deskripsi pekerjaan awal. Saya mengajukan jadwal review tertulis terkait penyesuaian kompensasi dan kejelasan batas tanggung jawab paling lambat pekan ini.",
  },
  MEETING_DISRUPTION: {
    1: "Terima kasih atas undangannya. Saat ini saya sedang fokus menyelesaikan target prioritas agar selesai tepat waktu. Boleh tolong bagikan poin agenda utamanya secara tertulis dulu? Jika cukup diselesaikan lewat pesan, kita bisa lebih menghemat waktu bersama.",
    2: "Saat ini saya tidak dapat menghadiri rapat mendadak karena sedang menyelesaikan pekerjaan utama sesuai tenggat. Mohon kirimkan agenda spesifik dan keputusan yang dibutuhkan secara tertulis, lalu kita jadwalkan slot waktu yang terencana jika memang perlu diskusi langsung.",
    3: "Terima kasih atas ajakan rapatnya. Agar pertemuan berjalan efektif dan tidak menghambat target utama hari ini, mohon lampirkan agenda dan pertanyaan intinya terlebih dahulu. Apabila cukup dibahas asinkron, saya siap menanggapi di utas ini.",
    4: "Sebagai catatan pengelolaan waktu kerja: rapat tanpa agenda tertulis berpotensi menggeser tenggat deliverable utama yang sudah dijadwalkan hari ini. Mohon kirimkan daftar agenda dan objektif rapat minimal 2 jam sebelumnya agar saya bisa menyesuaikan jadwal tanpa mengganggu komitmen prioritas.",
  },
  MISSED_DEADLINE: {
    1: "Halo, saya ingin memeriksa perkembangan bagian pekerjaan yang sebelumnya dijadwalkan selesai. Jika ada kendala teknis yang menghambat, silakan beri tahu supaya kita bisa mencari solusi bersama secepatnya.",
    2: "Mengacu pada jadwal yang sudah disepakati, deliverable ini telah melewati tenggat. Mohon berikan pembaruan status saat ini serta waktu penyelesaian pasti agar pekerjaan tim selanjutnya tidak ikut tertahan.",
    3: "Izin menindaklanjuti kembali tenggat yang sudah terlewat sesuai catatan kesepakatan kita sebelumnya. Mengingat tahap berikutnya sangat bergantung pada bagian ini, mohon kepastian jam penyerahannya hari ini.",
    4: "Sebagai catatan linimasa proyek: hingga saat ini deliverable yang dijadwalkan belum diterima sesuai kesepakatan awal. Keterlambatan ini berdampak langsung pada jadwal tahap berikutnya. Mohon konfirmasi tertulis terkait status aktual dan komitmen waktu serah terima terbaru.",
  },
  RUDE_CUSTOMER: {
    1: "Terima kasih telah menghubungi kami dan kami memahami ketidaknyamanan yang Anda alami. Kami siap membantu menyelesaikan kendala ini sesuai prosedur yang berlaku. Mohon bantuannya menjaga komunikasi tetap kondusif agar penanganan dapat berjalan cepat.",
    2: "Kami telah mencatat keluhan Anda dan sedang memprosesnya sesuai prosedur layanan. Kami berkomitmen membantu penyelesaiannya secara objektif, dan kami mohon komunikasi tetap disampaikan secara profesional agar tim kami dapat menindaklanjuti dengan efektif.",
    3: "Seluruh prosedur penanganan telah kami jalankan sesuai kebijakan layanan yang berlaku. Kami tetap terbuka membantu penyelesaian kendala Anda selama komunikasi berlangsung secara saling menghormati.",
    4: "Sebagai catatan resmi layanan pelanggan: kami siap memproses kendala Anda berdasarkan fakta transaksi dan ketentuan yang berlaku. Apabila komunikasi terus mengandung kata-kata yang tidak pantas, percakapan akan kami alihkan ke jalur tertulis resmi melalui email layanan pelanggan.",
  },
  GENERAL: {
    1: "Terima kasih atas komunikasinya. Saya ingin menyampaikan beberapa catatan terkait situasi yang sedang berjalan agar kita bisa menyelaraskan ekspektasi dan menemukan jalan keluar terbaik bersama.",
    2: "Saya ingin menyampaikan posisi saya secara objektif terkait hal ini agar alur kerja tetap jelas dan sesuai kesepakatan bersama.",
    3: "Sekadar mengingatkan kembali komitmen dan alur kerja yang telah kita sepakati sebelumnya, agar pelaksanaan ke depannya dapat berjalan lebih tertib.",
    4: "Sebagai dokumentasi tertulis untuk kejelasan tanggung jawab bersama, berikut catatan resmi mengenai situasi kerja yang sedang berlangsung agar dapat ditindaklanjuti secara terukur.",
  },
};

const BODIES_EN: Record<Topic, Record<ToneLevel, string>> = {
  SCOPE_REVISION: {
    1: "Thank you for the feedback. To maintain quality, these additional requests fall outside our initial agreed scope. Let us wrap up the primary deliverables first, and I would be glad to share a separate quote for the extra items.",
    2: "Thank you for the notes. Reviewing our initial agreement, these requests qualify as out-of-scope additions. I am ready to proceed once the scope adjustment and outstanding invoice are settled.",
    3: "Per our signed scope agreement, these additional items are outside the included revision rounds. Please confirm approval of the addendum fee and settlement of the current invoice so I can schedule the work.",
    4: "For project records: the original scope has been delivered as agreed. The newly requested changes constitute a formal change request outside the contract. Work on additional items will begin only upon written fee approval and payment of the prior milestone.",
  },
  INVOICE_PAYMENT: {
    1: "Hope you are doing well. This is a friendly reminder regarding our overdue invoice. Could you share an expected transfer date so I can wrap up administration and send over the final files?",
    2: "Following up on the overdue invoice, payment has not yet been received. Please confirm the exact settlement date. Final master files will be released immediately upon payment confirmation.",
    3: "Following up on my previous note in case it was missed. As the invoice is now significantly past due, please confirm today's transfer status so final asset handover is not delayed further.",
    4: "For formal billing records: the invoice remains unpaid past its due date without a confirmed payment schedule. In accordance with our terms, master file delivery is paused until full settlement is received.",
  },
  WEEKEND_OVERTIME: {
    1: "Thanks for flagging this. I am currently offline for the weekend and will prioritize this first thing Monday morning so it gets proper attention.",
    2: "Thanks for the update. Since this request arrived outside working hours, I will begin working on it Monday at 9:00 AM. Please let me know if any existing Monday priorities should be shifted.",
    3: "Noted on the weekend message. In line with standard working hours, I will address this on the next business day starting Monday morning.",
    4: "For scheduling clarity: this request was received outside official working hours. Absent written overtime authorization and reprioritization of existing deliverables, work will commence Monday at 9:00 AM.",
  },
  BLAME_CLARIFICATION: {
    1: "I would like to align on the timeline so we have the same view. The required inputs arrived yesterday afternoon, so my part could only begin afterward. Let us focus on getting this across the line together.",
    2: "To clarify based on the actual timeline: the prerequisite data was delivered yesterday afternoon, meaning the delay did not originate from my stage. Work is actively underway now.",
    3: "Just to clarify for the group: as shown in the earlier message timestamps, the required input was only handed over yesterday afternoon, which set the earliest possible start time for my part.",
    4: "For accurate project documentation: (1) Prerequisite input was received yesterday afternoon per attached timestamps; (2) Execution from my side started immediately upon receipt. Please reflect this sequence in timeline reviews.",
  },
  COMPENSATION: {
    1: "I appreciate the trust placed in me with the expanded responsibilities over the past month. I would like to schedule a conversation to align on workload balance and compensation review.",
    2: "Over the past month, my scope has expanded significantly to cover additional responsibilities. I remain committed to strong delivery and would like to formally request a compensation and workload review.",
    3: "Given that my current workload consistently exceeds my original role scope without staffing changes, I would appreciate scheduling a formal review to align compensation or redistribute tasks.",
    4: "For HR documentation: since last month I have assumed operational responsibilities beyond my original job description. I am requesting a written review of role scope and compensation alignment this week.",
  },
  MEETING_DISRUPTION: {
    1: "Thanks for the invite. I am currently focused on a deadline-sensitive task. Could you share the key agenda points in writing first in case we can resolve this faster asynchronously?",
    2: "I cannot join an unscheduled call right now due to active deadline commitments. Please share the specific agenda and decisions needed so we can handle this asynchronously or book a planned slot.",
    3: "To keep discussions effective and protect today's deliverables, please share the written agenda and core questions first. Happy to respond directly in this thread if a call is not required.",
    4: "For time-management clarity: ad-hoc meetings without written agendas risk delaying today's committed deliverables. Please circulate an agenda in advance so I can plan around priority work.",
  },
  MISSED_DEADLINE: {
    1: "Checking in on the deliverable scheduled earlier. Please let me know if any blockers came up so we can resolve them quickly together.",
    2: "Per our agreed schedule, this deliverable is past due. Please share the current status and a firm completion time so downstream work is not further impacted.",
    3: "Following up on the missed deadline noted in our previous agreement. Since the next phase depends on this handoff, please confirm the delivery time today.",
    4: "For project timeline records: the scheduled deliverable has not been received by the agreed deadline, impacting downstream milestones. Please provide written confirmation of current status and revised commitment.",
  },
  RUDE_CUSTOMER: {
    1: "Thank you for reaching out, and we understand your frustration. We are ready to resolve this according to policy and kindly ask that we keep communication constructive so we can help faster.",
    2: "We have logged your concern and are processing it per our service guidelines. We are committed to resolving this objectively and ask that communication remain respectful.",
    3: "All handling steps are being followed strictly per our policy. We remain ready to assist as long as communication remains mutually respectful.",
    4: "For service documentation: we will continue handling your case based on verified transaction records and policy. If abusive language persists, communication will be moved strictly to formal written email support.",
  },
  GENERAL: {
    1: "Thank you for reaching out. I would like to share a few constructive notes regarding the current situation so we can align expectations and resolve this smoothly.",
    2: "I would like to clarify my position objectively on this matter so responsibilities and next steps remain clear.",
    3: "As a reminder of the workflow we previously agreed upon, please ensure the next steps align with those commitments.",
    4: "For written clarity and accountability, please note the formal summary of this situation so we can document and resolve next steps accurately.",
  },
};

function computeMetadata(
  toneLevel: ToneLevel,
  role: TargetRole,
  language: Language
): { hrSafetyScore: number; hrSafetyNote: string; strategyNote: string } {
  const roleLabel =
    role === "ATASAN"
      ? "atasan"
      : role === "KLIEN"
        ? "klien"
        : role === "HRD"
          ? "HRD"
          : role === "BIROKRASI"
            ? "instansi"
            : "rekan kerja";

  if (language === "EN") {
    const map: Record<ToneLevel, { score: number; hr: string; strategy: string }> = {
      1: {
        score: 98,
        hr: "High HR safety. Collaborative phrasing de-escalates tension without assigning blame.",
        strategy: "Preserves long-term trust while steering the conversation back to a practical next step.",
      },
      2: {
        score: 95,
        hr: "Professionally safe. Anchors boundaries to facts and prior agreements without emotional language.",
        strategy: "Shifts the discussion from emotion to objective commitments so your leverage stays intact.",
      },
      3: {
        score: 86,
        hr: "Safe on paper, sharp in subtext. Uses polite corporate phrasing to highlight missed commitments.",
        strategy: "Prompts the recipient to recognize the gap on their own without triggering an open argument.",
      },
      4: {
        score: 92,
        hr: "Audit-ready formal tone. Chronological structure protects your position if escalated.",
        strategy: "Creates an unambiguous written trail documenting timestamps, scope, and ownership.",
      },
    };
    const m = map[toneLevel];
    return { hrSafetyScore: m.score, hrSafetyNote: m.hr, strategyNote: m.strategy };
  }

  const mapId: Record<ToneLevel, { score: number; hr: string; strategy: string }> = {
    1: {
      score: 98,
      hr: `Sangat aman secara HR untuk ${roleLabel}. Bahasa kolaboratif meredam konflik tanpa menyerang personal.`,
      strategy: "Menjaga hubungan tetap hangat sambil mengarahkan lawan bicara ke solusi yang terukur.",
    },
    2: {
      score: 96,
      hr: `Aman secara profesional untuk ${roleLabel}. Berfokus pada fakta dan kesepakatan kerja tanpa nada emosional.`,
      strategy: "Mengalihkan fokus dari perdebatan emosi ke syarat kerja objektif agar posisi tawarmu tetap kuat.",
    },
    3: {
      score: 86,
      hr: "Aman di atas kertas meski bernada tajam secara tersirat. Tidak melanggar etika komunikasi tertulis.",
      strategy: "Membuat lawan bicara sadar letak kelalaiannya lewat pengingat sopan berbasis riwayat kerja.",
    },
    4: {
      score: 93,
      hr: "Aman untuk eskalasi dan dokumentasi HR. Struktur kronologis jelas tanpa serangan pribadi.",
      strategy: "Menciptakan jejak tertulis yang kuat jika suatu saat diperlukan sebagai bukti pertanggungjawaban.",
    },
  };
  const m = mapId[toneLevel];
  return { hrSafetyScore: m.score, hrSafetyNote: m.hr, strategyNote: m.strategy };
}

export function translateLocally(req: TranslateRequest): TranslationOutput {
  const censoredInput = censorSensitiveData(req.inputText);
  if (checkSafety(req.inputText)) {
    return {
      translatedText: "",
      censoredInput,
      hrSafetyScore: 0,
      hrSafetyNote: "",
      strategyNote: "",
      flaggedUnsafe: true,
      engine: "local",
    };
  }

  const topic = detectTopic(req.inputText.toLowerCase());
  const baseBody =
    req.language === "EN"
      ? BODIES_EN[topic][req.toneLevel]
      : BODIES_ID[topic][req.toneLevel];

  let body = baseBody;
  if (topic === "GENERAL") {
    const substance = cleanSubstance(req.inputText);
    body =
      req.language === "EN"
        ? `${baseBody} Specifically regarding this point: "${substance}". Please let me know the confirmed next step so we can proceed smoothly.`
        : `${baseBody} Secara khusus terkait poin berikut: "${substance}". Mohon konfirmasi langkah tindak lanjutnya agar pekerjaan dapat berjalan rapi.`;
  }

  const salutations = req.language === "EN" ? ROLE_SALUTATIONS_EN : ROLE_SALUTATIONS_ID;
  const salutation =
    req.channel === "EMAIL" || req.toneLevel === 4
      ? salutations[req.targetRole].formal
      : salutations[req.targetRole].casual;

  let formatted = body;
  if (req.channel === "EMAIL") {
    const subject =
      req.language === "EN"
        ? `Re: ${SUBJECTS_ID[topic][req.toneLevel]}`
        : `Subjek: ${SUBJECTS_ID[topic][req.toneLevel]}`;
    const closing =
      req.language === "EN"
        ? req.toneLevel === 1
          ? "Best regards,"
          : "Regards,"
        : req.toneLevel === 1
          ? "Terima kasih banyak atas kerja samanya.\n\nSalam hangat,"
          : "Terima kasih atas perhatian dan kerja samanya.\n\nHormat saya,";
    formatted = `${subject}\n\n${salutation}\n\n${body}\n\n${closing}`;
  } else if (req.channel === "WHATSAPP") {
    const closing =
      req.language === "EN"
        ? "Thank you."
        : req.toneLevel === 1
          ? "Terima kasih banyak sebelumnya."
          : "Terima kasih.";
    formatted = `${salutation}\n\n${body}\n\n${closing}`;
  } else {
    // SLACK / Teams: concise thread-ready format
    formatted = `${salutation} ${body}`;
  }

  const meta = computeMetadata(req.toneLevel, req.targetRole, req.language);
  return {
    translatedText: formatted,
    censoredInput,
    hrSafetyScore: meta.hrSafetyScore,
    hrSafetyNote: meta.hrSafetyNote,
    strategyNote: meta.strategyNote,
    flaggedUnsafe: false,
    engine: "local",
  };
}

function buildSystemPrompt(req: TranslateRequest): string {
  const toneGuide: Record<ToneLevel, string> = {
    1: "Level 1 Diplomatis: hangat, apresiatif, meredam konflik, fokus solusi bersama.",
    2: "Level 2 Tegas Profesional: objektif, ringkas, merujuk fakta/kesepakatan, menetapkan batasan kerja jelas.",
    3: "Level 3 Pasif-Agresif Korporat: sangat sopan di permukaan, menggunakan pengingat halus berbasis fakta/lampiran agar lawan bicara sadar kelalaiannya tanpa serangan terbuka.",
    4: "Level 4 CC Atasan (Paper Trail): formal, kronologis, menyebut ruang lingkup dan tanggung jawab eksplisit untuk dokumentasi tertulis.",
  };

  return [
    "Kamu adalah asisten komunikasi korporat SopanDikit.",
    "Ubah luapan amarah kerja menjadi balasan korporat yang natural, rapi, dan tidak kaku.",
    `Target penerima: ${req.targetRole}. Kanal: ${req.channel}. Bahasa output: ${req.language === "EN" ? "English" : "Bahasa Indonesia"}.`,
    toneGuide[req.toneLevel],
    "Aturan wajib:",
    "1. Jangan pernah gunakan karakter em dash (—). Gunakan koma, titik, atau titik dua.",
    "2. Jika input mengandung ancaman kekerasan fisik nyata, ujaran kebencian berat berbasis SARA, doxxing, atau pemerasan ilegal, set flaggedUnsafe=true.",
    "3. Pada censoredInput, ganti nama orang, nama perusahaan, nominal uang, nomor HP, rekening, dan email menjadi [NAMA], [PERUSAHAAN], [NOMINAL], [NO_HP], [REKENING], atau [EMAIL].",
    '4. Kembalikan HANYA JSON valid dengan field: {"translatedText":string,"censoredInput":string,"hrSafetyScore":number,"hrSafetyNote":string,"strategyNote":string,"flaggedUnsafe":boolean}.',
  ].join("\n");
}

async function callGemini(req: TranslateRequest, apiKey: string): Promise<TranslationOutput> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt(req) }] },
        contents: [{ role: "user", parts: [{ text: req.inputText }] }],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 500,
          temperature: 0.4,
        },
      }),
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return parseLlmJson(text, req.inputText);
}

async function callOpenAI(req: TranslateRequest, apiKey: string): Promise<TranslationOutput> {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: 500,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt(req) },
        { role: "user", content: req.inputText },
      ],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty OpenAI response");
  return parseLlmJson(text, req.inputText);
}

function parseLlmJson(raw: string, originalInput: string): TranslationOutput {
  const parsed = JSON.parse(raw) as Partial<TranslationOutput>;
  const stripEmDash = (s: string) => s.replace(/\s*—\s*/g, ", ").trim();
  const flaggedUnsafe = Boolean(parsed.flaggedUnsafe);
  const score =
    typeof parsed.hrSafetyScore === "number"
      ? Math.max(0, Math.min(100, Math.round(parsed.hrSafetyScore)))
      : 90;

  return {
    translatedText: stripEmDash(String(parsed.translatedText || "")),
    censoredInput: stripEmDash(
      String(parsed.censoredInput || censorSensitiveData(originalInput))
    ),
    hrSafetyScore: score,
    hrSafetyNote: stripEmDash(String(parsed.hrSafetyNote || "")),
    strategyNote: stripEmDash(String(parsed.strategyNote || "")),
    flaggedUnsafe,
    engine: "ai",
  };
}

export async function translateMessage(req: TranslateRequest): Promise<TranslationOutput> {
  // Always run fast deterministic guardrail first so unsafe inputs never leave the server
  if (checkSafety(req.inputText)) {
    return {
      translatedText: "",
      censoredInput: censorSensitiveData(req.inputText),
      hrSafetyScore: 0,
      hrSafetyNote: "",
      strategyNote: "",
      flaggedUnsafe: true,
      engine: "local",
    };
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    return callGemini(req, geminiKey);
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return callOpenAI(req, openaiKey);
  }

  // shortcut: local deterministic engine runs when no GEMINI_API_KEY/OPENAI_API_KEY is configured, upgrade by adding an API key to .env.local
  return translateLocally(req);
}
