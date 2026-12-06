"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DAILY_GUEST_LIMIT, ToneLevel, WORK_PRESETS, WorkPreset } from "@/lib/types";
import { Footer } from "./Footer";
import { ParallaxSections } from "./ParallaxSections";
import { TopBar } from "./TopBar";
import { Workbench, WorkbenchFormState } from "./Workbench";

function getInitialFormState(presetId: string | null): WorkbenchFormState {
  if (presetId) {
    const found = WORK_PRESETS.find((p) => p.id === presetId);
    if (found) {
      return {
        inputText: found.sampleInput,
        targetRole: found.targetRole,
        channel: found.channel,
        toneLevel: found.toneLevel,
        language: found.language,
      };
    }
  }
  return {
    inputText: "",
    targetRole: "REKAN",
    channel: "WHATSAPP",
    toneLevel: 2,
    language: "ID",
  };
}

export function HomeExperience() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");

  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const [quotaLimit, setQuotaLimit] = useState<number>(DAILY_GUEST_LIMIT);
  const [form, setForm] = useState<WorkbenchFormState>(() => getInitialFormState(presetId));
  const [focusRequestCount, setFocusRequestCount] = useState(0);

  // Sync URL ?preset=<id> changes across client-side transitions without setState in effect
  const [lastPresetId, setLastPresetId] = useState<string | null>(presetId);
  if (presetId !== lastPresetId) {
    setLastPresetId(presetId);
    if (presetId) {
      setForm(getInitialFormState(presetId));
    }
  }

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

  const handleQuotaChange = useCallback((remaining: number, limit: number) => {
    setRemainingQuota(remaining);
    setQuotaLimit(limit);
  }, []);

  const handleFormChange = useCallback((patch: Partial<WorkbenchFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const scrollToWorkspace = () => {
    const el = document.getElementById("workspace");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectLevel = (level: ToneLevel) => {
    setForm((prev) => ({ ...prev, toneLevel: level }));
    setFocusRequestCount((n) => n + 1);
    scrollToWorkspace();
  };

  const handleSelectPreset = (preset: WorkPreset) => {
    setForm({
      inputText: preset.sampleInput,
      targetRole: preset.targetRole,
      channel: preset.channel,
      toneLevel: preset.toneLevel,
      language: preset.language,
    });
    setFocusRequestCount((n) => n + 1);
    scrollToWorkspace();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar remainingQuota={remainingQuota} quotaLimit={quotaLimit} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Workbench
          form={form}
          onFormChange={handleFormChange}
          focusRequestCount={focusRequestCount}
          onQuotaChange={handleQuotaChange}
        />
        <ParallaxSections
          onSelectLevel={handleSelectLevel}
          onSelectPreset={handleSelectPreset}
        />
      </main>
      <Footer />
    </div>
  );
}
