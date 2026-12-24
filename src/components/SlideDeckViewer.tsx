"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  X,
} from "lucide-react";

interface SlideDeckViewerProps {
  title: string;
  slidePaths: string[];
  pdfOpenHref: string;
  pdfDownloadHref: string;
  downloadLabel: string;
  darkSurface?: boolean;
}

export function SlideDeckViewer({
  title,
  slidePaths,
  pdfOpenHref,
  pdfDownloadHref,
  downloadLabel,
  darkSurface = false,
}: SlideDeckViewerProps) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = slidePaths.length;

  const prev = () => setIndex((i) => (i === 0 ? total - 1 : i - 1));
  const next = () => setIndex((i) => (i === total - 1 ? 0 : i + 1));

  // Preload adjacent slides for instant flipping
  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextIdx = index === total - 1 ? 0 : index + 1;
    const prevIdx = index === 0 ? total - 1 : index - 1;
    [slidePaths[nextIdx], slidePaths[prevIdx]].forEach((src) => {
      if (src) {
        const img = new window.Image();
        img.src = src;
      }
    });
  }, [index, slidePaths, total]);

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) next();
      else prev();
    }
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <div
        className={`mt-8 overflow-hidden border ${
          darkSurface
            ? "border-[#222533] bg-[#0B0C10]"
            : "border-[#E2E1DC] bg-[#14151C]"
        }`}
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222533] bg-[#0B0C10] px-3.5 py-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#A1A4B5] sm:px-5 sm:text-[11px]">
          <span className="font-semibold text-[#9E6BFF]">
            Slide {pad(index + 1)} / {pad(total)} · {title}
          </span>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={pdfOpenHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#9E6BFF] hover:underline"
            >
              Open PDF
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={pdfDownloadHref}
              download
              className="inline-flex items-center gap-1 font-semibold text-[#F7F7F5] hover:underline"
            >
              {downloadLabel}
              <ArrowDownToLine className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Slide Stage (16:9, swipeable on phones, tap to expand) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative select-none bg-[#111218]"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="Click to expand full screen"
            className="block w-full cursor-zoom-in"
          >
            <img
              src={slidePaths[index]}
              alt={`${title} — Slide ${index + 1} of ${total}`}
              className="block aspect-video w-full object-contain"
            />
          </button>

          {/* Subtle Expand Badge */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Expand slide full screen"
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 border border-[#2D3142] bg-[#0B0C10]/85 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F7F7F5] backdrop-blur transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF]"
          >
            <Maximize2 className="h-3 w-3" />
            <span className="hidden sm:inline">Expand</span>
          </button>
        </div>

        {/* Bottom Controls (Thumb-friendly on mobile + Desktop) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#222533] bg-[#0B0C10] px-3.5 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              className="inline-flex items-center gap-1.5 border border-[#2E3245] bg-[#141722] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F7F7F5] transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-1.5 bg-[#6F00FF] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#5D00D6]"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Progress Bar + Swipe Hint */}
          <div className="flex flex-1 items-center justify-end gap-3">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.1em] text-[#66697B] sm:inline">
              Swipe or tap Next
            </span>
            <div className="h-1.5 w-28 overflow-hidden bg-[#1D2030] sm:w-44">
              <div
                className="h-full bg-[#6F00FF] transition-all duration-200"
                style={{ width: `${((index + 1) / total) * 100}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#A1A4B5]">
              {pad(index + 1)}/{pad(total)}
            </span>
          </div>
        </div>
      </div>

      {/* Full-Screen Lightbox */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070A]/95 p-3 backdrop-blur sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1260px] border border-[#222533] bg-[#0D0E10]"
          >
            <div className="flex items-center justify-between border-b border-[#222533] bg-[#12141C] px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] sm:px-4">
              <span className="font-semibold text-[#9E6BFF]">
                {pad(index + 1)} / {pad(total)} · {title}
              </span>
              <span className="hidden font-mono text-[10px] text-[#66697B] sm:inline">
                Swipe or use arrows
              </span>
            </div>
            <img
              src={slidePaths[index]}
              alt={`${title} — Slide ${index + 1} of ${total}`}
              className="block max-h-[74vh] w-full bg-[#0B0C10] object-contain"
            />
            <div className="flex items-center justify-between gap-2 border-t border-[#222533] bg-[#12141C] px-3.5 py-3 font-mono text-[11px] uppercase tracking-[0.1em] sm:px-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  className="inline-flex items-center gap-1.5 border border-[#363A4F] bg-[#141722] px-4 py-2.5 font-semibold text-[#F7F7F5] transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-1.5 bg-[#6F00FF] px-5 py-2.5 font-semibold text-white transition-colors hover:bg-[#5D00D6]"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="inline-flex items-center gap-1.5 border border-[#6F00FF] px-3.5 py-2.5 font-semibold text-[#9E6BFF] transition-colors hover:bg-[#6F00FF]/20"
              >
                Close
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
