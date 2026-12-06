"use client";

import { ReactNode, useEffect, useRef } from "react";

interface ParallaxLayerProps {
  children: ReactNode;
  /** Maximum vertical travel in pixels across viewport pass. Negative moves upward faster; positive lags behind. */
  offset?: number;
  className?: string;
}

/**
 * GPU-composited scroll parallax layer using translate3d + requestAnimationFrame.
 * Automatically disabled when prefers-reduced-motion: reduce is enabled.
 */
export function ParallaxLayer({
  children,
  offset = -32,
  className = "",
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      el.style.transform = "none";
      return;
    }

    let rafId = 0;
    let isVisible = true;

    const update = () => {
      rafId = 0;
      if (!isVisible || !el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const elementCenter = rect.top + rect.height * 0.5;
      // Normalized progress in [-1, 1] around viewport center
      const progress = Math.max(-1, Math.min(1, (elementCenter - vh * 0.5) / (vh * 0.75)));
      const y = (progress * offset).toFixed(2);
      el.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const schedule = () => {
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) schedule();
      },
      { rootMargin: "120px 0px 120px 0px" }
    );

    observer.observe(el);
    update();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.style.transform = "";
    };
  }, [offset]);

  return (
    <div ref={ref} data-parallax="true" className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
