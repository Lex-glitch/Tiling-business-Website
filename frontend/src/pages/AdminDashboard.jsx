import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Upload, Trash2, LogOut, Image as ImgIcon, Star, Mail, Loader2, ExternalLink, Check } from "lucide-react";
import { api, TOKEN_KEY, formatApiErrorDetail } from "@/lib/api";
import { LOGO_URL, COMPANY } from "@/lib/site";
import Stars from "@/components/Stars";

const TABS = [
  { key: "gallery", label: "Gallery", icon: ImgIcon },
  { key: "reviews", label: "Reviews", icon: Star },
  { key: "inquiries", label: "Inquiries", icon: Mail },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("gallery");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      navigate("/admin/login");
      return;
    }
    api.get("/auth/me").then((r) => {
      setUser(r.data);
      setLoading(false);
    }).catch(() => {
      localStorage.removeItem(TOKEN_KEY);
      navigate("/admin/login");
    });
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    toast.success("Signed out");
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-muted">
        <Loader2 className="animate-spin text-brand-orange" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-muted flex" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-navy text-white hidden md:flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <img src={LOGO_URL} alt="logo" className="w-10 h-10 object-contain bg-white" />
          <div className="leading-tight">
            <p className="font-display font-semibold">{COMPANY.name}</p>
            <p className="text-[10px] tracking-[0.2em] uppercase text-brand-orange">Admin</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1" data-testid="admin-sidebar">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                data-testid={`admin-tab-${t.key}`}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                  active ? "bg-brand-orange text-white" : "text-white/80 hover:bg-white/10"
                }`}
              >
                <Icon size={18} /> {t.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link to="/" className="block text-xs text-white/70 hover:text-brand-orange" data-testid="admin-view-site">
            View site ↗
          </Link>
          <button
            onClick={logout}
            data-testid="admin-logout-btn"
            className="w-full flex items-center gap-2 text-sm text-white/80 hover:text-brand-orange py-2"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 md:p-12">
        <div className="flex items-center justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-brand-orange font-medium">Dashboard</p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-brand-navy mt-1">
              {TABS.find((t) => t.key === tab).label}
            </h1>
          </div>
          <div className="text-sm text-slate-600" data-testid="admin-user-email">{user?.email}</div>
        </div>

        {/* Mobile tabs */}
        <div className="md:hidden flex gap-2 mb-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              data-testid={`admin-mtab-${t.key}`}
              className={`flex-1 px-3 py-2 text-sm border ${
                tab === t.key ? "bg-brand-navy text-white border-brand-navy" : "bg-white text-brand-navy border-brand-line"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "gallery" && <GalleryAdmin />}
        {tab === "reviews" && <ReviewsAdmin />}
        {tab === "inquiries" && <InquiriesAdmin />}
      </main>
    </div>
  );
}

