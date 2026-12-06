# Product Requirements Document (PRD)
## Rage-to-Corporate Translator (Codename: **SopanDikit**)

| Atribut | Detail |
| :--- | :--- |
| **Versi Dokumen** | 1.0 (MVP Blueprint) |
| **Tanggal** | Desember 2026 |
| **Target Platform** | Web App (Responsive Desktop & Mobile), Fase 2: Chrome Extension |
| **Bahasa Utama** | Bahasa Indonesia (Korporat & Kasual Kerja), dukungan sekunder Bahasa Inggris |
| **Arsitektur Inti** | Next.js (App Router), TypeScript, Tailwind CSS, Prisma + Supabase (PostgreSQL), AI LLM API |

---

## 1. Ringkasan Eksekutif & Visi Produk

### 1.1 Pernyataan Masalah
Pekerja kantoran, *freelancer*, dan admin layanan pelanggan sering menghadapi situasi kerja yang memicu emosi tinggi (revisi klien tanpa batas, rekan kerja lalai, rapat mendadak di luar jam kerja, atau tagihan macet). Menulis balasan yang tetap profesional saat sedang marah menguras energi mental. Menggunakan *chatbot* AI umum untuk tugas ini membutuhkan proses *prompting* berulang, hasil bahasanya sering terasa kaku/terjemahan mesin, dan tidak memberi ruang pelampiasan emosional yang aman.

### 1.2 Solusi & Proposisi Nilai
**SopanDikit** adalah aplikasi web utilitas berbasis AI yang mengubah luapan amarah mentah menjadi balasan bahasa korporat yang rapi, strategis, dan aman secara HR dalam satu klik tanpa perlu menulis *prompt*. Produk ini menggabungkan dua nilai utama:
1. **Katarsis Emosional:** Antarmuka interaktif yang memvalidasi rasa kesal pengguna secara privat.
2. **Utilitas Komunikasi Taktis:** Output bahasa Indonesia korporat modern dengan kontrol tingkat ketajaman dan jaminan privasi *Zero-Log*.

### 1.3 Target Pengguna (User Personas)
* **Karyawan Korporat & Startup (22–35 tahun):** Butuh menjaga citra profesional di email, Slack, atau WhatsApp grup kantor sambil tetap menetapkan batasan (*boundaries*) dan jejak tertulis (*paper trail*).
* **Freelancer & Agensi Kreatif:** Sering berhadapan dengan *scope creep*, klien yang memaksa revisi di luar kontrak, dan keterlambatan pembayaran *invoice*.
* **Admin & Customer Service:** Membutuhkan balasan cepat, dingin, dan terukur untuk menghadapi pelanggan yang kasar tanpa terpancing emosi.

---

## 2. Lingkup Fitur (Scope & Prioritization)

### 2.1 Fase 1 — MVP (P0: Wajib Rilis)
* **Instant Single-Screen Workspace:** Pengguna langsung masuk ke ruang kerja tanpa wajib login (*zero-friction*).
* **Rage Box & Live Rage Meter:** Kolom input dengan indikator intensitas amarah secara *real-time* di sisi klien (berdasarkan kecepatan mengetik, rasio huruf kapital, dan tanda seru).
* **Kontrol Konfigurasi 3-Klik:**
  * **Penerima:** Atasan, Klien, Rekan Kerja, HRD, Instansi/Birokrasi.
  * **Kanal:** Email Formal, WhatsApp Kerja, Slack/Teams.
  * **Slider Ketajaman (4 Level):** Diplomatis, Tegas Profesional, Pasif-Agresif Korporat, *Paper Trail* ("CC Atasan").
* **Animasi Katarsis:** Efek visual singkat (teks hancur/terbakar halus) saat proses terjemahan berjalan menuju hasil yang bersih dan dingin.
* **Output Taktis + Analisis:**
  * Teks hasil terjemahan siap salin (*one-click copy*).
  * **Skor Aman HR (0–100%)** beserta alasan singkat.
  * **Catatan Strategi:** Penjelasan 1 kalimat mengenai efek psikologis dari balasan tersebut.
* **Shareable Before/After Card Generator:** Tombol ekspor gambar rasio 1:1 dan 9:16 untuk dibagikan ke X, Threads, atau TikTok, dilengkapi **sensor otomatis** terhadap nama orang, merek, nominal uang, dan nomor telepon.
* **Jaminan Privasi Zero-Log:** Teks mentah dan hasil terjemahan tidak pernah disimpan di database permanen.
* **Kuota Harian Guest:** Pembatasan 5–10 terjemahan per hari berbasis IP + *HTTP-only cookie* tanpa akun.

