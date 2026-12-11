import { useEffect, useState } from "react";
import { AMBASSADOR_DROPS } from "../data/ambassadorData";

function GeminiSpark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gsa-gemini-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="35%" stopColor="#EA4335" />
          <stop offset="70%" stopColor="#FBBC05" />
          <stop offset="100%" stopColor="#34A853" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5C12.8 7.5 16.5 11.2 22.5 12C16.5 12.8 12.8 16.5 12 22.5C11.2 16.5 7.5 12.8 1.5 12C7.5 11.2 11.2 7.5 12 1.5Z"
        fill="url(#gsa-gemini-grad)"
      />
    </svg>
  );
}

export default function Ambassador() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const drop = AMBASSADOR_DROPS[activeIdx];
  const companions = AMBASSADOR_DROPS.map((item, idx) => ({ item, idx })).filter(({ idx }) => idx !== activeIdx);

  const selectDrop = (idx: number) => {
    setActiveIdx(idx);
    setStepIdx(0);
  };

  useEffect(() => {
    if (!zoomOpen) return;
    document.body.classList.add("modal-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [zoomOpen]);

  return (
    <section
      id="ambassador"
      className="relative w-full overflow-hidden bg-[#FAF9F6] px-4 py-20 text-[#0A1623] sm:px-8 sm:py-28"
    >
      {/* Subtle architectural dot paper */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(rgba(10,22,35,0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1320px]">
        {/* Editorial Masthead */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#0A1623]/15 pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="font-card-ui mb-4 inline-flex items-center gap-2.5">
              <GeminiSpark className="h-4 w-4" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#213960]">
                Google Student Ambassador Program · @ggsc_uemk
              </span>
            </div>

            <h2 className="text-[clamp(2.35rem,5.4vw,4.85rem)] uppercase leading-[0.95] tracking-tight text-[#0A1623]">
              <span className="block">Google Student</span>
              <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span>Ambassador</span>
                <span className="inline-flex h-[0.82em] w-[1.35em] overflow-hidden rounded-full border border-[#0A1623]/15 bg-white shadow-sm align-middle">
                  <img
                    src={drop.poster}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover object-top"
                  />
                </span>
                <span className="text-[#213960]">Journal</span>
              </span>
            </h2>
          </div>

          <div className="font-card-ui flex flex-col justify-between gap-4 border-t border-[#0A1623]/12 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-7 lg:pt-0">
            <p className="text-sm leading-relaxed text-[#0A1623]/75">
              A curated monthly archive of our Google Student Ambassador prompts, visual build nights, and campus sprints at UEM Kolkata.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {AMBASSADOR_DROPS.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectDrop(idx)}
                    className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all ${
                      active
                        ? "border-[#0A1623] bg-[#0A1623] text-[#FAF9F6] shadow-sm"
                        : "border-[#0A1623]/20 bg-white/80 text-[#0A1623]/75 hover:border-[#0A1623]/45 hover:text-[#0A1623]"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.accent }} />
                    <span>{item.shortMonth}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Asymmetric Pinterest Pinboard + Editorial Spread */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Tactile Pinned Poster Moodboard */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[28px] border border-[#0A1623]/10 bg-[#F2EFE8] p-5 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              {/* Subtle corner registration marks */}
              <span className="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l border-t border-[#0A1623]/25" aria-hidden="true" />
              <span className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r border-t border-[#0A1623]/25" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-[#0A1623]/25" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-[#0A1623]/25" aria-hidden="true" />

              <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                {/* Main Featured Print */}
                <div className="relative sm:col-span-8">
                  {/* Washi masking tape */}
                  <div
                    className="pointer-events-none relative z-10 mx-auto -mb-3 h-5 w-24 -rotate-2 bg-[#E8DEC5]/90 shadow-xs backdrop-blur-xs"
                    aria-hidden="true"
                  />
                  <div className="group relative bg-white p-3 pb-4 shadow-[0_22px_50px_rgba(10,22,35,0.14)] ring-1 ring-[#0A1623]/10 transition-transform duration-500 hover:-translate-y-1">
                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      aria-label={`Inspect ${drop.title} poster`}
                      className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-[#F5F2EB]"
                    >
                      <img
                        src={drop.poster}
                        alt={`${drop.title} official poster`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                      />
                    </button>
                    <div className="font-card-ui mt-3 flex items-center justify-between px-1">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0A1623]/55">
                          Issue {drop.issue} · {drop.month}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#0A1623]">{drop.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setZoomOpen(true)}
                        className="cursor-pointer rounded-full border border-[#0A1623]/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0A1623]/75 transition-colors hover:border-[#0A1623] hover:text-[#0A1623]"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>

                {/* Companion Pinned Mini-Prints */}
                <div className="grid grid-cols-2 gap-4 sm:col-span-4 sm:grid-cols-1">
                  {companions.map(({ item, idx }, cIdx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectDrop(idx)}
                      className={`group relative cursor-pointer bg-white p-2 pb-2.5 text-left shadow-[0_12px_28px_rgba(10,22,35,0.10)] ring-1 ring-[#0A1623]/10 transition-all duration-300 hover:rotate-0 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(10,22,35,0.16)] ${
                        cIdx === 0 ? "-rotate-2" : "rotate-2"
                      }`}
                    >
                      <span
                        className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full ring-2 ring-white shadow-xs"
                        style={{ backgroundColor: item.accent }}
                        aria-hidden="true"
                      />
                      <div className="aspect-[4/5] w-full overflow-hidden bg-[#F5F2EB]">
                        <img
                          src={item.poster}
                          alt={`${item.title} preview`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="font-card-ui mt-2 px-0.5">
                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#0A1623]/55">
                          {item.shortMonth}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#0A1623]">{item.title}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Dossier */}
          <div className="font-card-ui flex flex-col justify-between lg:col-span-6 lg:pt-2">
            <div>
              {/* Edition & Venue Line */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#0A1623]/70">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: drop.accent }} />
                  {drop.category}
                </span>
                <span className="text-[#0A1623]/25">·</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#213960]">
                  {drop.schedule}
                </span>
                <span className="text-[#0A1623]/25">·</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A1623]/60">
                  {drop.venue}
                </span>
              </div>

              <h3 className="font-heading mt-4 text-4xl uppercase leading-[1.02] tracking-wide text-[#0A1623] sm:text-5xl">
                {drop.title}
              </h3>

              <blockquote
                className="mt-4 border-l-2 pl-4 text-base font-medium italic text-[#0A1623]/85 sm:text-lg"
                style={{ borderColor: drop.accent }}
              >
                &ldquo;{drop.quote}&rdquo;
              </blockquote>

              <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#0A1623]/75 sm:text-base">
                {drop.summary}
              </p>

              {/* Editorial Workflow Ledger */}
              <div className="mt-8">
                <p className="font-mono mb-3 text-[10px] uppercase tracking-[0.24em] text-[#0A1623]/55">
                  How It Came Together
                </p>
                <div className="divide-y divide-[#0A1623]/12 border-y border-[#0A1623]/12">
                  {drop.steps.map((step, idx) => {
                    const isCurrent = idx === stepIdx;
                    return (
                      <button
                        key={step.code}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className="group relative flex w-full cursor-pointer items-start gap-4 py-3.5 text-left transition-colors hover:bg-[#0A1623]/[0.025]"
                      >
                        <span
                          className="mt-1.5 h-4 w-1 shrink-0 rounded-full transition-all duration-300"
                          style={{ backgroundColor: isCurrent ? drop.accent : "rgba(10,22,35,0.14)" }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0A1623] sm:text-base">
                              <span className="font-mono mr-2 text-xs text-[#0A1623]/45">{step.code}</span>
                              {step.label}
                            </span>
                            <span
                              className="font-mono text-[10px] uppercase tracking-[0.16em]"
                              style={{ color: isCurrent ? drop.accent : "#213960" }}
                            >
                              {step.tool}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-xs leading-relaxed text-[#0A1623]/70 sm:text-sm ${
                              isCurrent ? "block" : "line-clamp-1 opacity-75"
                            }`}
                          >
                            {step.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Perks & Credits */}
              <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="font-mono mb-2.5 text-[10px] uppercase tracking-[0.22em] text-[#0A1623]/55">
                    Rewards &amp; Perks
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {drop.perks.map((perk) => (
                      <span
                        key={perk}
                        className="rounded-lg border border-[#0A1623]/12 bg-white px-3 py-1.5 text-xs font-medium text-[#0A1623] shadow-[0_2px_8px_rgba(10,22,35,0.04)]"
                      >
                        {perk}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono mb-2.5 text-[10px] uppercase tracking-[0.22em] text-[#0A1623]/55">
                    {drop.leadsTitle}
                  </p>
                  <div className="flex flex-col gap-2">
                    {drop.leads.map((lead) => (
                      <div key={lead.name} className="flex items-center gap-2 text-xs text-[#0A1623] sm:text-sm">
                        <GeminiSpark className="h-3.5 w-3.5 shrink-0" />
                        <span className="font-medium">{lead.name}</span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#0A1623]/50">
                          {lead.meta}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Action & Pager */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#0A1623]/12 pt-5">
              <a
                href={drop.postUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0A1623] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#213960]"
              >
                <span>View on @ggsc_uemk</span>
                <span aria-hidden="true">↗</span>
              </a>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => selectDrop((activeIdx - 1 + AMBASSADOR_DROPS.length) % AMBASSADOR_DROPS.length)}
                  className="cursor-pointer rounded-full border border-[#0A1623]/20 bg-white px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A1623] transition-colors hover:border-[#0A1623]"
                >
                  Prev
                </button>
                <span className="font-mono text-xs text-[#0A1623]/60">
                  {drop.issue} / {String(AMBASSADOR_DROPS.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => selectDrop((activeIdx + 1) % AMBASSADOR_DROPS.length)}
                  className="cursor-pointer rounded-full border border-[#0A1623]/20 bg-white px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A1623] transition-colors hover:border-[#0A1623]"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Poster Lightbox */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${drop.title} poster preview`}
          onClick={() => setZoomOpen(false)}
          className="animate-in fade-in fixed inset-0 z-[120] flex items-center justify-center bg-[#0A1623]/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-in zoom-in-95 relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-[#FAF9F6] p-3 shadow-2xl"
          >
            <div className="font-card-ui mb-2.5 flex items-center justify-between px-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0A1623]/75">
                {drop.month} · {drop.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="cursor-pointer rounded-full border border-[#0A1623]/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#0A1623] hover:bg-[#0A1623] hover:text-[#FAF9F6]"
              >
                Close
              </button>
            </div>
            <img
              src={drop.poster}
              alt={`${drop.title} poster`}
              className="max-h-[78vh] w-full rounded-xl object-contain bg-[#F2EFE8]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
