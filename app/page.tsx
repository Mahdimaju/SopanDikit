import { Suspense } from "react";
import { HomeExperience } from "@/components/HomeExperience";

function WorkbenchFallback() {
  return (
    <div className="min-h-screen bg-[#0C0C0E] text-[#F4F4F5]">
      <div className="h-[52px] border-b border-zinc-800 px-6 flex items-center">
        <span className="text-[18px] font-extrabold tracking-[-0.03em]">SOPANDIKIT</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100dvh-52px)]">
        <div className="bg-[#0C0C0E] p-10" />
        <div className="bg-[#FAFAFA] p-10" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<WorkbenchFallback />}>
      <HomeExperience />
    </Suspense>
  );
}
