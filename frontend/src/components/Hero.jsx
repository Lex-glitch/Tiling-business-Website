import { ArrowRight, Phone } from "lucide-react";
import { COMPANY } from "@/lib/site";

const HERO_BG =
  "https://images.unsplash.com/photo-1661107259637-4e1c55462428?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwYmF0aHJvb20lMjB0aWxpbmd8ZW58MHx8fHwxNzgxOTQ2NDg0fDA&ixlib=rb-4.1.0&q=85";

export default function Hero() {
  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" data-testid="hero-section" className="relative min-h-[92vh] flex items-center pt-20">
      <div className="absolute inset-0 z-0">
        <img src={HERO_BG} alt="Premium tiling" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2A5C]/95 via-[#0F2A5C]/80 to-[#0F2A5C]/30" />
        <div className="absolute inset-0 diamond-pattern opacity-50" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full">
        <div className="max-w-3xl text-white py-16 fade-in">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-12 bg-brand-orange" />
            <span className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">
              Tiling & Wooden Flooring — Ireland
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold leading-[1.05] tracking-tight">
            Craftsmanship laid <br />
            <span className="text-brand-orange">tile by tile.</span>
          </h1>

          <p className="mt-8 max-w-xl text-base md:text-lg text-white/85 leading-relaxed">
            From bathroom installations and kitchen splashbacks to fitted wooden flooring,
            {" "}{COMPANY.name} delivers precise, dependable tiling work across Ireland.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => scrollTo("#contact")}
              data-testid="hero-cta-quote"
              className="group bg-brand-orange hover:bg-brand-orange-hover text-white px-8 py-4 font-medium flex items-center justify-center gap-3 transition-all"
            >
              Get a Free Quote
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => scrollTo("#gallery")}
              data-testid="hero-cta-gallery"
              className="border-2 border-white text-white hover:bg-white hover:text-brand-navy px-8 py-4 font-medium transition-all"
            >
              View Our Work
            </button>
          </div>

          <a
            href={`tel:${COMPANY.phoneHref}`}
            className="mt-10 inline-flex items-center gap-3 text-white/80 hover:text-brand-orange transition-colors"
            data-testid="hero-phone"
          >
            <Phone size={16} />
            <span className="text-sm">{COMPANY.phone}</span>
          </a>
        </div>
      </div>

      {/* Bottom decoration bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-orange via-brand-blue to-brand-orange z-10" />
    </section>
  );
}