### 2.2 Fase 2 — Growth & Monetisasi (P1)
* **Upload Screenshot Chat (Vision AI):** Pengguna mengunggah tangkapan layar WhatsApp/email klien dan cukup mengetik instruksi singkat (contoh: *"tolak revisi ini"*).
* **Preset Skenario Kerja:** Template cepat siap pakai (*Tagih Invoice Telat*, *Tolak Kerja Weekend*, *Klarifikasi Bukan Salah Saya*, *Minta Kenaikan Gaji*).
* **Akun Pengguna & Sistem Kredit (Pay-as-You-Go / Pro):** Autentikasi Google/Email untuk menambah kuota harian, menyimpan preferensi nada, dan membuka fitur analisis gambar.

### 2.3 Fase 3 — Retensi Utama (P2)
* **Browser Extension (Chrome/Edge):** Integrasi tombol langsung di kotak balas Gmail, WhatsApp Web, dan Slack untuk mengubah teks di tempat tanpa berpindah tab.

---

## 3. Alur Pengguna (Core User Flow)

1. **Masuk ke Halaman Utama (`/`):** Pengguna langsung melihat dual-panel (*Rage Box* di kiri/atas, *Corporate Output* di kanan/bawah) dan indikator status *Zero-Log Privacy*.
2. **Meluapkan Emosi:** Pengguna mengetik kekesalan. *Rage Meter* bereaksi secara dinamis (warna dan label berubah dari *Kesal Ringan* hingga *Siap Resign*).
3. **Memilih Konteks:** Pengguna menekan *chip* Penerima, Kanal, dan menggeser *Slider Ketajaman* (default: Rekan Kerja, WhatsApp Kerja, Level 2).
4. **Eksekusi Terjemahan:** Pengguna menekan tombol **"Dinginkan & Terjemahkan"**. Animasi katarsis berjalan sementara API memproses permintaan.
5. **Tindakan Lanjutan:**
   * Klik **Salin Teks** untuk langsung dipakai kerja.
   * Klik **Ubah Level** (regenerasi cepat ke level lebih halus atau lebih tajam).
   * Klik **Buat Kartu Viral** untuk mengunduh gambar *Before/After* yang sudah disensor otomatis.
6. **Konversi Kuota Habis:** Jika kuota gratis harian mencapai 0, modal persuasif muncul menawarkan login akun gratis (bonus kuota) atau pembelian paket kredit via QRIS.

---

## 4. Spesifikasi Fungsional & Aturan Bisnis

### 4.1 Heuristik Rage Meter (Client-Side Only)
Untuk menjaga latensi nol dan biaya API tetap hemat, *Rage Meter* dihitung murni di browser menggunakan skor 0–100:
* **Rasio Caps Lock:** Persentase huruf kapital menyumbang hingga 35 poin.
* **Tanda Baca Emosional:** Kemunculan tanda seru (`!`), tanda tanya berulang (`???`), atau elipsis agresif menyumbang hingga 25 poin.
* **Kecepatan Ketik (WPM burst):** Lonjakan kecepatan ketik sesaat menyumbang hingga 15 poin.
* **Kamus Kata Emosional Lokal:** Pencocokan lokal terhadap daftar kata umpatan/keluhan kerja umum menyumbang hingga 25 poin.

### 4.2 Matriks 4 Level Ketajaman Bahasa

| Level | Nama Mode | Karakteristik Bahasa | Tujuan Komunikasi |
| :--- | :--- | :--- | :--- |
| **1** | **Diplomatis** | Hangat, apresiatif, fokus solusi bersama | Meredam konflik dan menjaga hubungan jangka panjang |
| **2** | **Tegas Profesional** | Objektif, ringkas, merujuk fakta/kesepakatan | Menetapkan batasan kerja dan ruang lingkup (*boundaries*) |
| **3** | **Pasif-Agresif Korporat** | Sangat sopan di permukaan, menggunakan frasa pengingat halus (*"Sebagaimana terlampir..."*) | Membuat lawan bicara sadar kesalahannya tanpa serangan langsung |
| **4** | **CC Atasan (Paper Trail)** | Formal, kronologis, mencantumkan waktu dan tanggung jawab eksplisit | Menciptakan dokumentasi tertulis yang kuat untuk perlindungan diri |

