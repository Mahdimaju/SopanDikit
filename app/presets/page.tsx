import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ParallaxLayer } from "@/components/ParallaxLayer";
import { PresetsCatalog } from "@/components/PresetsCatalog";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Perpustakaan Presets Skenario Kerja",
  description:
    "Kumpulan skenario konflik kerja populer di Indonesia: tolak revisi di luar scope, tagih invoice telat, tolak kerja weekend, hingga klarifikasi paper trail.",
};

export default function PresetsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B]">
      <TopBar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden pb-10">
            <ParallaxLayer offset={-24} className="select-none">
              <span
                aria-hidden="true"
                className="font-mono text-[56px] sm:text-[76px] font-bold leading-none tracking-[-0.05em] text-zinc-200"
              >
                PRESETS
              </span>
            </ParallaxLayer>
            <div className="-mt-4 sm:-mt-6 max-w-2xl">
              <h1 className="text-[30px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#09090B]">
                Perpustakaan skenario kerja
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-[#52525B]">
                Pilih situasi kantor yang paling dekat dengan masalahmu. Satu klik langsung memuat
                contoh teks, penerima, kanal, dan level ketajaman ke Ruang Kerja.
              </p>
            </div>
          </div>

          <PresetsCatalog />
        </section>
      </main>
      <Footer />
    </div>
  );
}
