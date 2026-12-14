import { Link, useNavigate } from "react-router-dom";
import { MapPin, BedDouble, Bath, Maximize, Heart, ArrowRight, Edit, Trash2 } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Property } from "../types";
import { money, imageFallback } from "../utils/helpers";

function PropertyCard({ p, onDeleted }: { p: Property; onDeleted?: () => void }) {
  const { user } = useAuth();
  const ownerId = typeof p.owner === "object" ? p.owner?._id || p.owner?.id : p.owner;
  const isOwner = Boolean(user && ownerId && String(ownerId) === String(user.id));
  const nav = useNavigate();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${p.title}"?`)) return;
    try {
      await api.delete(`/properties/${p._id}`);
      if (onDeleted) onDeleted();
      else nav("/dashboard");
    } catch (err: any) {
      alert(err.response?.data?.message || "Could not delete property");
    }
  };

  return (
    <div className="property-card">
      <Link to={`/properties/${p._id}`} style={{ textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column", flex: 1 }}>
        <div className="card-image">
          <img
            src={p.images?.[0]?.url || imageFallback}
            alt={p.title}
            onError={e => (e.currentTarget.src = imageFallback)}
          />
          <span className="type-pill">{p.propertyType}</span>
          <button
            className="heart"
            onClick={e => {
              e.preventDefault();
              alert("Saved to favourites!");
            }}
          >
            <Heart size={16} />
          </button>
        </div>
        <div className="card-body">
          <div className="card-location">
            <MapPin size={13} />
            {p.city}, {p.state || "India"}
          </div>
          <h3>{p.title}</h3>
          <div className="card-meta">
            <span><BedDouble size={15} />{p.bedrooms || 0} beds</span>
            <span><Bath size={15} />{p.bathrooms || 0} baths</span>
            <span><Maximize size={15} />{p.areaSqFt || 0} sqft</span>
          </div>
          <div className="card-bottom">
            <strong>{money(p.price)}</strong>
            <span>VIEW HOME <ArrowRight size={14} /></span>
          </div>
        </div>
      </Link>
      {isOwner && (
        <div className="card-actions">
          <Link to={`/properties/${p._id}/edit`} className="outline-btn" style={{ flex: 1, justifyContent: "center" }}>
            <Edit size={14} /> Edit
          </Link>
          <button onClick={handleDelete} className="danger-btn" style={{ flex: 1, justifyContent: "center" }}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default PropertyCard;
