"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DAILY_GUEST_LIMIT, ToneLevel, WORK_PRESETS, WorkPreset } from "@/lib/types";
import { Footer } from "./Footer";
import { ParallaxSections } from "./ParallaxSections";
import { TopBar } from "./TopBar";
import { Workbench, WorkbenchPresetPayload } from "./Workbench";

export function HomeExperience() {
  const searchParams = useSearchParams();
  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const [quotaLimit, setQuotaLimit] = useState<number>(DAILY_GUEST_LIMIT);
  const [externalPayload, setExternalPayload] = useState<WorkbenchPresetPayload | null>(null);

  // Fetch initial guest quota once
  useEffect(() => {
    let active = true;
    fetch("/api/quota", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.remaining === "number") {
          setRemainingQuota(data.remaining);
          setQuotaLimit(data.limit);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Support deep linking from /presets via /?preset=<id>
  useEffect(() => {
    const presetId = searchParams.get("preset");
    if (!presetId) return;
    const found = WORK_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setExternalPayload({
      inputText: found.sampleInput,
      targetRole: found.targetRole,
      channel: found.channel,
      toneLevel: found.toneLevel,
      language: found.language,
      autoTranslate: false,
      nonce: Date.now(),
    });
  }, [searchParams]);

  const handleQuotaChange = useCallback((remaining: number, limit: number) => {
    setRemainingQuota(remaining);
    setQuotaLimit(limit);
  }, []);

  const scrollToWorkspace = () => {
    const el = document.getElementById("workspace");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectLevel = (level: ToneLevel) => {
    setExternalPayload({
      toneLevel: level,
      nonce: Date.now(),
    });
    scrollToWorkspace();
  };

  const handleSelectPreset = (preset: WorkPreset) => {
    setExternalPayload({
      inputText: preset.sampleInput,
      targetRole: preset.targetRole,
      channel: preset.channel,
      toneLevel: preset.toneLevel,
      language: preset.language,
      autoTranslate: false,
      nonce: Date.now(),
    });
    scrollToWorkspace();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar remainingQuota={remainingQuota} quotaLimit={quotaLimit} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Workbench externalPayload={externalPayload} onQuotaChange={handleQuotaChange} />
        <ParallaxSections
          onSelectLevel={handleSelectLevel}
          onSelectPreset={handleSelectPreset}
        />
      </main>
      <Footer />
    </div>
  );
}