### 4.3 Kebijakan Zero-Log & Moderasi Konten (Guardrails)
* **Zero-Log Policy:** Payload `inputText` dan `translatedText` dilarang ditulis ke tabel database, file log server, maupun layanan *error tracking* (seperti Sentry). Hanya metadata anonim (`targetRole`, `channel`, `level`, `latencyMs`, `status`) yang boleh dicatat untuk analitik produk.
* **Safety Guardrails:** Sistem harus menolak permintaan yang mengandung ancaman kekerasan fisik nyata, ujaran kebencian berat berbasis SARA, doxxing data sensitif pihak ketiga, atau pemerasan ilegal. Jika terdeteksi, API mengembalikan status `422` dengan pesan netral yang mengarahkan pengguna untuk menenangkan diri.
* **Auto-Censor untuk Share Card:** AI menghasilkan versi `censoredInput` di mana nama orang, nama perusahaan, nomor rekening, dan nomor HP otomatis diganti menjadi `[NAMA]`, `[PERUSAHAAN]`, atau `[SENSOR]`.

---

## 5. Arsitektur Teknis & Tech Stack

### 5.1 Pemilihan Stack
* **Frontend & Full-Stack Framework:** Next.js 15+ (App Router, Server Actions / Route Handlers) dengan TypeScript.
* **Styling & Animasi:** Tailwind CSS, Lucide Icons, dan Framer Motion (untuk transisi katarsis dan *Rage Meter*).
* **Validasi Data:** Zod (validasi input API dan skema *structured output* dari LLM).
* **AI Orchestration:** Vercel AI SDK dengan model kelas cepat dan hemat biaya (seperti Gemini Flash atau GPT-4o-mini) menggunakan mode *Structured JSON Output*.
* **Database & Auth:** Supabase (PostgreSQL + Supabase Auth) dikelola melalui Prisma ORM.
* **Rate Limiting:** Upstash Redis (sliding window per IP dan *session token*) untuk menangani batas kuota *guest* dengan latensi rendah.
* **Image Generation (Share Card):** `@vercel/og` (Satori) atau `html-to-image` di sisi klien agar rendering kartu cepat tanpa membebani server.
* **Pembayaran (Fase 2):** Midtrans / Xendit / Mayar (mendukung QRIS dan e-wallet lokal).

### 5.2 Alur Data Permintaan Terjemahan
1. Browser mengirim `POST /api/translate` berisi teks mentah dan parameter pilihan.
2. Middleware memeriksa rate limit di Redis (untuk *guest*) atau sisa kredit di PostgreSQL (untuk pengguna terautentikasi).
3. Validasi payload via Zod (panjang teks minimal 5 karakter, maksimal 1.500 karakter).
4. Route Handler memanggil LLM API dengan *System Prompt* terkalibrasi bahasa Indonesia + *few-shot examples* per level.
5. LLM mengembalikan objek JSON terstruktur (`translatedText`, `hrSafetyScore`, `hrSafetyNote`, `strategyNote`, `censoredInput`, `flaggedUnsafe`).
6. Server mencatat *telemetry* anonim tanpa isi teks, mengurangi kuota, dan mengembalikan respons JSON ke klien.

---

## 6. Skema Database (Prisma / PostgreSQL)

Skema berikut dirancang ketat mengikuti prinsip **Zero-Log**—tidak ada kolom untuk menyimpan teks curhatan pengguna.

~~~prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum PlanTier {
  FREE
  CREDIT_PACK
  PRO_MONTHLY
}

enum TransactionStatus {
  PENDING
  PAID
  FAILED
  EXPIRED
}

model User {
  id            String              @id @default(uuid())
  email         String              @unique
  name          String?
  planTier      PlanTier            @default(FREE)
  creditBalance Int                 @default(15)
  dailyFreeUsed Int                 @default(0)
  lastResetAt   DateTime            @default(now())
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt

  presets       SavedPreset[]
  transactions  CreditTransaction[]
  usageMetrics  UsageMetric[]
}

