import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ParallaxLayer } from "@/components/ParallaxLayer";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Paket & Kuota",
  description:
    "Perbandingan akses Gratis Guest harian yang aktif sekarang serta rencana Paket Kredit QRIS dan Ekstensi Browser pada rilis berikutnya.",
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B]">
      <TopBar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden pb-10 border-b border-zinc-200">
            <ParallaxLayer offset={-24} className="select-none">
              <span
                aria-hidden="true"
                className="font-mono text-[56px] sm:text-[76px] font-bold leading-none tracking-[-0.05em] text-zinc-200"
              >
                KUOTA
              </span>
            </ParallaxLayer>
            <div className="-mt-4 sm:-mt-6 max-w-2xl">
              <h1 className="text-[30px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#09090B]">
                Mulai gratis tanpa akun.
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-[#52525B]">
                Saat ini SopanDikit berjalan pada rilis MVP dengan akses penuh bagi pengguna guest.
                Sistem kredit QRIS dan ekstensi browser berada pada tahap pengembangan Fase 2 dan
                Fase 3.
              </p>
            </div>
          </div>

          {/* Honest 2-Tier Asymmetric Swiss Grid (NOT a 3-column AI pricing template) */}
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Active MVP Tier */}
            <div className="flex flex-col justify-between rounded-md border border-zinc-900 bg-[#0C0C0E] p-7 text-[#F4F4F5] md:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
                    Tersedia Sekarang (MVP)
                  </span>
                  <span className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                    AKTIF
                  </span>
                </div>
                <h2 className="mt-3 text-[26px] font-extrabold tracking-[-0.03em]">
                  Akses Guest Harian
                </h2>
                <p className="mt-1 font-mono text-[14px] text-[#A1A1AA]">
                  Rp 0 / 5 terjemahan per hari (reset pukul 00.00 WIB)
                </p>

                <ul className="mt-6 space-y-3 border-t border-zinc-800 pt-6 text-[14px] leading-relaxed text-[#F4F4F5]">
                  <li>Langsung pakai di halaman utama tanpa daftar atau login.</li>
                  <li>Live Rage Meter di sisi browser dan 4 level ketajaman bahasa.</li>
                  <li>Skor Aman HR, catatan strategi, dan salin sekali klik.</li>
                  <li>Generator Kartu Before/After 1:1 & 9:16 dengan sensor otomatis.</li>
                  <li>Kebijakan Zero-Log penuh tanpa menyimpan isi teks.</li>
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#F4F4F5] px-5 text-[14px] font-bold text-[#09090B] transition-colors hover:bg-white"
                >
                  Pakai Ruang Kerja Sekarang
                </Link>
              </div>
            </div>

            {/* Upcoming Phase 2 & 3 Roadmap Column */}
            <div className="flex flex-col justify-between gap-6 md:col-span-5">
              <div className="rounded-md border border-zinc-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                    Fase 2
                  </span>
                  <span className="rounded border border-zinc-300 bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#52525B]">
                    SEGERA HADIR
                  </span>
                </div>
                <h2 className="mt-2.5 text-[20px] font-bold tracking-[-0.02em] text-[#09090B]">
                  Paket Kredit QRIS & Pro
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
                  Saldo kredit fleksibel tanpa langganan wajib, penyimpanan preset nada pribadi,
                  serta fitur unggah tangkapan layar chat (Vision AI).
                </p>
              </div>

              <div className="rounded-md border border-zinc-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                    Fase 3
                  </span>
                  <span className="rounded border border-zinc-300 bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#52525B]">
                    SEGERA HADIR
                  </span>
                </div>
                <h2 className="mt-2.5 text-[20px] font-bold tracking-[-0.02em] text-[#09090B]">
                  Ekstensi Chrome & Edge
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
                  Tombol langsung di kotak balas Gmail, WhatsApp Web, dan Slack untuk merapikan
                  kalimat tanpa berpindah tab.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
