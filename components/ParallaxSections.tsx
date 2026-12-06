"use client";

import Link from "next/link";
import { TONE_LEVELS, ToneLevel, WORK_PRESETS, WorkPreset } from "@/lib/types";
import { ArrowDownIcon } from "./Icons";
import { ParallaxLayer } from "./ParallaxLayer";

interface ParallaxSectionsProps {
  onSelectLevel: (level: ToneLevel) => void;
  onSelectPreset: (preset: WorkPreset) => void;
}

const FEATURED_CASE = WORK_PRESETS[2]; // Tolak Kerja Weekend Mendadak

export function ParallaxSections({
  onSelectLevel,
  onSelectPreset,
}: ParallaxSectionsProps) {
  return (
    <div className="bg-[#FAFAFA] text-[#09090B]">
      {/* Minimalist Scroll Bridge */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
            Eksplorasi Sistem SopanDikit
          </span>
          <a
            href="#spektrum"
            className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-semibold text-[#09090B] hover:text-[#52525B]"
          >
            <span>Lihat 4 Level & Zero-Log</span>
            <ArrowDownIcon className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* PARALLAX BAND 1: Asymmetric Swiss 4-Level Ketajaman Matrix */}
      <section
        id="spektrum"
        aria-labelledby="spektrum-heading"
        className="relative overflow-hidden border-b border-zinc-200 py-20 sm:py-28 lg:py-36"
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 4 cols: Giant Parallax Index + Minimal Editorial Anchor */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <ParallaxLayer offset={-38} className="select-none">
              <span
                aria-hidden="true"
                className="block font-mono text-[72px] sm:text-[92px] font-bold leading-none tracking-[-0.05em] text-zinc-200"
              >
                01/04
              </span>
            </ParallaxLayer>
            <div className="relative -mt-6 sm:-mt-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                Matriks Ketajaman
              </span>
              <h2
                id="spektrum-heading"
                className="mt-2 text-[28px] sm:text-[34px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#09090B]"
              >
                Satu masalah, empat suhu balasan.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#52525B]">
                Tidak semua konflik kantor butuh nada ramah, dan tidak semua teguran boleh terdengar
                emosional. Pilih tingkat ketajaman yang sesuai dengan posisi tawarmu.
              </p>
            </div>
          </div>

          {/* Right 8 cols: Hairline Editorial Matrix (not copy-paste card grid) */}
          <div className="lg:col-span-8">
            <ol className="divide-y divide-zinc-200 border-y border-zinc-200">
              {TONE_LEVELS.map((item, idx) => (
                <li
                  key={item.level}
                  className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-[72px_1fr_auto] sm:items-start sm:gap-6"
                >
                  <ParallaxLayer offset={-10 - idx * 4}>
                    <span className="font-mono text-[13px] font-bold tracking-[0.04em] text-[#52525B]">
                      LVL 0{item.level}
                    </span>
                  </ParallaxLayer>

                  <div>
                    <h3 className="text-[19px] font-bold tracking-[-0.02em] text-[#09090B]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-[#09090B]">
                      {item.characteristic}
                    </p>
                    <p className="mt-1 text-[13px] text-[#52525B]">Tujuan: {item.goal}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectLevel(item.level)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-zinc-300 bg-white px-4 font-mono text-[12px] font-semibold text-[#09090B] transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white"
                  >
                    Pakai Level {item.level}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* PARALLAX BAND 2: Opposing Dual-Plane Parallax (Wrath vs Corporate) */}
      <section
        id="transformasi"
        aria-labelledby="transformasi-heading"
        className="relative overflow-hidden border-b border-zinc-200 bg-white py-20 sm:py-28 lg:py-36"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
              Dualitas Emosi
            </span>
            <h2
              id="transformasi-heading"
              className="mt-2 text-[28px] sm:text-[36px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#09090B]"
            >
              Pelampiasan tetap privat. Yang terkirim tetap dingin.
            </h2>
          </div>

          {/* Two opposing parallax depth planes */}
          <div className="mt-14 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <ParallaxLayer offset={26} className="lg:col-span-5">
              <div className="rounded-md border border-zinc-800 bg-[#0C0C0E] p-6 sm:p-8 text-[#F4F4F5]">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3 font-mono text-[11px] font-semibold">
                  <span className="tracking-[0.08em] text-[#A1A1AA]">DI KEPALA</span>
                  <span className="text-[#FB7185]">RAGE 78/100</span>
                </div>
                <p className="mt-5 text-[17px] sm:text-[19px] font-medium leading-[1.6] text-[#F4F4F5]">
                  &ldquo;{FEATURED_CASE.sampleInput}&rdquo;
                </p>
                <p className="mt-6 font-mono text-[11px] text-[#A1A1AA]">
                  Penerima: Atasan • Kanal: WhatsApp Kerja
                </p>
              </div>
            </ParallaxLayer>

            <ParallaxLayer offset={-26} className="lg:col-span-7">
              <div className="rounded-md border border-zinc-300 bg-[#FAFAFA] p-6 sm:p-8 text-[#09090B]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 font-mono text-[11px] font-semibold">
                  <span className="tracking-[0.08em] text-[#52525B]">
                    YANG DIKIRIM (LEVEL 2: TEGAS)
                  </span>
                  <span className="text-[#047857]">[ HR SAFE: 96% ]</span>
                </div>
                <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.65] text-[#09090B]">
                  &ldquo;Halo Pak/Bu, terima kasih atas arahannya. Permintaan ini masuk di luar jam
                  kerja akhir pekan, sehingga saya baru dapat mengerjakannya mulai hari Senin pukul
                  09.00. Jika ada bagian yang perlu diprioritaskan lebih dulu di hari Senin, mohon
                  kabarkan agar saya sesuaikan urutannya.&rdquo;
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4">
                  <span className="text-[13px] text-[#52525B]">
                    Menetapkan batasan akhir pekan tanpa menolak tanggung jawab.
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectPreset(FEATURED_CASE)}
                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    Muat ke Ruang Kerja
                  </button>
                </div>
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* PARALLAX BAND 3: Zero-Log Memory Architecture */}
      <section
        id="arsitektur"
        aria-labelledby="arsitektur-heading"
        className="relative overflow-hidden py-20 sm:py-28"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                Arsitektur Zero-Log
              </span>
              <h2
                id="arsitektur-heading"
                className="mt-2 text-[28px] sm:text-[34px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#09090B]"
              >
                Diproses di memori. Dibuang seketika.
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/presets"
                className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Jelajahi Perpustakaan Presets
              </Link>
              <Link
                href="/privacy"
                className="inline-flex min-h-[44px] items-center rounded-md border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-[#09090B] transition-colors hover:bg-zinc-100"
              >
                Baca Detail Zero-Log
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 border-t border-zinc-200 pt-10 md:grid-cols-3">
            {[
              {
                step: "01",
                offset: -14,
                title: "Skor emosi dihitung di browser",
                desc: "Rage Meter membaca huruf kapital, tanda baca, dan kecepatan ketik murni di perangkatmu tanpa mengirim ketikan sementara ke server.",
              },
              {
                step: "02",
                offset: -26,
                title: "Terjemahan tanpa log teks",
                desc: "Endpoint API memproses permintaan langsung di memori dan menolak menulis isi keluhan atau hasil terjemahan ke tabel database maupun log server.",
              },
              {
                step: "03",
                offset: -38,
                title: "Sensor otomatis sebelum dibagikan",
                desc: "Saat membuat Kartu Before/After, sistem mendeteksi dan menutup nama orang, nama perusahaan, nominal uang, serta nomor telepon.",
              },
            ].map((stage) => (
              <div key={stage.step} className="flex flex-col">
                <ParallaxLayer offset={stage.offset} className="select-none">
                  <span className="font-mono text-[42px] font-bold leading-none tracking-[-0.04em] text-zinc-300">
                    {stage.step}
                  </span>
                </ParallaxLayer>
                <h3 className="mt-3 text-[17px] font-bold tracking-[-0.02em] text-[#09090B]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-[#52525B]">{stage.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
