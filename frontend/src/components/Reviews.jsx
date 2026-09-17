import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, formatApiErrorDetail } from "@/lib/api";
import Stars from "@/components/Stars";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ name: "", location: "", rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = () => {
    api.get("/reviews").then((r) => setReviews(r.data)).catch(() => setReviews([]));
  };

  useEffect(fetchReviews, []);

  const avg = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
  }, [reviews]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) {
      toast.error("Please fill in your name and review.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/reviews", form);
      toast.success("Thanks for your review!");
      setForm({ name: "", location: "", rating: 5, comment: "" });
      fetchReviews();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Could not submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" data-testid="reviews-section" className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-10 bg-brand-orange" />
              <span className="text-xs tracking-[0.3em] uppercase text-brand-orange font-medium">
                Trusted by Homeowners
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.05] tracking-tight">
              Reviews & ratings.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 flex flex-col justify-end gap-3" data-testid="reviews-summary">
            <div className="flex items-end gap-4">
              <span className="font-display text-6xl font-semibold text-brand-navy leading-none">
                {avg ? avg.toFixed(1) : "—"}
              </span>
              <div className="pb-2">
                <Stars value={Math.round(avg)} size={20} testIdPrefix="summary" />
                <p className="text-sm text-slate-500 mt-1">
                  Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Reviews list */}
          <div className="lg:col-span-7">
            {reviews.length === 0 ? (
              <p className="text-slate-500" data-testid="reviews-empty">
                No reviews yet — be the first to leave one.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="reviews-list">
                {reviews.map((r, i) => (
                  <article
                    key={r.id}
                    data-testid={`review-card-${i}`}
                    className="bg-white border border-brand-line p-8 hover:shadow-md transition-shadow"
                  >
                    <Stars value={r.rating} testIdPrefix={`rv-${i}`} />
                    <p className="mt-5 text-slate-700 leading-relaxed">"{r.comment}"</p>
                    <div className="mt-6 pt-4 border-t border-brand-line">
                      <p className="font-display text-lg font-semibold text-brand-navy">{r.name}</p>
                      {r.location && <p className="text-sm text-slate-500">{r.location}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Form */}
          <div className="lg:col-span-5 lg:col-start-8">
            <form
              onSubmit={submit}
              data-testid="review-form"
              className="bg-brand-muted p-8 md:p-10 border border-brand-line"
            >
              <h3 className="font-display text-2xl font-semibold text-brand-navy">Leave a review</h3>
              <p className="text-sm text-slate-500 mt-1">
                Share your experience working with Groove & Grout.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Your name</label>
                  <input
                    data-testid="review-input-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy"
                    placeholder="Jane O'Connor"
                  />
                </div>
                <div>
                  <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Location (optional)</label>
                  <input
                    data-testid="review-input-location"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy"
                    placeholder="Dublin"
                  />
                </div>
                <div>
                  <label className="text-xs tracking-[0.2em] uppercase text-slate-500 block mb-2">Rating</label>
                  <Stars
                    value={form.rating}
                    onChange={(v) => setForm({ ...form, rating: v })}
                    interactive
                    size={28}
                    testIdPrefix="review-rating"
                  />
                </div>
                <div>
                  <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Your review</label>
                  <textarea
                    data-testid="review-input-comment"
                    rows={4}
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy resize-none"
                    placeholder="Outstanding work on our bathroom — punctual, tidy and the finish is flawless."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="review-submit-btn"
                  className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-medium px-6 py-3.5 transition-colors"
                >
                  {submitting ? "Posting..." : "Post Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
