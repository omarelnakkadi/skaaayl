"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
} from "lucide-react";

const WEB_DECK_PATH = "/Skaaayl_B2B_ACQ_Pitch_Deck_Web.pdf";
const FULL_DECK_PATH = "/Skaaayl_B2B_ACQ_Pitch_Deck.pdf";

const APP_SHOTS = [
  { step: "01", title: "Open the Web App", src: "/app_shot_1.png" },
  { step: "02", title: "Drop a Rough Concept", src: "/app_shot_2.png" },
  { step: "03", title: "Oriented Coaching", src: "/app_shot_3.png" },
  { step: "04", title: "Gated Progress & Founder File", src: "/app_shot_4.png" },
];

export function LandingPage() {
  const [activeShot, setActiveShot] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const current = APP_SHOTS[activeShot];

  const prevShot = () =>
    setActiveShot((i) => (i === 0 ? APP_SHOTS.length - 1 : i - 1));
  const nextShot = () =>
    setActiveShot((i) => (i === APP_SHOTS.length - 1 ? 0 : i + 1));

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") prevShot();
      if (e.key === "ArrowRight") nextShot();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#0B0C10] text-[#F7F7F5] font-sans">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#222533] bg-[#0B0C10]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:h-16 sm:px-8 sm:py-0">
          <a
            href="#what-it-is"
            className="text-base font-extrabold tracking-[0.14em] text-[#F7F7F5]"
          >
            SKAAAYL
          </a>
          <nav className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em] sm:gap-7 sm:text-[11px]">
            <a
              href="#what-it-is"
              className="text-[#A1A4B5] transition-colors hover:text-[#F7F7F5]"
            >
              What It Is
            </a>
            <a
              href="#how-it-works"
              className="text-[#A1A4B5] transition-colors hover:text-[#F7F7F5]"
            >
              The Way It Works
            </a>
            <Link
              href="/app"
              className="bg-[#6F00FF] px-3 py-2 font-semibold text-white transition-colors hover:bg-[#5D00D6] sm:px-3.5"
            >
              Demo
            </Link>
          </nav>
        </div>
      </header>

      {/* 1. WHAT IT IS */}
      <section
        id="what-it-is"
        className="border-b border-[#222533] bg-[#0B0C10] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9E6BFF]">
            01 · What It Is
          </div>
          <h1 className="max-w-[920px] text-[31px] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#F7F7F5] sm:text-[52px]">
            Give them a proven step-by-step plan to make sure their business can
            make money before lending them any money yourself.
          </h1>
          <div className="my-6 h-[2px] w-16 bg-[#9E6BFF]" />
          <p className="max-w-[780px] text-[17px] leading-[1.5] text-[#A1A4B5] sm:text-[21px]">
            <strong className="font-semibold text-[#9E6BFF]">
              MVPs are the new business plan.
            </strong>{" "}
            Skaaayl is the done-with-you SaaS coach that walks intrapreneurial
            teams and capital-seeking founders step by step from concept to
            validated venture — developed from 1,447 startups and 500 founders.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-3.5">
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center bg-[#6F00FF] px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#5D00D6]"
            >
              Read 25-Slide Pitch Deck
            </a>
          </div>
        </div>
      </section>

      {/* 2. THE WAY IT WORKS — PITCH DECK */}
      <section
        id="how-it-works"
        className="border-b border-[#E2E1DC] bg-[#FAF9F6] py-16 text-[#0B0C10] sm:py-24"
      >
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6F00FF]">
            02 · Pitch Deck
          </div>
          <h2 className="text-[28px] font-bold leading-[1.14] tracking-[-0.028em] sm:text-[40px]">
            The 25-Slide Presentation.
          </h2>
          <p className="mt-3 max-w-[760px] text-[16px] leading-[1.5] text-[#525566] sm:text-[18px]">
            Read the clean 25-slide pitch right here — or download the full
            32-slide PDF with the 7 emotional provocative bonus slides.
          </p>

          <div className="mt-8 border border-[#E2E1DC] bg-[#14151C]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222533] bg-[#0B0C10] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#A1A4B5] sm:px-5">
              <span>Skaaayl_B2B_ACQ_Pitch_Deck_Web.pdf · 25 Pages</span>
              <div className="flex items-center gap-4">
                <a
                  href={WEB_DECK_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#9E6BFF] hover:underline"
                >
                  Open Full Screen
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={FULL_DECK_PATH}
                  download
                  className="inline-flex items-center gap-1 font-semibold text-[#F7F7F5] hover:underline"
                >
                  Download Full 32-Slide PDF (7 Bonus Slides)
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <iframe
              src={`${WEB_DECK_PATH}#view=FitH`}
              title="Skaaayl 25-Slide Pitch Deck"
              className="hidden h-[640px] w-full border-0 bg-[#14151C] sm:block"
            />
            {/* Clean Mobile PDF Card (mobile browsers don't scroll PDF iframes cleanly) */}
            <div className="flex flex-col gap-3 bg-[#14151C] p-5 sm:hidden">
              <p className="text-sm leading-relaxed text-[#A1A4B5]">
                Tap below to open the clean 25-slide presentation full-screen in
                your phone&apos;s native PDF reader.
              </p>
              <a
                href={WEB_DECK_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#6F00FF] px-5 py-3.5 text-center font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white"
              >
                Open 25-Slide Pitch Deck
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="mt-6">
            <a
              href={FULL_DECK_PATH}
              download
              className="inline-flex w-full items-center justify-center gap-2 bg-[#6F00FF] px-5 py-4 text-center font-mono text-[11px] font-semibold uppercase leading-snug tracking-[0.08em] text-white transition-colors hover:bg-[#5D00D6] sm:w-auto sm:px-6 sm:text-xs sm:tracking-[0.1em]"
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" />
              Download Full PDF Pitch Deck — WITH 7 EMOTIONAL PROVOCATIVE SLIDES BONUS!
            </a>
          </div>
        </div>
      </section>

      {/* 3. SAMPLE OUTPUT */}
      <section
        id="sample-output"
        className="border-b border-[#222533] bg-[#0B0C10] py-16 text-[#F7F7F5] sm:py-24"
      >
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="mb-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9E6BFF]">
            03 · Sample Output
          </div>
          <h2 className="text-[28px] font-bold leading-[1.14] tracking-[-0.028em] text-[#F7F7F5] sm:text-[40px]">
            What Skaaayl Produces End to End.
          </h2>
          <p className="mt-3 max-w-[760px] text-[16px] leading-[1.5] text-[#A1A4B5] sm:text-[18px]">
            This is based on a full end-to-end roleplay run (&ldquo;Calm
            Connection&rdquo;). After following all the steps in the structured
            coaching process, an investor or lender is looking at a validated
            business backed by actual numbers, tests, and customer interviews
            when deciding whether or not to invest.
          </p>

          <div className="mt-8 border border-[#222533] bg-[#14151C]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222533] bg-[#12141C] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#A1A4B5] sm:px-5">
              <span>
                Calm_Connection_10_Slide_Pitch_Deck.pdf · 10 Pages (Sample
                Output)
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="/Calm_Connection_10_Slide_Pitch_Deck.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#9E6BFF] hover:underline"
                >
                  Open Full Screen
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="/Calm_Connection_Full_Step_By_Step_Transcript.pdf"
                  download
                  className="inline-flex items-center gap-1 font-semibold text-[#F7F7F5] hover:underline"
                >
                  Download Step-by-Step Transcript PDF
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <iframe
              src="/Calm_Connection_10_Slide_Pitch_Deck.pdf#view=FitH"
              title="Calm Connection 10-Slide Sample Output Pitch Deck"
              className="hidden h-[640px] w-full border-0 bg-[#14151C] sm:block"
            />
            <div className="flex flex-col gap-3 bg-[#14151C] p-5 sm:hidden">
              <p className="text-sm leading-relaxed text-[#A1A4B5]">
                Tap below to open the 10-slide &ldquo;Calm Connection&rdquo;
                sample pitch deck full-screen on your phone.
              </p>
              <a
                href="/Calm_Connection_10_Slide_Pitch_Deck.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#6F00FF] px-5 py-3.5 text-center font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white"
              >
                Open 10-Slide Sample Pitch Deck
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/Calm_Connection_Full_Step_By_Step_Transcript.pdf"
              download
              className="inline-flex w-full items-center justify-center gap-2 bg-[#6F00FF] px-5 py-4 text-center font-mono text-[11px] font-semibold uppercase leading-snug tracking-[0.08em] text-white transition-colors hover:bg-[#5D00D6] sm:w-auto sm:px-6 sm:text-xs sm:tracking-[0.1em]"
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" />
              Download PDF to See How It Works Step by Step (320-Turn
              Transcript)
            </a>
            <a
              href="/Calm_Connection_10_Slide_Pitch_Deck.pdf"
              download
              className="inline-flex w-full items-center justify-center gap-2 border border-[#363A4F] px-5 py-4 text-center font-mono text-[11px] font-semibold uppercase leading-snug tracking-[0.08em] text-[#F7F7F5] transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF] sm:w-auto sm:px-6 sm:text-xs sm:tracking-[0.1em]"
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" />
              Download 10-Slide Sample Pitch Deck
            </a>
          </div>
        </div>
      </section>

      {/* 4. HOW THE APP WORKS (INTERACTIVE SCREENSHOT VIEWER) + OPEN WEB APP BUTTON */}
      <section
        id="demo"
        className="border-b border-[#222533] bg-[#0B0C10] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9E6BFF]">
            04 · The Way The App Works
          </div>
          <h2 className="text-[28px] font-bold leading-[1.14] tracking-[-0.028em] text-[#F7F7F5] sm:text-[40px]">
            Inside Skaaayl.
          </h2>
          <p className="mt-3 max-w-[740px] text-[16px] leading-[1.5] text-[#A1A4B5] sm:text-[18px]">
            Cycle through screenshots from the app here, or launch Skaaayl to
            try it yourself.
          </p>

          {/* Screenshot Tabs */}
          <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {APP_SHOTS.map((s, idx) => {
              const active = idx === activeShot;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveShot(idx)}
                  className={`border px-3.5 py-3 text-left font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? "border-[#6F00FF] bg-[#6F00FF]/15 text-[#F7F7F5]"
                      : "border-[#222533] bg-[#12141C] text-[#A1A4B5] hover:border-[#363A4F] hover:text-[#F7F7F5]"
                  }`}
                >
                  <span
                    className={
                      active ? "font-semibold text-[#9E6BFF]" : "text-[#66697B]"
                    }
                  >
                    {s.step}
                  </span>{" "}
                  · {s.title}
                </button>
              );
            })}
          </div>

          {/* Framed Screenshot Viewer */}
          <div className="mt-4 border border-[#222533] bg-[#0D0E10]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222533] bg-[#12141C] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.1em] sm:px-5">
              <span className="font-semibold text-[#9E6BFF]">
                {current.step} / 0{APP_SHOTS.length} · {current.title}
              </span>
              <Link
                href="/app"
                className="inline-flex items-center gap-1.5 bg-[#6F00FF] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#5D00D6]"
              >
                Launch MVP
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              title="Click to expand and cycle screenshots"
              className="block w-full cursor-zoom-in"
            >
              <img
                src={current.src}
                alt={current.title}
                className="block h-auto w-full"
              />
            </button>
          </div>

          {/* Full-Screen Lightbox Popup */}
          {lightboxOpen && (
            <div
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070A]/92 p-4 backdrop-blur sm:p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[1200px] border border-[#222533] bg-[#0D0E10]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222533] bg-[#12141C] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.1em]">
                  <span className="font-semibold text-[#9E6BFF]">
                    {current.step} / 0{APP_SHOTS.length} · {current.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevShot}
                      className="inline-flex items-center gap-1 border border-[#363A4F] px-3 py-1.5 text-[#F7F7F5] transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={nextShot}
                      className="inline-flex items-center gap-1 border border-[#363A4F] px-3 py-1.5 text-[#F7F7F5] transition-colors hover:border-[#9E6BFF] hover:text-[#9E6BFF]"
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(false)}
                      className="inline-flex items-center gap-1 border border-[#6F00FF] px-3 py-1.5 text-[#9E6BFF] transition-colors hover:bg-[#6F00FF]/20"
                    >
                      Close
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <img
                  src={current.src}
                  alt={current.title}
                  className="block max-h-[82vh] w-full bg-[#0B0C10] object-contain"
                />
              </div>
            </div>
          )}

          {/* Primary Launch Web App CTA */}
          <div className="mt-8 flex flex-col items-start justify-between gap-5 border border-[#6F00FF]/50 bg-[#6F00FF]/10 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9E6BFF]">
                LIVE WORKING MVP
              </div>
              <div className="mt-1 text-xl font-bold text-[#F7F7F5] sm:text-2xl">
                Ready to test the coach yourself?
              </div>
            </div>
            <Link
              href="/app"
              className="inline-flex w-full items-center justify-center gap-2 bg-[#6F00FF] px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#5D00D6] sm:w-auto"
            >
              Open Skaaayl Web App
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0C10] py-9 font-mono text-[11px] uppercase tracking-[0.12em] text-[#66697B]">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
          <span>SKAAAYL · PITCH HUB</span>
          <a
            href="/green-walrus.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="normal-case tracking-normal text-[#A1A4B5] underline decoration-[#6F00FF]/60 underline-offset-4 transition-colors hover:text-[#9E6BFF]"
          >
            Click this link if you&apos;d like to see an AI image of a green
            walrus.
          </a>
          <span>ACQ VENTURES</span>
        </div>
      </footer>
    </div>
  );
}
