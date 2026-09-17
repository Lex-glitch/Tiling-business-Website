import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { COMPANY, LOGO_URL } from "@/lib/site";

const NAV = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Gallery", href: "#gallery" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = (href) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      data-testid="site-nav"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-md border-b border-brand-line" : "bg-white/80 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-3 md:py-4 flex items-center justify-between">
        <button
          onClick={() => handleClick("#home")}
          className="flex items-center gap-3"
          data-testid="nav-logo"
        >
          <img src={LOGO_URL} alt="Groove & Grout logo" className="w-11 h-11 object-contain" />
          <div className="hidden sm:flex flex-col leading-tight text-left">
            <span className="font-display text-lg font-semibold text-brand-navy">{COMPANY.name}</span>
            <span className="text-[10px] tracking-[0.2em] uppercase text-brand-orange font-medium">{COMPANY.tagline}</span>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-10">
          {NAV.map((n) => (
            <button
              key={n.href}
              onClick={() => handleClick(n.href)}
              data-testid={`nav-link-${n.label.toLowerCase()}`}
              className="text-sm font-medium text-brand-navy hover:text-brand-orange transition-colors"
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={`tel:${COMPANY.phoneHref}`}
            data-testid="nav-phone-btn"
            className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-brand-navy hover:text-brand-orange transition-colors"
          >
            <Phone size={16} /> {COMPANY.phone}
          </a>
          <button
            onClick={() => handleClick("#contact")}
            data-testid="nav-cta-quote"
            className="hidden md:inline-flex bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-medium px-5 py-2.5 transition-colors"
          >
            Get a Quote
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden text-brand-navy p-2"
            data-testid="nav-mobile-toggle"
            aria-label="toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-brand-line" data-testid="nav-mobile-menu">
          <div className="px-6 py-4 flex flex-col gap-3">
            {NAV.map((n) => (
              <button
                key={n.href}
                onClick={() => handleClick(n.href)}
                data-testid={`nav-mobile-${n.label.toLowerCase()}`}
                className="text-left py-2 text-base font-medium text-brand-navy hover:text-brand-orange"
              >
                {n.label}
              </button>
            ))}
            <a
              href={`tel:${COMPANY.phoneHref}`}
              className="py-2 text-base font-medium text-brand-orange"
              data-testid="nav-mobile-phone"
            >
              {COMPANY.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
