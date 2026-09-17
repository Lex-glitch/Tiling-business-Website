import { Bath, ChefHat, Layers, Grid3X3, Brush, TreePine } from "lucide-react";
import { SERVICES } from "@/lib/site";

const ICONS = { Bath, ChefHat, Layers, Grid3X3, Brush, TreePine };

export default function Services() {
  return (
    <section id="services" data-testid="services-section" className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-10 bg-brand-orange" />
              <span className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">
                What We Do
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.05] tracking-tight">
              Every cut, every line —
              <span className="text-brand-orange"> done right.</span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 flex items-end">
            <p className="text-lg text-slate-600 leading-relaxed">
              Whether you're refitting a bathroom, restoring tired grout, or laying a brand
              new floor — we treat every job like it's the front page of our portfolio.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-brand-line border border-brand-line">
          {SERVICES.map((s, idx) => {
            const Icon = ICONS[s.icon] || Grid3X3;
            return (
              <div
                key={s.title}
                data-testid={`service-card-${idx}`}
                className="group bg-white p-10 hover:bg-brand-navy hover:text-white transition-all duration-500 cursor-default"
              >
                <div className="w-14 h-14 flex items-center justify-center border-2 border-brand-navy group-hover:border-brand-orange group-hover:bg-brand-orange transition-all duration-500">
                  <Icon className="text-brand-navy group-hover:text-white transition-colors duration-500" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-2xl font-semibold mt-8 mb-3 text-brand-navy group-hover:text-white transition-colors duration-500">
                  {s.title}
                </h3>
                <p className="text-slate-600 group-hover:text-white/80 transition-colors duration-500 leading-relaxed">
                  {s.description}
                </p>
                <div className="mt-8 h-px w-12 bg-brand-orange group-hover:w-20 transition-all duration-500" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
