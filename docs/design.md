# Design System & UI/UX Specification (`design.md`)

## SopanDikit — Rage-to-Corporate Translator

| Atribut | Detail |
| :--- | :--- |
| **Referensi PRD** | `prd_rage_to_corporate.md` (v1.0) |
| **Arah Visual** | *Visceral Dark* (Wrath) vs. *Swiss Clinical Precision* (Corporate) |
| **Prinsip Inti** | Zero-Friction, Tactile Catharsis, Anti-Slop, Screenshot-Worthy |
| **Target Stack** | Tailwind CSS v4, Framer Motion, Lucide Icons (stroke `1.75px`) |

---

## 1. Filosofi Desain & Aturan Anti-Slop

Aplikasi AI pada umumnya jatuh ke dalam perangkap visual yang sama: gradasi ungu-biru, ikon bintang *sparkle* di mana-mana, gelembung *chat* membosankan, dan *card* mengambang dengan bayangan lembut berlebihan. **SopanDikit menolak seluruh klise tersebut.**

Konsep utama kita adalah **"Dualitas Emosi"**: kontras ekstrem antara **ruang pelampiasan yang mentah dan gelap** di sisi kiri, berhadapan langsung dengan **dokumen korporat yang dingin, steril, dan presisi** di sisi kanan.

### Daftar Larangan Keras (Anti-Slop Guardrails)
* **Dilarang menggunakan warna ungu/indigo AI** (`purple-*`, `violet-*`, `indigo-*`) dan ikon *sparkles* (`✨`) pada tombol utama.
* **Dilarang menggunakan antarmuka *chatbot* (bubble kiri-kanan).** Ini adalah *workbench* transformasi cepat, bukan teman mengobrol.
* **Dilarang menggunakan *glassmorphism* berlebihan** (`backdrop-blur` berlapis) yang menurunkan keterbacaan teks.
* **Dilarang memakai *landing page* panjang sebelum alat bisa dipakai.** Pengunjung harus bisa langsung mengetik amarahnya dalam 1 detik pertama di atas lipatan layar (*above the fold*).

---

## 2. Sistem Warna (Color Tokens)

Palet dibagi secara tegas menjadi dua zona semantik dengan kontras minimal **WCAG AA (4.5:1)** untuk teks reguler dan **AAA (7:1)** untuk teks utama.

### 2.1 Zona Wrath (Panel Input — Dark Charcoal)
| Token | Hex | Tailwind Ref | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--wrath-bg` | `#0C0C0E` | `bg-[#0C0C0E]` | Latar utama panel input |
| `--wrath-surface` | `#141418` | `bg-[#141418]` | Area ketik (*Rage Box*) & kontrol pasif |
| `--wrath-border` | `#27272A` | `border-zinc-800` | Garis pemisah struktural (1px solid) |
| `--wrath-text` | `#F4F4F5` | `text-zinc-100` | Teks ketikan pengguna |
| `--wrath-muted` | `#71717A` | `text-zinc-500` | *Placeholder* dan label sekunder |

### 2.2 Zona Corporate (Panel Output — Swiss Paper)
| Token | Hex | Tailwind Ref | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--corp-bg` | `#FAFAFA` | `bg-zinc-50` | Latar utama panel output |
| `--corp-surface` | `#FFFFFF` | `bg-white` | Lembar hasil terjemahan |
| `--corp-border` | `#E4E4E7` | `border-zinc-200` | Garis grid presisi (1px solid) |
| `--corp-text` | `#09090B` | `text-zinc-950` | Teks hasil korporat siap salin |
| `--corp-muted` | `#52525B` | `text-zinc-600` | Catatan strategi & metadata |
| `--corp-accent` | `#0F172A` | `bg-slate-900` | Tombol salin & aksi primer korporat |
| `--hr-safe` | `#059669` | `text-emerald-600` | Stempel Skor Aman HR (≥ 85%) |
| `--hr-warn` | `#D97706` | `text-amber-600` | Peringatan HR (60% – 84%) |

### 2.3 Skala Dinamis *Rage Meter* (0 – 100)
Warna bingkai *Rage Box* dan indikator bar bertransisi mulus berdasarkan skor emosi *client-side*:
* **0 – 30 (`Kesal Ringan`):** `#52525B` (Zinc 600) — netral, tenang.
* **31 – 60 (`Mulai Panas`):** `#EA580C` (Orange 600) — hangat, waspada.
* **61 – 85 (`Darah Tinggi`):** `#E11D48` (Rose 600) — merah tajam, *subtle glow*.
* **86 – 100 (`Siap Resign`):** `#DC2626` (Red 600) + denyut halus pada indikator meteran.

