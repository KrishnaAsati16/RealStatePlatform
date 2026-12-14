import { useEffect, useState, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../api";
import { Property } from "../types";
import { imageFallback } from "../utils/helpers";
import { usePageMeta } from "../hooks/usePageMeta";

function PropertyForm({ mode = "create" }: { mode?: "create" | "edit" }) {
  usePageMeta(
    mode === "edit" ? "Edit property | SapphireIQ RealEstate" : "List your property | SapphireIQ RealEstate",
    mode === "edit"
      ? "Update your property listing details and photos on SapphireIQ RealEstate."
      : "List a property with details and photos on SapphireIQ RealEstate.",
    true
  );
  const { id } = useParams();
  const nav = useNavigate();
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    propertyType: "Apartment",
    address: "",
    city: "",
    state: "",
    areaSqFt: "",
    bedrooms: "",
    bathrooms: ""
  });
  const [images, setImages] = useState<FileList | null>(null);
  const [existingImages, setExistingImages] = useState<{ url: string }[]>([]);

  useEffect(() => {
    if (mode === "edit" && id) {
      setLoading(true);
      api.get(`/properties/${id}`)
        .then(r => {
          const p: Property = r.data.property;
          setForm({
            title: p.title || "",
            description: p.description || "",
            price: String(p.price || ""),
            propertyType: p.propertyType || "Apartment",
            address: p.address || "",
            city: p.city || "",
            state: p.state || "",
            areaSqFt: String(p.areaSqFt || ""),
            bedrooms: String(p.bedrooms || ""),
            bathrooms: String(p.bathrooms || "")
          });
          setExistingImages(p.images || []);
        })
        .catch(e => setErr(e.response?.data?.message || "Could not load property for editing"))
        .finally(() => setLoading(false));
    }
  }, [mode, id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      if (images) {
        Array.from(images).slice(0, 4).forEach(f => body.append("images", f));
      }

      if (mode === "edit" && id) {
        await api.patch(`/properties/${id}`, body);
        nav(`/properties/${id}`);
      } else {
        const res = await api.post("/properties", body);
        nav(`/properties/${res.data.property._id}`);
      }
    } catch (e: any) {
      setErr(e.response?.data?.message || `Could not ${mode === "edit" ? "update" : "create"} listing`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrap wide">
      <div className="auth-card">
        <div className="eyebrow dark">
          {mode === "edit" ? "UPDATE LISTING" : "SHARE YOUR PROPERTY"}
        </div>
        <h1>{mode === "edit" ? "Edit Property" : "List a place."}</h1>
        <p>
          {mode === "edit"
            ? "Modify the details of your property listing below."
            : "Add the details buyers need to picture their next chapter."}
        </p>

        {existingImages.length > 0 && mode === "edit" && (
          <div style={{ marginBottom: "20px" }}>
            <span style={{ fontSize: "12px", color: "#556b5a", fontWeight: 600 }}>Current Photos</span>
            <div className="detail-thumbnails" style={{ marginTop: "6px" }}>
              {existingImages.map((img, i) => (
                <img key={i} src={img.url} alt="" className="detail-thumb" onError={e => (e.currentTarget.src = imageFallback)} />
              ))}
            </div>
          </div>
        )}

        <form className="form-grid" onSubmit={submit}>
          {[
            ["title", "Property title", "text", true],
            ["address", "Street address", "text", true],
            ["city", "City", "text", true],
            ["state", "State", "text", false],
            ["price", "Price in INR (₹)", "number", true],
            ["areaSqFt", "Area in sq ft", "number", false],
            ["bedrooms", "Bedrooms", "number", false],
            ["bathrooms", "Bathrooms", "number", false]
          ].map(([key, label, type, req]) => (
            <label key={key as string}>
              {label as string}
              <input
                required={req as boolean}
                type={type as string}
                value={(form as any)[key as string]}
                onChange={e => setForm({ ...form, [key as string]: e.target.value })}
              />
            </label>
          ))}

          <label>
            Property type
            <select
              value={form.propertyType}
              onChange={e => setForm({ ...form, propertyType: e.target.value })}
            >
              {["Apartment", "House", "Villa", "Plot", "Commercial"].map(x => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </label>

          <label className="full">
            Description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <label className="full">
            {mode === "edit" ? "Add more photos (up to 4 max, 5 MB each)" : "Photos (up to 4, max 5 MB each)"}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={e => setImages(e.target.files)}
            />
          </label>

          <div className="full">
            {err && <small className="error" style={{ marginBottom: "10px" }}>{err}</small>}
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Saving…" : mode === "edit" ? "Save Changes" : "Publish Listing"}{" "}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default PropertyForm;
