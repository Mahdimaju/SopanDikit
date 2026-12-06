import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ParallaxLayer } from "@/components/ParallaxLayer";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Transparansi Zero-Log & Privasi",
  description:
    "Penjelasan teknis kebijakan Zero-Log SopanDikit: bagaimana teks amarah diproses di memori lalu dibuang tanpa pernah disimpan ke database.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B]">
      <TopBar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden border-b border-zinc-200 pb-10">
            <ParallaxLayer offset={-24} className="select-none">
              <span
                aria-hidden="true"
                className="font-mono text-[52px] sm:text-[74px] font-bold leading-none tracking-[-0.05em] text-zinc-200"
              >
                ZERO-LOG
              </span>
            </ParallaxLayer>
            <div className="-mt-4 sm:-mt-6 max-w-2xl">
              <h1 className="text-[30px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#09090B]">
                Curhatanmu tidak pernah masuk database.
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-[#52525B]">
                SopanDikit dirancang dengan arsitektur Zero-Log. Berikut rincian tegas mengenai data
                yang diproses sementara di memori dan data yang secara eksplisit tidak pernah kami
                simpan.
              </p>
            </div>
          </div>

          <div className="mt-10 divide-y divide-zinc-200">
            <article className="py-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#047857]">
                01 / Yang Tidak Pernah Disimpan
              </span>
              <h2 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">
                Isi teks mentah dan hasil terjemahan
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#52525B]">
                Payload <code className="font-mono text-[13px] text-[#09090B]">inputText</code>{" "}
                dan{" "}
                <code className="font-mono text-[13px] text-[#09090B]">translatedText</code>{" "}
                hanya hidup di memori selama siklus permintaan HTTP berlangsung. Kedua teks tersebut
                dilarang ditulis ke tabel database, file log server, maupun layanan pelacak error.
              </p>
            </article>

            <article className="py-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                02 / Yang Diproses Secara Anonim
              </span>
              <h2 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">
                Kuota harian dan telemetri non-PII
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#52525B]">
                Untuk menjaga batas wajar penggunaan guest (5 terjemahan per hari), server menyimpan
                penghitung kuota berbasis tanggal pada HTTP-only cookie{" "}
                <code className="font-mono text-[13px] text-[#09090B]">sd_quota</code> serta sinyal
                aksi anonim (<code className="font-mono text-[13px] text-[#09090B]">copiedOutput</code>{" "}
                dan <code className="font-mono text-[13px] text-[#09090B]">sharedCard</code>) tanpa
                isi pesan.
              </p>
            </article>

            <article className="py-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                03 / Batas Keamanan (Safety Guardrails)
              </span>
              <h2 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">
                Penolakan ancaman kekerasan dan doxxing
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#52525B]">
                Sistem menolak menerjemahkan teks yang memuat ancaman kekerasan fisik nyata, ujaran
                kebencian berat berbasis SARA, penyebaran data pribadi pihak ketiga (doxxing), atau
                pemerasan ilegal dengan mengembalikan respons HTTP{" "}
                <code className="font-mono text-[13px] text-[#09090B]">422</code>.
              </p>
            </article>

            <article className="py-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                04 / Sensor Otomatis Share Card
              </span>
              <h2 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">
                Perlindungan identitas sebelum diunggah ke media sosial
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#52525B]">
                Sebelum kamu mengunduh Kartu Before/After, SopanDikit mendeteksi dan mengganti nama
                orang, nama perusahaan (PT/CV), nominal uang, nomor rekening, alamat email, dan
                nomor telepon menjadi blok sensor{" "}
                <code className="font-mono text-[13px] text-[#09090B]">[NAMA]</code>,{" "}
                <code className="font-mono text-[13px] text-[#09090B]">[PERUSAHAAN]</code>,{" "}
                <code className="font-mono text-[13px] text-[#09090B]">[NOMINAL]</code>, dan{" "}
                <code className="font-mono text-[13px] text-[#09090B]">[NO_HP]</code>.
              </p>
            </article>
          </div>

          <div className="mt-8 border-t border-zinc-200 pt-8">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Kembali ke Ruang Kerja
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