---

## 3. Tipografi (Typography System)

Pemilihan huruf memisahkan rasa *manusiawi/editorial* dengan *presisi data/sistem*.

* **Primary UI & Corporate Output:** `Plus Jakarta Sans` — sangat tajam, modern, dan memiliki proporsi huruf yang sangat nyaman dibaca untuk kalimat Bahasa Indonesia panjang.
* **Telemetry, Badges & Code/Stamp:** `JetBrains Mono` — digunakan untuk skor *Rage Meter* (`84/100`), stempel `ZERO-LOG`, `HR SAFE 98%`, dan label sensor `[REDACTED]`.

| Peran | Font | Ukuran (Desktop / Mobile) | Weight | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Wordmark** | Plus Jakarta Sans | `18px` / `16px` | `800` | `-0.03em` |
| **Rage Input Text** | Plus Jakarta Sans | `18px` / `16px` | `500` | `-0.01em` |
| **Corporate Output** | Plus Jakarta Sans | `17px` / `15px` | `400` | `0em` (Line-height `1.65`) |
| **Section Label** | JetBrains Mono | `11px` | `600` | `+0.08em` (Uppercase) |
| **HR / Rage Score** | JetBrains Mono | `13px` | `700` | `0em` |

---

## 4. Arsitektur Tata Letak (Layout & Spatial Grid)

### 4.1 Desktop (`≥ 1024px`) — Locked Split-Screen Workbench
* **Top Bar (`52px` fixed height):** Minimalis. Kiri: Wordmark `SOPANDIKIT` + *badge* `● ZERO-LOG`. Kanan: Tautan ringkas (`Presets`, `Privasi`) + Indikator Kuota (`4/5 Tersisa`).
* **Main Canvas (`calc(100dvh - 52px)`):** Grid 2 kolom `grid-cols-2` tanpa celah (*gap-0*), dipisahkan garis vertikal `1px`.
  * **Kolom Kiri (Wrath):** *Rage Header* (Meteran) → *Rage Box* (`flex-1`) → *3-Click Control Bar* → Tombol CTA Utama (*Full-width*, tinggi `52px`).
  * **Kolom Kanan (Corporate):** *Output Header* (Stempel Skor HR) → Lembar Hasil (`flex-1`) → *Strategy Note Box* → *Action Footer* (Salin, Ubah Level, Buat Kartu Viral).

### 4.2 Mobile (`< 1024px`) — Focused Vertical Flow
* Panel Wrath tampil penuh di atas (*above the fold*) agar pengguna bisa langsung mengetik.
* *3-Click Control Bar* menggunakan *horizontal scroll snap* untuk pilihan Penerima dan Kanal agar tidak memakan tinggi layar.
* Saat tombol **"Dinginkan & Terjemahkan"** ditekan, layar otomatis melakukan *smooth scroll* ke Panel Corporate di bawahnya tepat ketika animasi katarsis selesai.

---

## 5. Spesifikasi Komponen & Mikro-Interaksi

### 5.1 Rage Box & Live Rage Meter
* **Border Reactivity:** Saat pengguna mengetik dengan *Caps Lock* aktif atau mengetik tanda seru beruntun (`!!!`), bingkai `1px` *Rage Box* menyala singkat mengikuti warna level *Rage Meter*.
* **Rage Meter Bar:** Berupa 20 segmen blok kecil (gaya *equalizer* industrial) di pojok kanan atas *Rage Box*, bukan *progress bar* membulat biasa.
* **Keyboard Shortcut:** Mendukung `Cmd/Ctrl + Enter` untuk langsung menerjemahkan (ditampilkan sebagai *hint* kecil `⌘↵` di dalam tombol CTA).

### 5.2 Kontrol Konfigurasi 3-Klik
* **Penerima & Kanal:** *Segmented chips* bersudut tajam (`rounded-md`, bukan `rounded-full`) dengan *state* aktif berlatar putih kontras (`bg-zinc-100 text-zinc-950`).
* **Slider Ketajaman (4 Level):** Slider bertakik (*stepped slider* 1–4) dengan label langsung di bawah setiap titik:
  1. `Diplomatis`
  2. `Tegas`
  3. `Pasif-Agresif`
  4. `CC Atasan`
* Menggeser slider langsung menampilkan pratinjau 1 baris kecil mengenai efek nada tersebut (*micro-copy*).

