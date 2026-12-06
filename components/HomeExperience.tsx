"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DAILY_GUEST_LIMIT, ToneLevel, WORK_PRESETS, WorkPreset } from "@/lib/types";
import { Footer } from "./Footer";
import { ParallaxSections } from "./ParallaxSections";
import { TopBar } from "./TopBar";
import { Workbench, WorkbenchFormState } from "./Workbench";

const DEFAULT_FORM: WorkbenchFormState = {
  inputText: "",
  targetRole: "REKAN",
  channel: "WHATSAPP",
  toneLevel: 2,
  language: "ID",
};

function PresetQueryBridge({ onPresetFound }: { onPresetFound: (preset: WorkPreset) => void }) {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");
  const lastAppliedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!presetId || presetId === lastAppliedRef.current) return;
    const found = WORK_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    lastAppliedRef.current = presetId;
    const raf = window.requestAnimationFrame(() => {
      onPresetFound(found);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [presetId, onPresetFound]);

  return null;
}

export function HomeExperience() {
  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const [quotaLimit, setQuotaLimit] = useState<number>(DAILY_GUEST_LIMIT);
  const [form, setForm] = useState<WorkbenchFormState>(DEFAULT_FORM);
  const [focusRequestCount, setFocusRequestCount] = useState(0);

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

  const handlePresetFromUrl = useCallback((preset: WorkPreset) => {
    setForm({
      inputText: preset.sampleInput,
      targetRole: preset.targetRole,
      channel: preset.channel,
      toneLevel: preset.toneLevel,
      language: preset.language,
    });
    setFocusRequestCount((n) => n + 1);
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
      <Suspense fallback={null}>
        <PresetQueryBridge onPresetFound={handlePresetFromUrl} />
      </Suspense>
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
