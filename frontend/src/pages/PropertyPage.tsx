import { useEffect, useState, FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapPin, BedDouble, Bath, Maximize, ArrowRight, Edit, Trash2 } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Property } from "../types";
import { money, imageFallback, getMinVisitDateTime } from "../utils/helpers";
import { usePageMeta } from "../hooks/usePageMeta";

function PropertyPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState<Property | null>(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [err, setErr] = useState("");
  const [bookErr, setBookErr] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", date: "", message: "" });
  const { user } = useAuth();
  const [done, setDone] = useState(false);

  usePageMeta(
    p ? `${p.title} in ${p.city} | SapphireIQ RealEstate` : "Property details | SapphireIQ RealEstate",
    p
      ? `${p.propertyType} in ${p.city} priced at ${money(p.price)} with ${p.bedrooms} bedrooms. View photos and book a visit on SapphireIQ RealEstate.`
      : "View property details, photos, pricing, and book a viewing on SapphireIQ RealEstate."
  );

  useEffect(() => {
    api.get(`/properties/${id}`)
      .then(r => setP(r.data.property))
      .catch(() => setErr("Property not found"));
  }, [id]);

  const ownerId = p && (typeof p.owner === "object" ? p.owner?._id || p.owner?.id : p.owner);
  const isOwner = Boolean(user && ownerId && String(ownerId) === String(user.id));

  const deleteProperty = async () => {
    if (!p) return;
    if (!window.confirm(`Are you sure you want to delete "${p.title}"?`)) return;
    try {
      await api.delete(`/properties/${p._id}`);
      nav("/dashboard");
    } catch (e: any) {
      alert(e.response?.data?.message || "Could not delete listing");
    }
  };

  const book = async (e: FormEvent) => {
    e.preventDefault();
    setBookErr("");
    try {
      const body = { propertyId: id, visitDate: form.date, message: form.message };
      if (user) {
        await api.post("/appointments", { ...body, guestPhone: form.phone });
      } else {
        await api.post("/appointments/guest", {
          ...body,
          guestName: form.name,
          guestEmail: form.email,
          guestPhone: form.phone
        });
      }
      setDone(true);
    } catch (e: any) {
      setBookErr(e.response?.data?.message || "Could not book viewing. Please check the date and details.");
    }
  };

  if (!p) return <main className="wrap section">{err || "Loading property…"}</main>;

  const images = p.images && p.images.length > 0 ? p.images : [{ url: imageFallback }];

  return (
    <main className="wrap section">
      <Link to="/" className="back-link">← Back to listings</Link>

      {isOwner && (
        <div className="owner-toolbar">
          <span style={{ fontWeight: 600, fontSize: "13px", color: "#1e4939" }}>
            You are the owner of this listing
          </span>
          <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
            <Link to={`/properties/${p._id}/edit`} className="outline-btn">
              <Edit size={14} /> Edit Listing
            </Link>
            <button onClick={deleteProperty} className="danger-btn">
              <Trash2 size={14} /> Delete Listing
            </button>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <div>
          <img
            className="detail-image"
            src={images[selectedImg]?.url || imageFallback}
            alt={p.title}
            onError={e => (e.currentTarget.src = imageFallback)}
          />
          {images.length > 1 && (
            <div className="detail-thumbnails">
              {images.map((img, i) => (
                <img
                  key={i}
                  src={img.url}
                  alt=""
                  className={`detail-thumb ${i === selectedImg ? "active" : ""}`}
                  onClick={() => setSelectedImg(i)}
                  onError={e => (e.currentTarget.src = imageFallback)}
                />
              ))}
            </div>
          )}

          <div className="detail-copy">
            <div className="eyebrow dark">{p.propertyType} · {p.city}</div>
            <h1>{p.title}</h1>
            <p className="detail-address"><MapPin size={16} />{p.address}, {p.city}, {p.state || "India"}</p>
            <h2>{money(p.price)}</h2>
            <div className="detail-stats">
              <span><BedDouble size={16} style={{ verticalAlign: "middle", marginRight: "4px" }} /> {p.bedrooms} Bedrooms</span>
              <span><Bath size={16} style={{ verticalAlign: "middle", marginRight: "4px" }} /> {p.bathrooms} Bathrooms</span>
              <span><Maximize size={16} style={{ verticalAlign: "middle", marginRight: "4px" }} /> {p.areaSqFt} Sq Ft</span>
              <span>Listed by {typeof p.owner === "object" ? p.owner?.name : "Agent"}</span>
            </div>
            <h3>About this property</h3>
            <p>{p.description}</p>
          </div>
        </div>

        <aside className="booking-card">
          <div className="eyebrow dark">MAKE IT YOURS</div>
          <h2>Book a viewing</h2>
          {done ? (
            <div className="success">
              <strong>Viewing Requested!</strong><br />
              Your viewing appointment request has been submitted. The owner will review it from their dashboard.
            </div>
          ) : isOwner ? (
            <div className="notice">
              You own this property. You can review visitor viewing requests on your <Link to="/dashboard" style={{ color: "#1e4939", fontWeight: 700 }}>Dashboard</Link>.
            </div>
          ) : (
            <form onSubmit={book} className="stack-form">
              {!user && (
                <>
                  <input
                    required
                    placeholder="Your full name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </>
              )}
              <input
                placeholder="Phone number (optional)"
                type="tel"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
              <label>
                Preferred visit date and time
                <input
                  required
                  type="datetime-local"
                  min={getMinVisitDateTime()}
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </label>
              <textarea
                placeholder="Questions or timing notes for the owner?"
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
              />
              <button className="primary-btn" type="submit">
                Request a viewing <ArrowRight size={16} />
              </button>
              {bookErr && <small className="error">{bookErr}</small>}
            </form>
          )}
          <p className="muted tiny" style={{ marginTop: "16px" }}>
            Free appointment booking. No advance payment required.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default PropertyPage;