model SavedPreset {
  id          String   @id @default(uuid())
  userId      String
  title       String   // Contoh: "Klien Revisi Galak"
  targetRole  String   // ATASAN | KLIEN | REKAN | HRD | BIROKRASI
  channel     String   // EMAIL | WHATSAPP | SLACK
  toneLevel   Int      // 1..4
  language    String   @default("ID")
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model UsageMetric {
  id           String   @id @default(uuid())
  userId       String?  // Null jika pengguna guest
  sessionHash  String?  // Hash anonim untuk menghitung repeat guest
  targetRole   String
  channel      String
  toneLevel    Int
  inputType    String   @default("TEXT") // TEXT | SCREENSHOT
  hrScore      Int?
  latencyMs    Int
  copiedOutput Boolean  @default(false)
  sharedCard   Boolean  @default(false)
  createdAt    DateTime @default(now())

  user         User?    @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([createdAt])
  @@index([targetRole, toneLevel])
}

model CreditTransaction {
  id             String            @id @default(uuid())
  userId         String
  externalOrderId String           @unique
  packageName    String            // Contoh: "50 Kredit", "Pro Bulanan"
  creditsAdded   Int
  amountIdr      Int
  status         TransactionStatus @default(PENDING)
  paidAt         DateTime?
  createdAt      DateTime          @default(now())

  user           User              @relation(fields: [userId], references: [id], onDelete: Cascade)
}
~~~

---

## 7. Kontrak API (API Endpoints)

### 7.1 `POST /api/translate`
Menerjemahkan teks amarah menjadi balasan korporat terstruktur.

**Request Body:**
~~~json
{
  "inputText": "Revisi mulu gak kelar-kelar, ini udah di luar kesepakatan awal woy, bayar dulu baru gue kerjain!",
  "targetRole": "KLIEN",
  "channel": "WHATSAPP",
  "toneLevel": 2,
  "language": "ID"
}
~~~

**Response `200 OK`:**
~~~json
{
  "requestId": "req_9f8a7b6c",
  "translatedText": "Terima kasih atas masukannya. Meninjau kembali ruang lingkup yang kita sepakati di awal, penyesuaian ini masuk ke kategori penambahan fitur. Saya siap mengerjakannya segera setelah penyesuaian invoice dan termin sebelumnya terselesaikan.",
  "censoredInput": "Revisi mulu gak kelar-kelar, ini udah di luar kesepakatan awal woy, bayar dulu baru gue kerjain!",
  "hrSafetyScore": 97,
  "hrSafetyNote": "Aman secara profesional. Fokus pada kesepakatan kontrak tanpa kata bernada menyerang.",
  "strategyNote": "Mengalihkan fokus dari perdebatan emosional ke syarat administratif agar posisi tawar tetap kuat.",
  "remainingQuota": 4
}
~~~

**Kode Error Utama:**
* `400 Bad Request`: Payload tidak valid atau teks terlalu panjang/pendek.
* `422 Unprocessable Entity`: Input melanggar *safety guardrails* (ancaman kekerasan/ujaran kebencian berat).
* `429 Too Many Requests`: Kuota harian habis (mengembalikan waktu reset kuota).
* `503 Service Unavailable`: Gagal terhubung ke penyedia AI.

### 7.2 `GET /api/quota`
Mengembalikan sisa kuota harian untuk *guest* atau saldo kredit untuk pengguna login agar UI bisa menampilkan indikator secara akurat sebelum submit.

### 7.3 `POST /api/metrics/event`
Mencatat aksi non-PII (`copiedOutput` atau `sharedCard`) berdasarkan `requestId` untuk mengukur tingkat kepuasan terhadap hasil terjemahan.

### 7.4 `POST /api/translate-image` *(Fase 2 - P1)*
Menerima `multipart/form-data` berisi gambar tangkapan layar (maksimal 4 MB, format PNG/JPG/WebP) + instruksi singkat, memprosesnya secara *in-memory* tanpa menyimpan file ke *object storage*, lalu mengembalikan struktur JSON yang sama dengan `/api/translate`.

---

## 8. Panduan UI/UX & Struktur Halaman

### 8.1 Struktur Rute Halaman
* `/` — **Workspace Utama:** Langsung dapat digunakan dalam 3 detik. Memuat *Rage Box*, tombol konfigurasi cepat, tombol eksekusi, panel hasil, dan *badge* "100% Zero-Log — Curhatanmu Tidak Disimpan".
* `/presets` — **Perpustakaan Skenario:** Daftar skenario kerja populer yang sekali klik langsung mengisi contoh konteks dan pengaturan ideal.
* `/pricing` — **Paket Kredit & Pro:** Perbandingan jelas antara Gratis, Paket Kredit QRIS, dan rencana Ekstensi Browser.
* `/privacy` — **Transparansi Zero-Log:** Penjelasan teknis singkat dan lugas mengenai cara data diproses di memori lalu dibuang.

### 8.2 Arah Visual (Design System)
Mengusung konsep **"Dualitas Emosi"**:
* **Panel Input (Sisi Wrath):** Latar gelap arang (*charcoal*), tipografi ekspresif, aksen merah menyala yang intensitasnya mengikuti skor *Rage Meter*.
* **Panel Output (Sisi Corporate):** Latar putih bersih / abu-abu dingin (*slate*), tipografi sans-serif presisi, aksen biru korporat/hijau aman HR.
* **Kontras ini** secara psikologis mempertegas transformasi dari kekacauan emosional menjadi ketenangan profesional—sekaligus membuat tangkapan layar aplikasi ini langsung mudah dikenali di media sosial.

---

## 9. Non-Functional Requirements (NFR)

* **Performa & Latensi:** Waktu respons total API terjemahan target di bawah 2,5 detik (P95 di bawah 4 detik). Mendukung *streaming* atau animasi katarsis terkontrol agar waktu tunggu terasa mulus.
* **Keamanan:** Proteksi CSRF, sanitasi teks keluaran terhadap XSS, rate limiting ketat per IP untuk mencegah penyalahgunaan kuota API LLM (*billing drain*), dan pemisahan API key khusus di lingkungan server.
* **Skalabilitas Biaya:** Panjang input dibatasi maksimal 1.500 karakter dan *max output tokens* dibatasi 500 token agar biaya per permintaan tetap terjaga sangat rendah.
* **SEO & OpenGraph:** Metadata halaman dinamis dengan kata kunci pencarian relevan (contoh: *"cara menolak revisi klien sopan"*, *"bahasa email profesional menolak lembur"*).

---

## 10. Metrik Keberhasilan (KPIs)

| Kategori | Metrik | Target MVP (30 Hari Pertama) |
| :--- | :--- | :--- |
| **Aktivasi** | Persentase pengunjung yang melakukan minimal 1 terjemahan | Lebih dari 45% |
| **Kualitas Output** | *Copy Rate* (persentase hasil yang diklik tombol salinnya) | Lebih dari 60% |
| **Viralitas (K-Factor)** | *Share Card Download Rate* per sesi sukses | Minimal 12% |
| **Retensi** | Pengguna kembali dalam 7 hari (*7-Day Retention*) | Minimal 20% |
| **Efisiensi Biaya** | Rata-rata biaya API AI per 1.000 terjemahan | Di bawah Rp15.000 |

---

## 11. Rencana Implementasi Bertahap (4-Week Sprint)

### Minggu 1: Fondasi & Mesin AI
* Inisialisasi proyek Next.js (App Router + TypeScript + Tailwind + Prisma + Supabase).
* Perancangan dan pengujian *System Prompt* Bahasa Indonesia untuk 4 level ketajaman dan *structured output* Zod.
* Pembuatan endpoint `POST /api/translate` dengan skema *Zero-Log* dan integrasi Upstash Redis untuk rate limit *guest*.

### Minggu 2: Pengalaman Katarsis & Workspace UI
* Membangun UI dual-panel responsif, *Rage Box*, dan algoritma *Live Rage Meter* di sisi klien.
* Mengimplementasikan animasi katarsis (Framer Motion), tampilan *Skor Aman HR*, dan fitur *one-click copy*.
* Integrasi `POST /api/metrics/event` untuk melacak *copy rate*.

### Minggu 3: Mesin Viral & Hardening
* Membangun *Before/After Share Card Generator* (rasio 1:1 dan 9:16) dengan dukungan sensor otomatis.
* Menambahkan halaman `/privacy`, `/presets`, optimasi SEO, serta pengujian beban dan celah *prompt injection*.
* Pengujian beta tertutup ke 20–30 pekerja kantoran dan *freelancer* untuk kalibrasi keluwesan bahasa Indonesia.

### Minggu 4: Peluncuran Publik & Persiapan Monetisasi
* Deploy produksi ke Vercel + pemantauan latensi dan biaya token.
* Rilis kampanye konten organik (skenario Before/After di X, Threads, dan TikTok).
* Mulai pengembangan Fase 2: autentikasi akun, pembayaran QRIS paket kredit, dan fitur *Upload Screenshot Chat*.