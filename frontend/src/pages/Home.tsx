import { useEffect, useState, FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, MapPin } from "lucide-react";
import { api } from "../api";
import { Property } from "../types";
import PropertyCard from "../components/PropertyCard";
import { usePageMeta } from "../hooks/usePageMeta";

function Home() {
  usePageMeta(
    "Buy and rent properties in India | SapphireIQ RealEstate",
    "Browse curated properties across India, filter by city, type, price, or area, and book viewings with SapphireIQ RealEstate."
  );
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: params.get("q") || "",
    city: params.get("city") || "",
    type: params.get("type") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    minArea: params.get("minArea") || ""
  });
  const [err, setErr] = useState("");

  const load = () => {
    setLoading(true);
    setErr("");
    api.get("/properties", {
      params: Object.fromEntries(Object.entries(filters).filter(([, v]) => Boolean(v)))
    })
      .then(r => setItems(r.data.properties || []))
      .catch(e => setErr(e.response?.data?.message || "Could not load listings. Please ensure the backend is running."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => Boolean(v))));
    load();
  };

  return (
    <>
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="wrap hero-content">
          <div className="eyebrow"><span></span> REAL ESTATE, REIMAGINED</div>
          <h1>Find a place<br />to <em>call yours.</em></h1>
          <p>Thoughtfully curated homes, honest details, and a simpler way to make your next move.</p>
          <form className="search-panel" onSubmit={submit}>
            <label>
              <span>LOCATION</span>
              <div>
                <MapPin size={17} />
                <input
                  placeholder="City or neighbourhood"
                  value={filters.city}
                  onChange={e => setFilters({ ...filters, city: e.target.value })}
                />
              </div>
            </label>
            <label>
              <span>PROPERTY TYPE</span>
              <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
                <option value="">Any type</option>
                {["Apartment", "House", "Villa", "Plot", "Commercial"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span>KEYWORD</span>
              <div>
                <Search size={17} />
                <input
                  placeholder="Try 'balcony' or 'garden'"
                  value={filters.q}
                  onChange={e => setFilters({ ...filters, q: e.target.value })}
                />
              </div>
            </label>
            <button className="search-btn" type="submit">
              <Search size={18} /> Search
            </button>
          </form>
        </div>
        <div className="hero-note">DISCOVER BETTER LIVING <span>✳</span> INDIA</div>
      </section>

      <main className="wrap section">
        <div className="section-heading">
          <div>
            <div className="eyebrow dark">THE COLLECTION</div>
            <h2>Places worth <em>seeing.</em></h2>
            <p>Explore homes selected for the way you want to live.</p>
          </div>
          <span className="result-count">{items.length} LISTINGS</span>
        </div>

        <form className="filter-row" onSubmit={submit}>
          <input
            placeholder="Min price (₹)"
            type="number"
            value={filters.minPrice}
            onChange={e => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <input
            placeholder="Max price (₹)"
            type="number"
            value={filters.maxPrice}
            onChange={e => setFilters({ ...filters, maxPrice: e.target.value })}
          />
          <input
            placeholder="Min area (sq ft)"
            type="number"
            value={filters.minArea}
            onChange={e => setFilters({ ...filters, minArea: e.target.value })}
          />
          <button className="outline-btn" type="submit">Apply filters</button>
        </form>

        {err && <div className="notice">{err}</div>}
        {loading ? (
          <div className="empty">Loading properties…</div>
        ) : items.length ? (
          <div className="property-grid">
            {items.map(p => (
              <PropertyCard key={p._id} p={p} />
            ))}
          </div>
        ) : (
          <div className="empty">No properties match these filters. Try a different city or property type.</div>
        )}
      </main>
    </>
  );
}

export default Home;