/* ---------- Gallery Admin ---------- */
function GalleryAdmin() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", category: "Bathroom", image_url: "", media_type: "image" });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const load = () => api.get("/gallery").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const isVideo = f.type.startsWith("video/");
    const maxMB = isVideo ? 25 : 5;
    if (f.size > maxMB * 1024 * 1024) {
      toast.error(`${isVideo ? "Video" : "Image"} must be under ${maxMB} MB`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((p) => ({ ...p, image_url: reader.result, media_type: isVideo ? "video" : "image" }));
    reader.readAsDataURL(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.image_url) {
      toast.error("Add a title and pick a photo or video.");
      return;
    }
    setUploading(true);
    try {
      await api.post("/gallery", form);
      toast.success(`${form.media_type === "video" ? "Video" : "Image"} uploaded`);
      setForm({ title: "", category: "Bathroom", image_url: "", media_type: "image" });
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/gallery/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Could not delete");
    }
  };

  return (
    <div className="space-y-10">
      <form onSubmit={submit} data-testid="gallery-upload-form" className="bg-white border border-brand-line p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Title</label>
          <input
            data-testid="gallery-title-input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange text-brand-navy"
            placeholder="Modern bathroom in Dublin"
          />
        </div>
        <div>
          <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Category</label>
          <select
            data-testid="gallery-category-select"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border-b-2 border-slate-300 bg-transparent py-2 px-0 focus:outline-none focus:border-brand-orange text-brand-navy"
          >
            {["Bathroom", "Kitchen Splashback", "Wooden Flooring", "Floor Tiling", "Outdoor", "Other"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Photo or video (image ≤5MB, video ≤25MB)</label>
          <input
            ref={fileRef}
            data-testid="gallery-file-input"
            type="file"
            accept="image/*,video/*"
            onChange={onFile}
            className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-5 file:border-0 file:bg-brand-navy file:text-white file:font-medium hover:file:bg-brand-navy-light file:cursor-pointer"
          />
          {form.image_url && (
            form.media_type === "video"
              ? <video src={form.image_url} controls className="mt-4 max-h-48 border border-brand-line bg-black" />
              : <img src={form.image_url} alt="preview" className="mt-4 max-h-48 border border-brand-line" />
          )}
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={uploading}
            data-testid="gallery-upload-btn"
            className="bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-medium px-8 py-3 inline-flex items-center gap-2"
          >
            <Upload size={16} /> {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>

      <div>
        <h3 className="font-display text-xl font-semibold text-brand-navy mb-4">Uploaded items ({items.length})</h3>
        {items.length === 0 ? (
          <p className="text-slate-500" data-testid="gallery-admin-empty">Nothing uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-admin-grid">
            {items.map((it, i) => (
              <div key={it.id} data-testid={`gallery-admin-item-${i}`} className="bg-white border border-brand-line group">
                <div className="relative">
                  {it.media_type === "video" ? (
                    <video src={it.image_url} className="w-full h-56 object-cover bg-black" muted />
                  ) : (
                    <img src={it.image_url} alt={it.title} className="w-full h-56 object-cover" />
                  )}
                  <span className="absolute top-3 left-3 bg-brand-navy text-white text-[10px] tracking-[0.2em] uppercase px-2 py-1">
                    {it.media_type === "video" ? "Video" : "Photo"}
                  </span>
                  <button
                    onClick={() => remove(it.id)}
                    data-testid={`gallery-delete-btn-${i}`}
                    className="absolute top-3 right-3 bg-white/90 hover:bg-brand-orange hover:text-white text-brand-navy p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-brand-orange">{it.category}</p>
                  <p className="font-display font-semibold text-brand-navy mt-1">{it.title}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Reviews Admin ---------- */
function ReviewsAdmin() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/reviews").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Could not delete");
    }
  };

  if (items.length === 0) {
    return <p className="text-slate-500" data-testid="reviews-admin-empty">No reviews submitted yet.</p>;
  }

  return (
    <div className="space-y-4" data-testid="reviews-admin-list">
      {items.map((r, i) => (
        <div key={r.id} data-testid={`review-admin-${i}`} className="bg-white border border-brand-line p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-4">
              <Stars value={r.rating} />
              <span className="font-display font-semibold text-brand-navy">{r.name}</span>
              {r.location && <span className="text-sm text-slate-500">· {r.location}</span>}
            </div>
            <p className="mt-2 text-slate-700">"{r.comment}"</p>
            <p className="mt-2 text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</p>
          </div>
          <button
            onClick={() => remove(r.id)}
            data-testid={`review-delete-${i}`}
            className="text-brand-navy hover:text-brand-orange p-2 self-start md:self-center"
            aria-label="Delete review"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ---------- Inquiries Admin ---------- */
function InquiriesAdmin() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/contact").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    try {
      await api.delete(`/contact/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Could not delete");
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/contact/${id}/read`);
      load();
    } catch {
      toast.error("Could not update");
    }
  };

  if (items.length === 0) {
    return <p className="text-slate-500" data-testid="inquiries-empty">No customer inquiries yet.</p>;
  }

  return (
    <div className="space-y-4" data-testid="inquiries-list">
      {items.map((c, i) => (
        <div
          key={c.id}
          data-testid={`inquiry-${i}`}
          className={`bg-white border p-6 ${c.read ? "border-brand-line" : "border-brand-orange"}`}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-display text-lg font-semibold text-brand-navy">{c.name}</p>
                {!c.read && <span className="text-[10px] tracking-[0.2em] uppercase text-white bg-brand-orange px-2 py-0.5">New</span>}
                {(c.services || []).map((s) => (
                  <span key={s} className="text-[10px] tracking-[0.2em] uppercase text-brand-navy bg-brand-muted border border-brand-line px-2 py-0.5">{s}</span>
                ))}
              </div>
              <div className="mt-2 text-sm text-slate-600 space-x-4">
                <a href={`mailto:${c.email}`} className="hover:text-brand-orange inline-flex items-center gap-1">
                  {c.email} <ExternalLink size={12} />
                </a>
                {c.phone && (
                  <a href={`tel:${c.phone}`} className="hover:text-brand-orange">{c.phone}</a>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!c.read && (
                <button
                  onClick={() => markRead(c.id)}
                  data-testid={`inquiry-read-${i}`}
                  className="text-brand-navy hover:text-brand-orange p-2"
                  aria-label="Mark read"
                >
                  <Check size={18} />
                </button>
              )}
              <button
                onClick={() => remove(c.id)}
                data-testid={`inquiry-delete-${i}`}
                className="text-brand-navy hover:text-brand-orange p-2"
                aria-label="Delete inquiry"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
          <p className="mt-4 text-slate-700 whitespace-pre-wrap">{c.message}</p>
          <p className="mt-3 text-xs text-slate-400">{new Date(c.created_at).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
