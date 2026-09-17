import { useState } from "react";
import { Phone, Mail, MapPin, ArrowRight, Instagram, Music2 } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiErrorDetail } from "@/lib/api";
import { COMPANY, SERVICE_OPTIONS } from "@/lib/site";

const SOCIAL_ICONS = { Instagram, Music2 };

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", services: [], message: "" });
  const [submitting, setSubmitting] = useState(false);

  const toggleService = (s) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(s)
        ? prev.services.filter((x) => x !== s)
        : [...prev.services, s],
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/contact", form);
      toast.success("Thanks — we'll get back to you within 24 hours.");
      setForm({ name: "", email: "", phone: "", services: [], message: "" });
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Could not send");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" data-testid="contact-section" className="bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Form side */}
        <div className="px-6 md:px-12 lg:px-20 py-20 md:py-28">
          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-10 bg-brand-orange" />
              <span className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">
                Get in Touch
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.05] tracking-tight">
              Start your <span className="text-brand-orange">next project.</span>
            </h2>
            <p className="mt-6 text-slate-600 leading-relaxed">
              Tell us about your space — bathroom, kitchen, floor or outdoor area —
              and we'll come back with a free, no-obligation quote.
            </p>

            <form onSubmit={submit} data-testid="contact-form" className="mt-10 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Field
                  label="Your name"
                  testId="contact-name"
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                  placeholder="Alex Murphy"
                />
                <Field
                  label="Email"
                  type="email"
                  testId="contact-email"
                  value={form.email}
                  onChange={(v) => setForm({ ...form, email: v })}
                  placeholder="you@example.com"
                />
                <Field
                  label="Phone"
                  testId="contact-phone"
                  value={form.phone}
                  onChange={(v) => setForm({ ...form, phone: v })}
                  placeholder="089 ..."
                />
                <div className="sm:col-span-1 flex flex-col justify-end text-xs text-slate-400">
                  <span>{form.services.length} service{form.services.length === 1 ? "" : "s"} selected</span>
                </div>
              </div>

              {/* Multi-select services */}
              <div>
                <label className="text-xs tracking-[0.2em] uppercase text-slate-500 block mb-3">
                  Services you're interested in (pick one or more)
                </label>
                <div className="flex flex-wrap gap-2" data-testid="contact-services-chips">
                  {SERVICE_OPTIONS.map((s) => {
                    const active = form.services.includes(s);
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => toggleService(s)}
                        data-testid={`contact-service-${s.replace(/[\s/]+/g, "-").toLowerCase()}`}
                        className={`px-4 py-2 text-sm font-medium border transition-colors ${
                          active
                            ? "bg-brand-navy text-white border-brand-navy"
                            : "bg-white text-brand-navy border-brand-line hover:border-brand-navy"
                        }`}
                      >
                        {active ? "✓ " : ""}{s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Tell us about the project</label>
                <textarea
                  data-testid="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy resize-none"
                  placeholder="Approx. size, type of tile/floor, when you'd like to start…"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                data-testid="contact-submit-btn"
                className="group bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-medium px-8 py-4 inline-flex items-center gap-3 transition-colors"
              >
                {submitting ? "Sending..." : "Send Enquiry"}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>

        {/* Info side */}
        <div className="relative bg-brand-navy text-white px-6 md:px-12 lg:px-20 py-20 md:py-28 overflow-hidden">
          <div className="absolute inset-0 diamond-pattern opacity-60 pointer-events-none" />
          <div className="relative z-10 max-w-md">
            <h3 className="font-display text-3xl md:text-4xl font-semibold">Contact info</h3>
            <p className="mt-4 text-white/70 leading-relaxed">
              Servicing homes and businesses across Ireland. Reach out by phone, email,
              or the form — we usually reply within a day.
            </p>

            <div className="mt-12 space-y-6">
              <InfoBlock icon={<Phone size={20} />} label="Phone">
                <div className="space-y-1">
                  {COMPANY.phones.map((p) => (
                    <a
                      key={p.href}
                      href={`tel:${p.href}`}
                      data-testid={`info-phone-${p.href}`}
                      className="block text-lg hover:text-brand-orange transition-colors"
                    >
                      {p.display}
                    </a>
                  ))}
                </div>
              </InfoBlock>

              <InfoBlock icon={<Mail size={20} />} label="Email">
                <div className="space-y-1">
                  {COMPANY.emails.map((e) => (
                    <a
                      key={e}
                      href={`mailto:${e}`}
                      data-testid={`info-email-${e.split("@")[0]}`}
                      className="block hover:text-brand-orange transition-colors break-all"
                    >
                      {e}
                    </a>
                  ))}
                </div>
              </InfoBlock>

              <InfoBlock icon={<MapPin size={20} />} label="Service area">
                <p className="text-lg">{COMPANY.area}</p>
              </InfoBlock>
            </div>

            <div className="mt-12 pt-8 border-t border-white/20">
              <p className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">Follow our work</p>
              <div className="mt-4 flex flex-wrap gap-3" data-testid="contact-socials">
                {COMPANY.socials.map((s) => {
                  const Icon = SOCIAL_ICONS[s.icon] || Instagram;
                  return (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`social-${s.name.toLowerCase()}`}
                      className="group flex items-center gap-3 border border-white/20 hover:border-brand-orange hover:bg-brand-orange/10 px-4 py-3 transition-all"
                    >
                      <Icon size={18} className="group-hover:text-brand-orange transition-colors" />
                      <div className="leading-tight">
                        <span className="block text-xs tracking-[0.15em] uppercase text-white/50 group-hover:text-brand-orange">{s.name}</span>
                        <span className="block text-sm">{s.handle}</span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/20">
              <p className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">Hours</p>
              <p className="mt-3 text-white/80">Mon — Sat · 8:00 — 18:00</p>
              <p className="text-white/60 text-sm">Closed Sundays</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, testId, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className="text-xs tracking-[0.2em] uppercase text-slate-500">{label}</label>
      <input
        type={type}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy"
        placeholder={placeholder}
      />
    </div>
  );
}

function InfoBlock({ icon, label, children }) {
  return (
    <div className="flex items-start gap-5">
      <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center border border-white/30">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium mb-2">{label}</p>
        {children}
      </div>
    </div>
  );
}
