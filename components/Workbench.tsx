"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { calculateRageScore } from "@/lib/rage-meter";
import {
  CHANNELS,
  Channel,
  DAILY_GUEST_LIMIT,
  Language,
  MAX_INPUT_CHARS,
  MIN_INPUT_CHARS,
  TARGET_ROLES,
  TONE_LEVELS,
  TargetRole,
  ToneLevel,
  TranslateResponse,
  WORK_PRESETS,
} from "@/lib/types";
import {
  AlertTriangleIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  ShareCardIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from "./Icons";
import { ShareCardModal } from "./ShareCardModal";

export interface WorkbenchPresetPayload {
  inputText?: string;
  targetRole?: TargetRole;
  channel?: Channel;
  toneLevel?: ToneLevel;
  language?: Language;
  autoTranslate?: boolean;
  nonce: number;
}

interface WorkbenchProps {
  externalPayload: WorkbenchPresetPayload | null;
  onQuotaChange: (remaining: number, limit: number) => void;
}

type ErrorState =
  | { kind: "none" }
  | { kind: "guardrail"; message: string }
  | { kind: "network"; message: string }
  | { kind: "validation"; message: string };

const EXAMPLE_PRESET = WORK_PRESETS[0];

export function Workbench({ externalPayload, onQuotaChange }: WorkbenchProps) {
  const [inputText, setInputText] = useState("");
  const [targetRole, setTargetRole] = useState<TargetRole>("REKAN");
  const [channel, setChannel] = useState<Channel>("WHATSAPP");
  const [toneLevel, setToneLevel] = useState<ToneLevel>(2);
  const [language, setLanguage] = useState<Language>("ID");

  const [wpmBurst, setWpmBurst] = useState(0);
  const keystrokeTimesRef = useRef<number[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<"cool" | "hr">("cool");
  const [sweepKey, setSweepKey] = useState(0);
  const [result, setResult] = useState<TranslateResponse | null>(null);
  const [errorState, setErrorState] = useState<ErrorState>({ kind: "none" });

  const [copied, setCopied] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [quotaModal, setQuotaModal] = useState<{ open: boolean; resetAt?: string }>({
    open: false,
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outputPanelRef = useRef<HTMLElement>(null);
  const quotaCloseRef = useRef<HTMLButtonElement>(null);
  const loadingTimerRef = useRef<number | null>(null);

  const rage = useMemo(() => calculateRageScore(inputText, wpmBurst), [inputText, wpmBurst]);
  const activeTone = useMemo(
    () => TONE_LEVELS.find((t) => t.level === toneLevel) ?? TONE_LEVELS[1],
    [toneLevel]
  );
  const trimmedLength = inputText.trim().length;
  const canSubmit = trimmedLength >= MIN_INPUT_CHARS && !isLoading;

  const fireMetricEvent = useCallback((requestId: string, event: "copiedOutput" | "sharedCard") => {
    fetch("/api/metrics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, event }),
    }).catch(() => {});
  }, []);

  const runTranslate = useCallback(
    async (overrides?: {
      inputText?: string;
      targetRole?: TargetRole;
      channel?: Channel;
      toneLevel?: ToneLevel;
      language?: Language;
    }) => {
      const textToSend = (overrides?.inputText ?? inputText).trim();
      const roleToSend = overrides?.targetRole ?? targetRole;
      const channelToSend = overrides?.channel ?? channel;
      const levelToSend = overrides?.toneLevel ?? toneLevel;
      const langToSend = overrides?.language ?? language;

      if (textToSend.length < MIN_INPUT_CHARS) {
        setErrorState({
          kind: "validation",
          message: "Tumpahkan minimal satu kalimat dulu (minimal 5 karakter).",
        });
        textareaRef.current?.focus();
        return;
      }

      setIsLoading(true);
      setLoadingStage("cool");
      setErrorState({ kind: "none" });
      setLevelPickerOpen(false);
      setSweepKey((k) => k + 1);

      if (loadingTimerRef.current) window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = window.setTimeout(() => setLoadingStage("hr"), 320);

      const startedAt = performance.now();

      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inputText: textToSend,
            targetRole: roleToSend,
            channel: channelToSend,
            toneLevel: levelToSend,
            language: langToSend,
          }),
        });

        const data = await res.json().catch(() => ({}));

        // Keep catharsis transition crisp (~520ms minimum unless reduced motion)
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const elapsed = performance.now() - startedAt;
        const minVisualMs = reduced ? 120 : 520;
        if (elapsed < minVisualMs) {
          await new Promise((r) => window.setTimeout(r, minVisualMs - elapsed));
        }

        if (res.status === 422) {
          setResult(null);
          setErrorState({
            kind: "guardrail",
            message:
              data.error ||
              "Tarik napas dulu. Kalimat ini mengandung ancaman atau unsur yang tidak bisa kami terjemahkan. Coba fokuskan pada masalah kerjanya.",
          });
          return;
        }

        if (res.status === 429) {
          onQuotaChange(0, data.quotaLimit ?? DAILY_GUEST_LIMIT);
          setQuotaModal({ open: true, resetAt: data.resetAt });
          return;
        }

        if (!res.ok) {
          setErrorState({
            kind: "network",
            message:
              data.error ||
              "Layanan sedang tidak dapat dihubungi. Teks kamu tetap aman di layar, silakan coba lagi.",
          });
          return;
        }

        const payload = data as TranslateResponse;
        setResult(payload);
        onQuotaChange(payload.remainingQuota, payload.quotaLimit);

        // Smooth scroll to Corporate panel on mobile/tablet stacked layouts
        if (window.innerWidth < 1024 && outputPanelRef.current) {
          outputPanelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } catch {
        setErrorState({
          kind: "network",
          message:
            "Gagal terhubung ke server. Teks yang sudah kamu ketik tetap utuh, silakan coba lagi.",
        });
      } finally {
        if (loadingTimerRef.current) window.clearTimeout(loadingTimerRef.current);
        setIsLoading(false);
      }
    },
    [inputText, targetRole, channel, toneLevel, language, onQuotaChange]
  );

  // Sync external preset or parallax-band selection into workbench
  useEffect(() => {
    if (!externalPayload) return;
    if (externalPayload.inputText !== undefined) setInputText(externalPayload.inputText);
    if (externalPayload.targetRole) setTargetRole(externalPayload.targetRole);
    if (externalPayload.channel) setChannel(externalPayload.channel);
    if (externalPayload.toneLevel) setToneLevel(externalPayload.toneLevel);
    if (externalPayload.language) setLanguage(externalPayload.language);
    setErrorState({ kind: "none" });

    if (externalPayload.autoTranslate && externalPayload.inputText) {
      runTranslate({
        inputText: externalPayload.inputText,
        targetRole: externalPayload.targetRole ?? targetRole,
        channel: externalPayload.channel ?? channel,
        toneLevel: externalPayload.toneLevel ?? toneLevel,
        language: externalPayload.language ?? language,
      });
    } else {
      textareaRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPayload?.nonce]);

  // Escape handler for Quota Modal
  useEffect(() => {
    if (!quotaModal.open) return;
    quotaCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuotaModal({ open: false });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quotaModal.open]);

  const handleInputChange = (nextValue: string) => {
    setInputText(nextValue);
    if (errorState.kind === "validation" && nextValue.trim().length >= MIN_INPUT_CHARS) {
      setErrorState({ kind: "none" });
    }
    // Track rolling keystroke WPM burst over the last 4 seconds
    const now = Date.now();
    const recent = keystrokeTimesRef.current.filter((t) => now - t < 4000);
    recent.push(now);
    keystrokeTimesRef.current = recent;
    if (recent.length >= 4) {
      const spanMin = Math.max(0.015, (now - recent[0]) / 60000);
      const estimatedWpm = Math.round(recent.length / 5 / spanMin);
      setWpmBurst(Math.min(140, estimatedWpm));
    } else {
      setWpmBurst(0);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      fireMetricEvent(result.requestId, "copiedOutput");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorState({
        kind: "network",
        message: "Browser memblokir akses clipboard. Kamu bisa menyalin teks secara manual.",
      });
    }
  };

  const handleTryExample = () => {
    setInputText(EXAMPLE_PRESET.sampleInput);
    setTargetRole(EXAMPLE_PRESET.targetRole);
    setChannel(EXAMPLE_PRESET.channel);
    setToneLevel(EXAMPLE_PRESET.toneLevel);
    setLanguage(EXAMPLE_PRESET.language);
    runTranslate({
      inputText: EXAMPLE_PRESET.sampleInput,
      targetRole: EXAMPLE_PRESET.targetRole,
      channel: EXAMPLE_PRESET.channel,
      toneLevel: EXAMPLE_PRESET.toneLevel,
      language: EXAMPLE_PRESET.language,
    });
  };

  const outputLines = useMemo(
    () => (result ? result.translatedText.split("\n") : []),
    [result]
  );

  const formattedReset = useMemo(() => {
    if (!quotaModal.resetAt) return "00.00 WIB besok";
    try {
      return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(new Date(quotaModal.resetAt)) + " WIB";
    } catch {
      return "00.00 WIB besok";
    }
  }, [quotaModal.resetAt]);

  return (
    <section
      id="workspace"
      aria-label="Ruang kerja penerjemah emosi ke bahasa korporat"
      className="relative grid w-full grid-cols-1 border-b border-zinc-200 lg:min-h-[calc(100dvh-52px)] lg:grid-cols-2"
    >
      {/* Center 1px Swiss Divider with Catharsis Cool Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-zinc-800 overflow-hidden"
      >
        {isLoading && (
          <div
            key={sweepKey}
            className="animate-catharsis-sweep h-1/2 w-full bg-gradient-to-b from-transparent via-zinc-100 to-transparent"
          />
        )}
      </div>

      {/* ZONA WRATH (Left / Top — Dark Charcoal) */}
      <div className="zone-wrath flex flex-col justify-between bg-[#0C0C0E] px-5 py-6 text-[#F4F4F5] sm:px-8 lg:px-10 lg:py-8">
        <div className="flex flex-1 flex-col">
          {/* Heading + Live 20-Segment Equalizer Rage Meter */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <h1 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.025em] text-[#F4F4F5]">
                Tumpahkan emosimu di sini
              </h1>
              <p className="mt-1 text-[13px] text-[#A1A1AA]">
                Ketik mentah-mentah. Teks tidak disimpan di server.
              </p>
            </div>

            <div
              className="flex flex-col items-end gap-1.5"
              aria-live="polite"
              aria-label={`Skor emosi ${rage.score} dari 100, tingkat ${rage.label}`}
            >
              <div className="flex items-center gap-2 font-mono text-[12px] font-bold tabular-nums">
                <span style={{ color: rage.textColor }}>{rage.label}</span>
                <span className="text-[#F4F4F5]">{String(rage.score).padStart(2, "0")}/100</span>
              </div>
              <div className="flex items-center gap-[3px]" aria-hidden="true">
                {Array.from({ length: 20 }).map((_, i) => {
                  const active = i < rage.segmentsFilled;
                  return (
                    <span
                      key={i}
                      className="h-3 w-1.5 transition-colors duration-150"
                      style={{
                        backgroundColor: active ? rage.barColor : "#27272A",
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Rage Box Input */}
          <div className="mt-5 flex flex-1 flex-col">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="rage-input"
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
              >
                01 / Kotak Pelampiasan
              </label>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                  {inputText.length}/{MAX_INPUT_CHARS}
                </span>
                {inputText.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputText("");
                      setWpmBurst(0);
                      setErrorState({ kind: "none" });
                      textareaRef.current?.focus();
                    }}
                    className="min-h-[32px] px-2 font-mono text-[11px] font-medium text-[#A1A1AA] underline underline-offset-4 hover:text-[#F4F4F5]"
                  >
                    Bersihkan
                  </button>
                )}
              </div>
            </div>

            <div
              className="flex flex-1 flex-col rounded-md border bg-[#141418] transition-[border-color,box-shadow] duration-200"
              style={{
                borderColor: rage.borderColor,
                boxShadow:
                  rage.score >= 61 ? `0 0 0 1px ${rage.borderColor}55` : "none",
              }}
            >
              <textarea
                ref={textareaRef}
                id="rage-input"
                name="inputText"
                value={inputText}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    runTranslate();
                  }
                }}
                maxLength={MAX_INPUT_CHARS}
                rows={6}
                placeholder="Contoh: Revisi mulu gak kelar-kelar, ini udah di luar kesepakatan awal woy! Bayar dulu invoice sebelumnya baru gue kerjain."
                aria-invalid={errorState.kind === "validation"}
                aria-describedby="rage-helper"
                className={`min-h-[168px] flex-1 w-full resize-none bg-transparent p-4 text-[16px] sm:text-[18px] leading-[1.55] font-medium tracking-[-0.01em] text-[#F4F4F5] placeholder:text-[#A1A1AA]/70 focus:outline-none transition-[opacity,filter] duration-300 ${
                  isLoading ? "opacity-45 blur-[2px]" : "opacity-100"
                }`}
              />
              <div
                id="rage-helper"
                className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/90 px-4 py-2 font-mono text-[11px] text-[#A1A1AA]"
              >
                <span>
                  {errorState.kind === "validation"
                    ? errorState.message
                    : "Tekan Ctrl+Enter untuk langsung terjemahkan"}
                </span>
                <span>Sensor nama & nominal aktif di Kartu Viral</span>
              </div>
            </div>
          </div>

          {/* 3-Click Control Bar */}
          <div className="mt-5 space-y-4">
            {/* Penerima */}
            <div>
              <span
                id="role-label"
                className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
              >
                02 / Penerima Pesan
              </span>
              <div
                role="group"
                aria-labelledby="role-label"
                className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap"
              >
                {TARGET_ROLES.map((role) => {
                  const active = targetRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setTargetRole(role.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] shrink-0 rounded-md border px-3.5 text-[13px] font-semibold transition-colors ${
                        active
                          ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                          : "border-zinc-700 bg-[#141418] text-[#F4F4F5] hover:border-zinc-500 active:bg-zinc-800"
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kanal + Bahasa */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <span
                  id="channel-label"
                  className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  03 / Kanal Kirim
                </span>
                <div
                  role="group"
                  aria-labelledby="channel-label"
                  className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap"
                >
                  {CHANNELS.map((ch) => {
                    const active = channel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setChannel(ch.id)}
                        aria-pressed={active}
                        className={`min-h-[44px] shrink-0 rounded-md border px-3.5 text-[13px] font-semibold transition-colors ${
                          active
                            ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                            : "border-zinc-700 bg-[#141418] text-[#F4F4F5] hover:border-zinc-500 active:bg-zinc-800"
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span
                  id="lang-label"
                  className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Bahasa
                </span>
                <div role="group" aria-labelledby="lang-label" className="flex gap-2">
                  {(["ID", "EN"] as Language[]).map((lang) => {
                    const active = language === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        aria-pressed={active}
                        className={`min-h-[44px] min-w-[48px] rounded-md border px-3 font-mono text-[12px] font-bold transition-colors ${
                          active
                            ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                            : "border-zinc-700 bg-[#141418] text-[#F4F4F5] hover:border-zinc-500"
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Stepped 4-Level Ketajaman Slider */}
            <div className="rounded-md border border-zinc-800 bg-[#141418] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="tone-slider"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  04 / Level Ketajaman Bahasa
                </label>
                <span className="font-mono text-[12px] font-bold text-[#F4F4F5]">
                  Level {activeTone.level}: {activeTone.name}
                </span>
              </div>

              <input
                id="tone-slider"
                type="range"
                min={1}
                max={4}
                step={1}
                value={toneLevel}
                onChange={(e) => setToneLevel(Number(e.target.value) as ToneLevel)}
                aria-valuetext={`Level ${activeTone.level}: ${activeTone.name}`}
                className="sd-range mt-2"
              />

              {/* Single-pointer accessible buttons matching each tick (WCAG 2.5.7) */}
              <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {TONE_LEVELS.map((t) => {
                  const active = toneLevel === t.level;
                  return (
                    <button
                      key={t.level}
                      type="button"
                      onClick={() => setToneLevel(t.level)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-md border px-2 text-left text-[12px] font-medium transition-colors ${
                        active
                          ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B] font-semibold"
                          : "border-zinc-800 bg-[#0C0C0E] text-[#A1A1AA] hover:border-zinc-600 hover:text-[#F4F4F5]"
                      }`}
                    >
                      <span className="font-mono text-[10px] mr-1">{t.level}.</span>
                      {t.shortName}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 border-t border-zinc-800 pt-2.5 text-[12px] leading-relaxed text-[#A1A1AA]">
                {activeTone.preview}
              </p>
            </div>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => runTranslate()}
            disabled={!canSubmit}
            title={
              trimmedLength < MIN_INPUT_CHARS
                ? "Tumpahkan minimal satu kalimat dulu."
                : "Terjemahkan ke bahasa korporat"
            }
            className="flex h-[52px] w-full items-center justify-between rounded-md bg-[#F4F4F5] px-5 text-[15px] font-bold tracking-[-0.01em] text-[#09090B] transition-colors hover:bg-white active:bg-zinc-200 disabled:bg-zinc-800 disabled:text-[#A1A1AA]"
          >
            <span>
              {isLoading
                ? loadingStage === "cool"
                  ? "Mendinginkan emosi..."
                  : "Menyusun alibi HR..."
                : "Dinginkan & Terjemahkan"}
            </span>
            <span className="font-mono text-[12px] font-semibold opacity-75">
              {isLoading ? "PROSES" : "Ctrl+↵"}
            </span>
          </button>
          {trimmedLength > 0 && trimmedLength < MIN_INPUT_CHARS && (
            <p className="mt-2 font-mono text-[11px] text-[#A1A1AA]">
              Tumpahkan minimal satu kalimat dulu ({MIN_INPUT_CHARS - trimmedLength} karakter lagi).
            </p>
          )}
        </div>
      </div>

      {/* ZONA CORPORATE (Right / Bottom — Swiss Paper) */}
      <section
        ref={outputPanelRef}
        id="corporate-panel"
        aria-label="Hasil terjemahan korporat"
        className="flex flex-col justify-between bg-[#FAFAFA] px-5 py-6 text-[#09090B] sm:px-8 lg:px-10 lg:py-8"
      >
        <div className="flex flex-1 flex-col">
          {/* Output Header + HR Safety Audit Stamp */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                Lembar Keluaran Korporat
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold tracking-[-0.02em] text-[#09090B]">
                Draf Siap Kirim
              </h2>
            </div>

            {result ? (
              <div
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[12px] font-bold tabular-nums ${
                  result.hrSafetyScore >= 85
                    ? "border-[#047857]/30 bg-emerald-50 text-[#047857]"
                    : "border-[#B45309]/30 bg-amber-50 text-[#B45309]"
                }`}
              >
                {result.hrSafetyScore >= 85 ? (
                  <ShieldCheckIcon className="w-4 h-4" />
                ) : (
                  <AlertTriangleIcon className="w-4 h-4" />
                )}
                <span>
                  [ {result.hrSafetyScore >= 85 ? "HR SAFE" : "PERHATIAN HR"}:{" "}
                  {result.hrSafetyScore}% ]
                </span>
              </div>
            ) : (
              <span className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#52525B]">
                [ MENUNGGU INPUT ]
              </span>
            )}
          </div>

          {/* Output Body: 4 Explicit States (Loading / Guardrail / Network Error / Result / Empty) */}
          <div className="mt-5 flex flex-1 flex-col" aria-live="polite">
            {isLoading ? (
              <div className="flex flex-1 flex-col justify-between rounded-md border border-zinc-200 bg-white p-6">
                <div>
                  <p className="font-mono text-[12px] font-semibold text-[#09090B]">
                    {loadingStage === "cool"
                      ? "Menetralkan kata emosional..."
                      : "Menyelaraskan nada dengan tingkat aman HR..."}
                  </p>
                  <div className="mt-5 space-y-3" aria-hidden="true">
                    <div className="h-4 w-3/4 bg-zinc-200" />
                    <div className="h-4 w-full bg-zinc-100" />
                    <div className="h-4 w-5/6 bg-zinc-100" />
                    <div className="h-4 w-2/3 bg-zinc-100" />
                  </div>
                </div>
                <p className="mt-8 font-mono text-[11px] text-[#52525B]">
                  Mode Zero-Log aktif. Memproses langsung di memori tanpa pencatatan teks.
                </p>
              </div>
            ) : errorState.kind === "guardrail" ? (
              <div
                role="alert"
                className="flex flex-1 flex-col justify-between rounded-md border border-zinc-300 bg-white p-6"
              >
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-[12px] font-bold text-[#09090B]">
                    <AlertTriangleIcon className="w-4 h-4" />
                    <span>[ BATAS KEAMANAN AKTIF ]</span>
                  </div>
                  <p className="mt-4 text-[16px] leading-[1.65] text-[#09090B]">
                    {errorState.message}
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorState({ kind: "none" });
                      textareaRef.current?.focus();
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-md border border-zinc-300 bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] hover:bg-zinc-100"
                  >
                    Ubah kalimat di panel kiri
                  </button>
                </div>
              </div>
            ) : errorState.kind === "network" ? (
              <div
                role="alert"
                className="flex flex-1 flex-col justify-between rounded-md border border-zinc-300 bg-white p-6"
              >
                <div>
                  <span className="font-mono text-[12px] font-bold text-[#B45309]">
                    [ KENDALA KONEKSI ]
                  </span>
                  <p className="mt-3 text-[15px] leading-[1.65] text-[#09090B]">
                    {errorState.message}
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => runTranslate()}
                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white hover:bg-slate-800"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            ) : result ? (
              <div className="flex flex-1 flex-col justify-between gap-5">
                <div className="flex-1 rounded-md border border-zinc-200 bg-white p-5 sm:p-6">
                  <div className="space-y-2.5 text-[15px] sm:text-[17px] leading-[1.65] text-[#09090B]">
                    {outputLines.map((line, index) => (
                      <p
                        key={`${result.requestId}-${index}`}
                        className="animate-reveal-line min-h-[1em]"
                        style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
                      >
                        {line || "\u00A0"}
                      </p>
                    ))}
                  </div>

                  <p className="mt-5 border-t border-zinc-200 pt-3 text-[13px] leading-relaxed text-[#52525B]">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#09090B] mr-2">
                      Analisis HR:
                    </span>
                    {result.hrSafetyNote}
                  </p>
                </div>

                {/* Strategy Note Box — Swiss hairline structural card */}
                <div className="rounded-md border border-zinc-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                      Catatan Strategi
                    </span>
                    <span className="font-mono text-[11px] text-[#52525B]">
                      {result.engine === "ai" ? "LLM API" : "Mesin Korporat Lokal"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#09090B]">
                    {result.strategyNote}
                  </p>
                </div>
              </div>
            ) : (
              /* Empty State: Ruled Swiss Sheet with 1 Real Actionable Example */
              <div className="flex flex-1 flex-col justify-between rounded-md border border-zinc-200 bg-white p-5 sm:p-6">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                    Contoh Transformasi Nyata
                  </span>
                  <div className="mt-4 divide-y divide-zinc-200 border border-zinc-200">
                    <div className="bg-[#0C0C0E] p-4 text-[#F4F4F5]">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#A1A1AA]">
                        INPUT MENTAH (KLIEN / WHATSAPP)
                      </span>
                      <p className="mt-1.5 text-[14px] leading-relaxed">
                        &ldquo;{EXAMPLE_PRESET.sampleInput}&rdquo;
                      </p>
                    </div>
                    <div className="bg-white p-4 text-[#09090B]">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#047857]">
                        HASIL LEVEL 2: TEGAS PROFESIONAL
                      </span>
                      <p className="mt-1.5 text-[14px] leading-[1.65] text-[#09090B]">
                        &ldquo;Terima kasih atas masukannya. Meninjau kembali ruang lingkup yang
                        kita sepakati di awal, penyesuaian ini masuk ke kategori penambahan fitur.
                        Saya siap mengerjakannya segera setelah penyesuaian invoice dan termin
                        sebelumnya terselesaikan.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4">
                  <p className="text-[13px] text-[#52525B]">
                    Belum tahu mulai dari mana? Muat contoh di atas ke kotak kiri.
                  </p>
                  <button
                    type="button"
                    onClick={handleTryExample}
                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800 active:bg-slate-950"
                  >
                    Coba Contoh Ini
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-5 border-t border-zinc-200 pt-4">
          {levelPickerOpen && result && (
            <div
              className="mb-3 rounded-md border border-zinc-200 bg-white p-3"
              aria-label="Pilih ulang level ketajaman"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                  Regenerasi cepat ke level lain
                </span>
                <button
                  type="button"
                  onClick={() => setLevelPickerOpen(false)}
                  aria-label="Tutup pemilih level"
                  className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded text-[#52525B] hover:text-[#09090B]"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TONE_LEVELS.map((t) => (
                  <button
                    key={t.level}
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setToneLevel(t.level);
                      runTranslate({ toneLevel: t.level });
                    }}
                    className={`min-h-[44px] rounded-md border px-2.5 text-[12px] font-semibold transition-colors ${
                      toneLevel === t.level
                        ? "border-[#0F172A] bg-[#0F172A] text-white"
                        : "border-zinc-300 bg-[#FAFAFA] text-[#09090B] hover:bg-zinc-100"
                    }`}
                  >
                    {t.level}. {t.shortName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!result || isLoading}
              onClick={handleCopy}
              className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md px-4 text-[14px] font-semibold transition-colors disabled:bg-zinc-200 disabled:text-[#52525B] ${
                copied
                  ? "bg-[#047857] text-white"
                  : "bg-[#0F172A] text-white hover:bg-slate-800 active:bg-slate-950"
              }`}
            >
              {copied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
              <span>{copied ? "Tersalin" : "Salin Teks"}</span>
            </button>

            <button
              type="button"
              disabled={!result || isLoading}
              onClick={() => setLevelPickerOpen((v) => !v)}
              aria-expanded={levelPickerOpen}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-[#09090B] transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-[#52525B]"
            >
              <SlidersIcon className="w-4 h-4" />
              <span>Ubah Level</span>
            </button>

            <button
              type="button"
              disabled={!result || isLoading}
              onClick={() => setShareOpen(true)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-[#09090B] transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-[#52525B]"
            >
              <ShareCardIcon className="w-4 h-4" />
              <span>Buat Kartu Viral</span>
            </button>
          </div>
        </div>
      </section>

      {/* Share Card Export Modal */}
      {result && (
        <ShareCardModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          rawInput={inputText}
          censoredInput={result.censoredInput}
          translatedText={result.translatedText}
          toneLevel={toneLevel}
          hrSafetyScore={result.hrSafetyScore}
          onDownloaded={() => fireMetricEvent(result.requestId, "sharedCard")}
        />
      )}

      {/* Quota Exhausted Modal (429) */}
      {quotaModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuotaModal({ open: false });
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quota-modal-title"
            className="w-full max-w-md rounded-md border border-zinc-300 bg-white p-6 text-[#09090B]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">
                  Batas Harian Tercapai
                </span>
                <h2 id="quota-modal-title" className="mt-1 text-[18px] font-bold tracking-[-0.02em]">
                  Emosimu hari ini cukup tinggi (5/5 terpakai).
                </h2>
              </div>
              <button
                ref={quotaCloseRef}
                type="button"
                onClick={() => setQuotaModal({ open: false })}
                aria-label="Tutup pemberitahuan kuota"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-zinc-200 text-[#09090B] hover:bg-zinc-100"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-3 text-[14px] leading-relaxed text-[#52525B]">
              Kuota gratis harian akan direset otomatis pukul{" "}
              <span className="font-mono font-semibold text-[#09090B]">{formattedReset}</span>.
              Paket kredit QRIS dan akun tambahan disiapkan pada rilis Fase 2.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/pricing"
                onClick={() => setQuotaModal({ open: false })}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white hover:bg-slate-800"
              >
                Lihat Rencana Paket
              </Link>
              <button
                type="button"
                onClick={() => setQuotaModal({ open: false })}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-[#09090B] hover:bg-zinc-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
