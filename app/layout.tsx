import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SopanDikit | Terjemahkan Emosi Kerja Jadi Bahasa Korporat",
    template: "%s | SopanDikit",
  },
  description:
    "Ubah luapan amarah kerja menjadi balasan email, WhatsApp, atau Slack yang rapi, strategis, dan aman secara HR dalam satu klik. 100% Zero-Log tanpa menyimpan teks.",
  keywords: [
    "cara menolak revisi klien sopan",
    "bahasa email profesional menolak lembur",
    "penerjemah bahasa korporat Indonesia",
    "balasan pasif agresif korporat",
    "SopanDikit",
  ],
  openGraph: {
    title: "SopanDikit | Rage-to-Corporate Translator",
    description:
      "Ruang pelampiasan emosional berpadu dengan penerjemah bahasa korporat Indonesia yang aman HR dan Zero-Log.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col bg-[#FAFAFA] text-[#09090B]">
        <a href="#main-content" className="skip-link">
          Lewati ke ruang kerja
        </a>
        {children}
      </body>
    </html>
  );
}
