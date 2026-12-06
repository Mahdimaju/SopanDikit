import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-[#FAFAFA] text-[#09090B]">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end">
        <div className="max-w-md">
          <p className="text-[16px] font-extrabold tracking-[-0.03em] text-[#09090B]">
            SOPANDIKIT
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
            Utilitas komunikasi korporat untuk menerjemahkan luapan emosi kerja menjadi balasan yang
            terukur, strategis, dan aman secara HR. Teks diproses sementara di memori tanpa disimpan.
          </p>
        </div>

        <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#52525B] hover:text-[#09090B]"
          >
            Ruang Kerja
          </Link>
          <Link
            href="/presets"
            className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#52525B] hover:text-[#09090B]"
          >
            Presets Skenario
          </Link>
          <Link
            href="/pricing"
            className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#52525B] hover:text-[#09090B]"
          >
            Paket & Kuota
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#52525B] hover:text-[#09090B]"
          >
            Kebijakan Zero-Log
          </Link>
        </nav>
      </div>
    </footer>
  );
}
