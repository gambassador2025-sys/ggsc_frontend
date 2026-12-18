import { useEffect } from "react";
import { createPortal } from "react-dom";

export interface LightboxItem {
  src: string;
  title: string;
  caption?: string;
}

interface ExhibitLightboxProps {
  items: LightboxItem[];
  index: number;
  heading: string;
  onIndex: (next: number) => void;
  onClose: () => void;
}

export default function ExhibitLightbox({ items, index, heading, onIndex, onClose }: ExhibitLightboxProps) {
  const item = items[index];
  const prev = (index - 1 + items.length) % items.length;
  const next = (index + 1) % items.length;

  useEffect(() => {
    document.body.classList.add("modal-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndex(prev);
      if (e.key === "ArrowRight") onIndex(next);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [next, onClose, onIndex, prev]);

  return createPortal(
    <div
      className="animate-in fade-in fixed inset-0 z-[100] bg-[#0A1223]/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        className="animate-in zoom-in-95 relative max-w-4xl w-full max-h-full flex flex-col rounded-2xl overflow-hidden bg-[#0f1b33] border border-[#c9a24a]/45 shadow-[0_30px_90px_rgba(0,0,0,0.65)] text-[#FCFBF9]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c9a24a] truncate">{heading}</p>
            <h3 className="text-lg sm:text-2xl uppercase tracking-wide truncate">{item.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="shrink-0 w-9 h-9 rounded-full bg-white/10 hover:bg-[#c9a24a] hover:text-[#0A1223] text-sm transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 bg-[#070d1a] flex items-center justify-center overflow-hidden">
          <img src={item.src} alt={item.title} decoding="async" className="max-h-[68vh] w-full object-contain" />
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#0c1629] border-t border-white/10">
          <p className="text-xs sm:text-sm text-[#E6EDF7]/85 leading-relaxed min-w-0">{item.caption}</p>
          {items.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onIndex(prev)}
                aria-label="Previous"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs uppercase tracking-wider cursor-pointer"
              >
                ←
              </button>
              <span className="font-mono text-xs text-[#c9a24a]">
                {index + 1}/{items.length}
              </span>
              <button
                type="button"
                onClick={() => onIndex(next)}
                aria-label="Next"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs uppercase tracking-wider cursor-pointer"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
