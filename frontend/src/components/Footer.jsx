import { Link } from "react-router-dom";
import { Instagram, Music2 } from "lucide-react";
import { COMPANY, LOGO_URL } from "@/lib/site";

const SOCIAL_ICONS = { Instagram, Music2 };

export default function Footer() {
  return (
    <footer data-testid="site-footer" className="bg-brand-navy text-white py-14 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-10 items-start">
        <div className="md:col-span-1 flex items-start gap-4">
          <img src={LOGO_URL} alt="Groove & Grout logo" className="w-14 h-14 object-contain bg-white" />
          <div>
            <p className="font-display text-xl font-semibold">{COMPANY.name}</p>
            <p className="text-xs tracking-[0.2em] uppercase text-brand-orange mt-1">{COMPANY.tagline}</p>
          </div>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-white/80">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-brand-orange font-medium mb-3">Phone</p>
            <ul className="space-y-1">
              {COMPANY.phones.map((p) => (
                <li key={p.href}>
                  <a className="hover:text-brand-orange transition-colors" href={`tel:${p.href}`}>
                    {p.display}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-brand-orange font-medium mb-3">Email</p>
            <ul className="space-y-1">
              {COMPANY.emails.map((e) => (
                <li key={e}>
                  <a className="hover:text-brand-orange transition-colors break-all" href={`mailto:${e}`}>
                    {e}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-white/60">{COMPANY.area}</p>
          </div>
        </div>

        <div className="md:col-span-1 flex flex-col gap-5">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-brand-orange font-medium mb-3">Follow</p>
            <div className="flex flex-wrap gap-3" data-testid="footer-socials">
              {COMPANY.socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.icon] || Instagram;
                return (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`footer-social-${s.name.toLowerCase()}`}
                    title={`${s.name} — ${s.handle}`}
                    className="w-10 h-10 flex items-center justify-center border border-white/30 hover:bg-brand-orange hover:border-brand-orange transition-colors"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>
          <div className="text-xs text-white/50 mt-auto space-y-1">
            <p>© {new Date().getFullYear()} {COMPANY.name}.</p>
            <Link
              to="/admin/login"
              data-testid="footer-admin-link"
              className="text-white/40 hover:text-brand-orange tracking-[0.2em] uppercase"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
