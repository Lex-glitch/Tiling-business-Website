import { useEffect, useMemo, useState } from "react";
import { X, ArrowLeft, ArrowRight, Play } from "lucide-react";
import { api } from "@/lib/api";

const FALLBACK = [
  { id: "f1", title: "Modern Bathroom Walk-in Shower", category: "Bathroom", media_type: "image", image_url: "https://images.unsplash.com/photo-1471880504582-cf7e63045303?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwzfHxwcmVtaXVtJTIwYmF0aHJvb20lMjB0aWxpbmd8ZW58MHx8fHwxNzgxOTQ2NDg0fDA&ixlib=rb-4.1.0&q=85" },
  { id: "f2", title: "White Subway Splashback", category: "Kitchen Splashback", media_type: "image", image_url: "https://images.unsplash.com/photo-1597497522150-2f50bffea452?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHw0fHxraXRjaGVuJTIwc3BsYXNoYmFjayUyMHRpbGV8ZW58MHx8fHwxNzgxOTQ2NDg0fDA&ixlib=rb-4.1.0&q=85" },
  { id: "f3", title: "Engineered Oak Flooring", category: "Wooden Flooring", media_type: "image", image_url: "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHw0fHx3b29kZW4lMjBmbG9vcmluZyUyMGxpdmluZyUyMHJvb218ZW58MHx8fHwxNzgxOTQ2NDg0fDA&ixlib=rb-4.1.0&q=85" },
  { id: "f4", title: "Patio Porcelain Install", category: "Outdoor", media_type: "image", image_url: "https://images.pexels.com/photos/33497140/pexels-photo-33497140.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
  { id: "f5", title: "Marble Mosaic Splashback", category: "Kitchen Splashback", media_type: "image", image_url: "https://images.unsplash.com/photo-1624732945502-245fa9944996?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwzfHxraXRjaGVuJTIwc3BsYXNoYmFjayUyMHRpbGV8ZW58MHx8fHwxNzgxOTQ2NDg0fDA&ixlib=rb-4.1.0&q=85" },
  { id: "f6", title: "Herringbone Flooring", category: "Wooden Flooring", media_type: "image", image_url: "https://images.pexels.com/photos/24461264/pexels-photo-24461264.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
];

export default function Gallery() {
  const [items, setItems] = useState(FALLBACK);
  const [openIdx, setOpenIdx] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.get("/gallery").then((r) => {
      const uploaded = (r.data || []).map((x) => ({ ...x, media_type: x.media_type || "image" }));
      // Always show fallbacks + uploaded together
      setItems([...uploaded, ...FALLBACK]);
    }).catch(() => setItems(FALLBACK));
  }, []);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = filter === "All" ? items : items.filter((i) => i.category === filter);

  const next = () => setOpenIdx((i) => (i + 1) % filtered.length);
  const prev = () => setOpenIdx((i) => (i - 1 + filtered.length) % filtered.length);

  return (
    <section id="gallery" data-testid="gallery-section" className="py-24 md:py-32 bg-brand-muted">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-10 bg-brand-orange" />
              <span className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">
                Recent Work
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.05] tracking-tight">
              The portfolio.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="gallery-filters">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                data-testid={`gallery-filter-${c.replace(/\s+/g, "-").toLowerCase()}`}
                className={`px-4 py-2 text-sm font-medium border transition-colors ${
                  filter === c
                    ? "bg-brand-navy text-white border-brand-navy"
                    : "bg-white text-brand-navy border-brand-line hover:border-brand-navy"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-slate-500 py-20" data-testid="gallery-empty">No items yet.</p>
        ) : (
          <div className="masonry columns-1 md:columns-2 lg:columns-3">
            {filtered.map((it, idx) => (
              <button
                key={it.id}
                onClick={() => setOpenIdx(idx)}
                data-testid={`gallery-item-${idx}`}
                className="group block w-full overflow-hidden bg-white border border-brand-line p-0 text-left"
              >
                <div className="relative overflow-hidden">
                  {it.media_type === "video" ? (
                    <div className="relative">
                      <video
                        src={it.image_url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="bg-brand-orange/90 group-hover:bg-brand-orange w-14 h-14 flex items-center justify-center transition-colors">
                          <Play size={22} className="text-white ml-1" fill="currentColor" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={it.image_url}
                      alt={it.title}
                      className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-brand-navy/0 group-hover:bg-brand-navy/40 transition-all duration-500 flex items-end p-6 pointer-events-none">
                    <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 text-white">
                      <span className="text-xs tracking-[0.2em] uppercase text-brand-orange">{it.category}</span>
                      <h4 className="font-display text-xl mt-1">{it.title}</h4>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {openIdx !== null && filtered[openIdx] && (
        <Lightbox
          item={filtered[openIdx]}
          onClose={() => setOpenIdx(null)}
          onNext={next}
          onPrev={prev}
          count={filtered.length}
          index={openIdx}
        />
      )}
    </section>
  );
}

function Lightbox({ item, onClose, onNext, onPrev, count, index }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onNext, onPrev]);

  return (
    <div
      data-testid="gallery-lightbox"
      className="fixed inset-0 z-[60] bg-brand-navy/95 backdrop-blur-md flex items-center justify-center p-4 md:p-12"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        data-testid="lightbox-close"
        className="absolute top-6 right-6 text-white hover:text-brand-orange p-2"
        aria-label="Close"
      >
        <X size={28} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onPrev(); }}
        data-testid="lightbox-prev"
        className="absolute left-4 md:left-8 text-white hover:text-brand-orange p-3 border border-white/30 hover:border-brand-orange"
        aria-label="Previous"
      >
        <ArrowLeft size={20} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onNext(); }}
        data-testid="lightbox-next"
        className="absolute right-4 md:right-8 text-white hover:text-brand-orange p-3 border border-white/30 hover:border-brand-orange"
        aria-label="Next"
      >
        <ArrowRight size={20} />
      </button>
      <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
        {item.media_type === "video" ? (
          <video
            src={item.image_url}
            controls
            autoPlay
            className="w-full max-h-[80vh] object-contain mx-auto bg-black"
          />
        ) : (
          <img src={item.image_url} alt={item.title} className="w-full max-h-[80vh] object-contain mx-auto" />
        )}
        <div className="mt-4 flex items-center justify-between text-white">
          <div>
            <span className="text-xs tracking-[0.2em] uppercase text-brand-orange">{item.category}</span>
            <h4 className="font-display text-2xl mt-1">{item.title}</h4>
          </div>
          <span className="text-sm text-white/70">{index + 1} / {count}</span>
        </div>
      </div>
    </div>
  );
}
