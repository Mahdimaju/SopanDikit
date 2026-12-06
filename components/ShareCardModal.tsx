"use client";

import { useEffect, useRef, useState } from "react";
import { TONE_LEVELS, ToneLevel } from "@/lib/types";
import { CheckIcon, CloseIcon, DownloadIcon } from "./Icons";

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  rawInput: string;
  censoredInput: string;
  translatedText: string;
  toneLevel: ToneLevel;
  hrSafetyScore: number;
  onDownloaded: () => void;
}

type CardRatio = "1:1" | "9:16";

const REDACT_TOKEN_REGEX = /(\[(?:NAMA|PERUSAHAAN|NOMINAL|NO_HP|REKENING|EMAIL|SENSOR)\])/g;

function renderPreviewWithRedactions(text: string) {
  const parts = text.split(REDACT_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (REDACT_TOKEN_REGEX.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[0.82em] font-bold text-[#0C0C0E] align-baseline"
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawFittedBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  options: {
    startFontSize: number;
    minFontSize: number;
    fontWeight: number;
    textColor: string;
    highlightRedactions: boolean;
  }
) {
  let fontSize = options.startFontSize;
  let lines: string[] = [];
  let lineHeight = fontSize * 1.48;

  while (fontSize >= options.minFontSize) {
    ctx.font = `${options.fontWeight} ${fontSize}px "Plus Jakarta Sans Variable", system-ui, sans-serif`;
    lineHeight = fontSize * 1.48;
    lines = wrapCanvasLines(ctx, text, maxWidth);
    if (lines.length * lineHeight <= maxHeight) {
      break;
    }
    fontSize -= 2;
  }

  ctx.font = `${options.fontWeight} ${fontSize}px "Plus Jakarta Sans Variable", system-ui, sans-serif`;
  ctx.textBaseline = "top";

  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
  const clippedLines = lines.slice(0, maxLines);

  clippedLines.forEach((line, i) => {
    const drawY = y + i * lineHeight;
    if (!options.highlightRedactions || !REDACT_TOKEN_REGEX.test(line)) {
      ctx.fillStyle = options.textColor;
      ctx.fillText(line, x, drawY);
      return;
    }

    const segments = line.split(REDACT_TOKEN_REGEX);
    let cursorX = x;
    for (const seg of segments) {
      if (!seg) continue;
      if (REDACT_TOKEN_REGEX.test(seg)) {
        const prevFont = ctx.font;
        ctx.font = `700 ${Math.round(fontSize * 0.84)}px "JetBrains Mono Variable", monospace`;
        const w = ctx.measureText(seg).width + 14;
        const h = fontSize * 1.15;
        ctx.fillStyle = "#F4F4F5";
        ctx.fillRect(cursorX, drawY + 2, w, h);
        ctx.fillStyle = "#0C0C0E";
        ctx.fillText(seg, cursorX + 7, drawY + 5);
        cursorX += w + 4;
        ctx.font = prevFont;
      } else {
        ctx.fillStyle = options.textColor;
        ctx.fillText(seg, cursorX, drawY);
        cursorX += ctx.measureText(seg).width;
      }
    }
  });
}

function generateShareCardDataUrl(params: {
  ratio: CardRatio;
  topText: string;
  bottomText: string;
  toneLabel: string;
  toneLevel: ToneLevel;
  hrSafetyScore: number;
  highlightRedactions: boolean;
}): string {
  const width = 1080;
  const height = params.ratio === "1:1" ? 1080 : 1920;
  const topHeight = Math.round(height * 0.4);
  const padX = 72;
  const padTop = params.ratio === "1:1" ? 56 : 92;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Top 40%: Wrath dark charcoal
  ctx.fillStyle = "#0C0C0E";
  ctx.fillRect(0, 0, width, topHeight);

  // Label DI KEPALA:
  ctx.fillStyle = "#A1A1AA";
  ctx.font = `700 22px "JetBrains Mono Variable", monospace`;
  ctx.textBaseline = "top";
  ctx.fillText("DI KEPALA:", padX, padTop);

  // Top text (censored input)
  drawFittedBlock(
    ctx,
    params.topText,
    padX,
    padTop + 48,
    width - padX * 2,
    topHeight - padTop - 92,
    {
      startFontSize: params.ratio === "1:1" ? 36 : 44,
      minFontSize: 22,
      fontWeight: 600,
      textColor: "#F4F4F5",
      highlightRedactions: params.highlightRedactions,
    }
  );

  // 1px Swiss separator
  ctx.fillStyle = "#E4E4E7";
  ctx.fillRect(0, topHeight, width, 2);

  // Bottom 60%: Corporate Swiss Paper
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, topHeight + 2, width, height - topHeight - 2);

  const bottomStartY = topHeight + (params.ratio === "1:1" ? 52 : 84);

  // Label YANG DIKIRIM: + HR SAFE stamp
  ctx.fillStyle = "#52525B";
  ctx.font = `700 22px "JetBrains Mono Variable", monospace`;
  ctx.fillText("YANG DIKIRIM:", padX, bottomStartY);

  const stampText = `[ HR SAFE ${params.hrSafetyScore}% ]`;
  ctx.fillStyle = params.hrSafetyScore >= 85 ? "#047857" : "#B45309";
  const stampWidth = ctx.measureText(stampText).width;
  ctx.fillText(stampText, width - padX - stampWidth, bottomStartY);

  // Bottom text (translated corporate reply)
  const footerReserve = params.ratio === "1:1" ? 96 : 128;
  drawFittedBlock(
    ctx,
    params.bottomText,
    padX,
    bottomStartY + 52,
    width - padX * 2,
    height - (bottomStartY + 52) - footerReserve,
    {
      startFontSize: params.ratio === "1:1" ? 34 : 40,
      minFontSize: 20,
      fontWeight: 500,
      textColor: "#09090B",
      highlightRedactions: false,
    }
  );

  // Footer hairline & watermark
  const footerY = height - (params.ratio === "1:1" ? 68 : 88);
  ctx.fillStyle = "#E4E4E7";
  ctx.fillRect(padX, footerY - 22, width - padX * 2, 1);

  ctx.fillStyle = "#52525B";
  ctx.font = `600 20px "JetBrains Mono Variable", monospace`;
  ctx.fillText(
    `sopandikit.id  •  Level ${params.toneLevel}: ${params.toneLabel}  •  HR Safe ${params.hrSafetyScore}%`,
    padX,
    footerY
  );

  return canvas.toDataURL("image/png");
}

export function ShareCardModal({
  open,
  onClose,
  rawInput,
  censoredInput,
  translatedText,
  toneLevel,
  hrSafetyScore,
  onDownloaded,
}: ShareCardModalProps) {
  const [ratio, setRatio] = useState<CardRatio>("1:1");
  const [censorEnabled, setCensorEnabled] = useState(true);
  const [downloaded, setDownloaded] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const toneInfo = TONE_LEVELS.find((t) => t.level === toneLevel) ?? TONE_LEVELS[1];
  const displayTop = censorEnabled ? censoredInput : rawInput;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleDownload = () => {
    const dataUrl = generateShareCardDataUrl({
      ratio,
      topText: displayTop,
      bottomText: translatedText,
      toneLabel: toneInfo.shortName,
      toneLevel,
      hrSafetyScore,
      highlightRedactions: censorEnabled,
    });
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `sopandikit-level-${toneLevel}-${ratio === "1:1" ? "1x1" : "9x16"}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setDownloaded(true);
    onDownloaded();
    window.setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-zinc-300 bg-[#FAFAFA] text-[#09090B]"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5">
          <div>
            <h2 id="share-modal-title" className="text-[15px] font-bold tracking-[-0.02em]">
              Buat Kartu Before / After
            </h2>
            <p className="text-[12px] text-[#52525B]">
              Ekspor PNG resolusi tinggi 2x siap unggah ke X, Threads, atau TikTok.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela buat kartu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-zinc-300 bg-white text-[#09090B] transition-colors hover:bg-zinc-100"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 py-3">
          <div className="flex items-center gap-2" role="group" aria-label="Pilih rasio kartu">
            <button
              type="button"
              onClick={() => setRatio("1:1")}
              aria-pressed={ratio === "1:1"}
              className={`min-h-[44px] rounded-md border px-3.5 font-mono text-[12px] font-semibold transition-colors ${
                ratio === "1:1"
                  ? "border-[#0F172A] bg-[#0F172A] text-white"
                  : "border-zinc-300 bg-white text-[#09090B] hover:bg-zinc-100"
              }`}
            >
              1:1 Feed
            </button>
            <button
              type="button"
              onClick={() => setRatio("9:16")}
              aria-pressed={ratio === "9:16"}
              className={`min-h-[44px] rounded-md border px-3.5 font-mono text-[12px] font-semibold transition-colors ${
                ratio === "9:16"
                  ? "border-[#0F172A] bg-[#0F172A] text-white"
                  : "border-zinc-300 bg-white text-[#09090B] hover:bg-zinc-100"
              }`}
            >
              9:16 Story
            </button>
          </div>

          <label className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-[#09090B]">
            <input
              type="checkbox"
              checked={censorEnabled}
              onChange={(e) => setCensorEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
            <span>Sensor nama, nominal, & nomor HP</span>
          </label>
        </div>

        <div className="flex-1 overflow-y-auto bg-zinc-200/70 p-5">
          <div
            className={`mx-auto flex flex-col overflow-hidden border border-zinc-300 bg-white ${
              ratio === "1:1"
                ? "aspect-square w-full max-w-[440px]"
                : "aspect-[9/16] w-full max-w-[300px]"
            }`}
          >
            <div className="flex flex-[4] flex-col justify-between bg-[#0C0C0E] p-5 text-[#F4F4F5]">
              <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#A1A1AA]">
                DI KEPALA:
              </span>
              <p className="mt-2 line-clamp-5 text-[14px] leading-relaxed font-medium text-[#F4F4F5]">
                {censorEnabled ? renderPreviewWithRedactions(displayTop) : displayTop}
              </p>
            </div>
            <div className="flex flex-[6] flex-col justify-between border-t border-zinc-200 bg-white p-5 text-[#09090B]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#52525B]">
                    YANG DIKIRIM:
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      hrSafetyScore >= 85 ? "text-[#047857]" : "text-[#B45309]"
                    }`}
                  >
                    [ HR SAFE {hrSafetyScore}% ]
                  </span>
                </div>
                <p className="mt-2.5 whitespace-pre-line line-clamp-8 text-[13px] leading-[1.6] text-[#09090B]">
                  {translatedText}
                </p>
              </div>
              <div className="mt-3 border-t border-zinc-200 pt-2.5 font-mono text-[10px] font-medium text-[#52525B]">
                sopandikit.id • Level {toneLevel}: {toneInfo.shortName} • HR Safe {hrSafetyScore}%
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-white px-5 py-3.5">
          <span className="font-mono text-[11px] text-[#52525B]">
            Resolusi ekspor: {ratio === "1:1" ? "1080 x 1080 px" : "1080 x 1920 px"}
          </span>
          <button
            type="button"
            onClick={handleDownload}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-4 text-[13px] font-semibold text-white transition-colors ${
              downloaded
                ? "bg-[#047857]"
                : "bg-[#0F172A] hover:bg-slate-800 active:bg-slate-950"
            }`}
          >
            {downloaded ? (
              <>
                <CheckIcon className="w-4 h-4" />
                <span>PNG Terunduh</span>
              </>
            ) : (
              <>
                <DownloadIcon className="w-4 h-4" />
                <span>Unduh PNG (2x)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
