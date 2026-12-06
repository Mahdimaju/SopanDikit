"use client";

import Link from "next/link";
import { useState } from "react";
import { CHANNELS, TARGET_ROLES, TONE_LEVELS, TargetRole, WORK_PRESETS } from "@/lib/types";

export function PresetsCatalog() {
  const [selectedRole, setSelectedRole] = useState<TargetRole | "ALL">("ALL");

  const filtered =
    selectedRole === "ALL"
      ? WORK_PRESETS
      : WORK_PRESETS.filter((p) => p.targetRole === selectedRole);

  return (
    <div>
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-2 border-y border-zinc-200 py-4">
        <span className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
          Filter Penerima:
        </span>
        <button
          type="button"
          onClick={() => setSelectedRole("ALL")}
          aria-pressed={selectedRole === "ALL"}
          className={`min-h-[44px] rounded-md border px-3.5 text-[13px] font-semibold transition-colors ${
            selectedRole === "ALL"
              ? "border-[#0F172A] bg-[#0F172A] text-white"
              : "border-zinc-300 bg-white text-[#09090B] hover:bg-zinc-100"
          }`}
        >
          Semua ({WORK_PRESETS.length})
        </button>
        {TARGET_ROLES.map((role) => {
          const count = WORK_PRESETS.filter((p) => p.targetRole === role.id).length;
          const active = selectedRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelectedRole(role.id)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-md border px-3.5 text-[13px] font-semibold transition-colors ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-white"
                  : "border-zinc-300 bg-white text-[#09090B] hover:bg-zinc-100"
              }`}
            >
              {role.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Results or Honest Empty State (R-27) */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-md border border-zinc-200 bg-white p-8">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
            Belum Ada Preset Untuk Kategori Ini
          </p>
          <p className="mt-2 text-[15px] text-[#09090B]">
            Preset khusus penerima ini belum ditambahkan. Kamu tetap bisa mengetik langsung di Ruang
            Kerja dan memilih penerima yang sesuai.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole("ALL")}
              className="inline-flex min-h-[44px] items-center rounded-md border border-zinc-300 bg-white px-4 text-[13px] font-semibold text-[#09090B] hover:bg-zinc-100"
            >
              Tampilkan Semua Preset
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white hover:bg-slate-800"
            >
              Buka Ruang Kerja Kosong
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 border-b border-zinc-200">
          {filtered.map((preset, idx) => {
            const roleLabel =
              TARGET_ROLES.find((r) => r.id === preset.targetRole)?.label ?? preset.targetRole;
            const channelLabel =
              CHANNELS.find((c) => c.id === preset.channel)?.label ?? preset.channel;
            const toneLabel =
              TONE_LEVELS.find((t) => t.level === preset.toneLevel)?.name ??
              `Level ${preset.toneLevel}`;

            return (
              <li
                key={preset.id}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start"
              >
                <div className="lg:col-span-5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                    0{idx + 1} / {preset.category}
                  </span>
                  <h2 className="mt-1.5 text-[20px] font-bold tracking-[-0.02em] text-[#09090B]">
                    {preset.title}
                  </h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
                    {preset.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] font-semibold text-[#09090B]">
                    <span className="rounded border border-zinc-300 bg-white px-2 py-1">
                      {roleLabel}
                    </span>
                    <span className="rounded border border-zinc-300 bg-white px-2 py-1">
                      {channelLabel}
                    </span>
                    <span className="rounded border border-zinc-300 bg-white px-2 py-1">
                      Level {preset.toneLevel}: {toneLabel}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-md border border-zinc-800 bg-[#0C0C0E] p-4 text-[#F4F4F5]">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#A1A1AA]">
                      CONTOH KELUHAN MENTAH
                    </span>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#F4F4F5]">
                      &ldquo;{preset.sampleInput}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex lg:col-span-2 lg:justify-end">
                  <Link
                    href={`/?preset=${preset.id}`}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-slate-800 lg:w-auto"
                  >
                    Pakai Preset
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
