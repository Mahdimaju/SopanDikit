"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DAILY_GUEST_LIMIT } from "@/lib/types";
import { CloseIcon, MenuIcon } from "./Icons";

interface TopBarProps {
  remainingQuota?: number | null;
  quotaLimit?: number;
}

const NAV_ITEMS = [
  { href: "/", label: "Ruang Kerja" },
  { href: "/presets", label: "Presets" },
  { href: "/pricing", label: "Harga" },
  { href: "/privacy", label: "Privasi" },
];

export function TopBar({
  remainingQuota = null,
  quotaLimit = DAILY_GUEST_LIMIT,
}: TopBarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [fetchedQuota, setFetchedQuota] = useState<{
    remaining: number;
    limit: number;
  } | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (remainingQuota !== null) return;
    let active = true;
    fetch("/api/quota", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.remaining === "number") {
          setFetchedQuota({ remaining: data.remaining, limit: data.limit });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [remainingQuota]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const effectiveRemaining = remainingQuota ?? fetchedQuota?.remaining ?? quotaLimit;
  const effectiveLimit = remainingQuota !== null ? quotaLimit : (fetchedQuota?.limit ?? quotaLimit);

  return (
    <header className="zone-wrath sticky top-0 z-40 h-[52px] w-full border-b border-zinc-800 bg-[#0C0C0E] text-[#F4F4F5]">
      <div className="flex h-full w-full items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-[16px] sm:text-[18px] font-extrabold tracking-[-0.03em] text-[#F4F4F5] hover:text-white"
          >
            SOPANDIKIT
          </Link>

          <Link
            href="/privacy"
            title="Zero-Log aktif: teks tidak disimpan di database"
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-zinc-700 bg-[#141418] px-2 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#A1A1AA] transition-colors hover:border-zinc-500 hover:text-[#F4F4F5]"
          >
            <span
              className="h-1.5 w-1.5 bg-emerald-400"
              aria-hidden="true"
            />
            <span>ZERO-LOG</span>
          </Link>
        </div>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center px-3 text-[13px] font-medium transition-colors ${
                  isActive
                    ? "text-[#F4F4F5] underline underline-offset-8 decoration-2"
                    : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div
            className="ml-3 inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-[#141418] px-2.5 py-1 font-mono text-[12px] font-semibold tabular-nums text-[#F4F4F5]"
            aria-label={`Sisa kuota harian ${effectiveRemaining} dari ${effectiveLimit}`}
          >
            <span>
              {effectiveRemaining}/{effectiveLimit}
            </span>
            <span className="text-[#A1A1AA] font-normal">Tersisa</span>
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <span
            className="rounded-md border border-zinc-700 bg-[#141418] px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#F4F4F5]"
            aria-label={`Sisa kuota harian ${effectiveRemaining} dari ${effectiveLimit}`}
          >
            {effectiveRemaining}/{effectiveLimit}
          </span>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-[#141418] px-3 text-[13px] font-medium text-[#F4F4F5] transition-colors hover:border-zinc-500 active:bg-zinc-800"
          >
            {menuOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
            <span>{menuOpen ? "Tutup" : "Menu"}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="border-b border-zinc-800 bg-[#0C0C0E] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-[14px] font-medium transition-colors ${
                      isActive
                        ? "bg-zinc-800 text-[#F4F4F5]"
                        : "text-[#A1A1AA] hover:bg-zinc-900 hover:text-[#F4F4F5]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-[11px] text-[#A1A1AA]">AKTIF</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