### 5.3 Koreografi Animasi Katarsis (Framer Motion)
Animasi harus terasa memuaskan secara emosional, namun **tidak boleh memperlambat pekerjaan** (maksimal durasi visual `700ms` atau menyatu dengan waktu tunggu API).
1. **Trigger:** Tombol CTA berubah menjadi status *loading* dengan teks dinamis singkat (`Mendinginkan emosi...` → `Menyusun alibi HR...`).
2. **Visual Sweep:** Di sisi kiri, teks mentah pengguna sedikit memudar dengan efek *blur/heat-haze* halus (`opacity: 0.4`, `filter: blur(2px)`), sementara garis pemisah tengah memancarkan sapuan cahaya dingin (*cool slate sweep*) dari kiri ke kanan.
3. **Reveal:** Teks korporat muncul di sisi kanan dengan efek *typewriter* super cepat atau *line-by-line fade-up* (`staggerChildren: 0.04`, `ease: [0.16, 1, 0.3, 1]`).
4. **Reduced Motion:** Jika `prefers-reduced-motion: reduce` aktif, seluruh efek *blur* dan *sweep* diganti *crossfade* sederhana `150ms`.

### 5.4 Panel Output Corporate & Stempel HR
* **Empty State (Sebelum Terjemahan):** Jangan biarkan kosong melompong. Tampilkan *blueprint* kertas kosong bergaris halus dengan 1 contoh skenario nyata (bisa diklik *"Coba Contoh Ini"*) agar pengguna langsung paham kualitas produk.
* **HR Safety Badge:** Ditampilkan menyerupai stempel audit resmi di pojok kanan atas: `[ ✓ HR SAFE: 97% ]` menggunakan `JetBrains Mono`.
* **Strategy Note:** Kotak tipis beraksen garis kiri `border-l-2 border-slate-900 bg-zinc-100/70 p-3` berisi 1 kalimat tajam tentang dampak psikologis balasan tersebut.
* **One-Click Copy:** Saat diklik, tombol berubah dari `Salin Teks` menjadi `✓ Tersalin` dengan warna `bg-emerald-600 text-white` selama `2000ms`.

### 5.5 Viral Share Card Generator (1:1 & 9:16)
Kartu ekspor dirancang agar langsung mencolok di linimasa X, Threads, dan TikTok tanpa terlihat seperti promosi murahan:
* **Layout Split Vertikal:** Bagian atas (40% tinggi) adalah blok hitam bertuliskan **"DI KEPALA:"** berisi `censoredInput`. Bagian bawah (60% tinggi) adalah blok putih bersih bertuliskan **"YANG DIKIRIM:"** berisi `translatedText`.
* **Efek Sensor Otomatis:** Kata yang disensor (`[NAMA]`, `[PERUSAHAAN]`) dirender dengan blok hitam tebal bergaya dokumen rahasia (*redacted bar*).
* **Watermark Halus:** Hanya teks monospace kecil di sudut bawah: `sopandikit.id • Level 3: Pasif-Agresif • HR Safe 98%`.

---

## 6. State Sistem & Penanganan Error

| Kondisi | Perlakuan UI |
| :--- | :--- |
| **Input Terlalu Pendek (< 5 karakter)** | Tombol CTA *disabled* dengan *tooltip* singkat: *"Tumpahkan minimal satu kalimat dulu."* |
| **Safety Guardrail (`422`)** | Panel kanan menampilkan kartu peringatan netral (bukan merah agresif): *"Tarik napas dulu. Kalimat ini mengandung ancaman/unsur yang tidak bisa kami terjemahkan. Coba fokuskan pada masalah kerjanya."* |
| **Kuota Gratis Habis (`429`)** | Modal bersih muncul di atas panel output: *"Emosimu hari ini cukup tinggi (5/5 terpakai)."* Menawarkan 2 pilihan jelas: Login Gratis (+10 kuota) atau Beli Paket Kredit QRIS. |
| **Koneksi / API Error (`503`)** | Pesan jujur + tombol *"Coba Lagi"* tanpa menghapus teks yang sudah susah payah diketik pengguna di *Rage Box*. |

---

## 7. Checklist Kualitas Implementasi (Definition of Done)

* [ ] Kontras warna di kedua panel lolos audit WCAG AA.
* [ ] Pengguna dapat menyelesaikan 1 kali terjemahan dari buka web hingga *copy* dalam waktu **< 15 detik** tanpa login.
* [ ] Tidak ada *layout shift* (CLS = 0) saat berpindah dari *Empty State* ke *Output State*.
* [ ] *Share Card* yang diunduh memiliki resolusi tajam (`2x pixel ratio`) dan teks panjang otomatis menyesuaikan ukuran font agar tidak terpotong.
* [ ] Navigasi *keyboard* penuh berfungsi (`Tab`, `Arrow` pada slider, `Cmd/Ctrl + Enter` untuk submit).