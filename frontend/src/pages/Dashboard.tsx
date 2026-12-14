import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Plus, CheckCircle, Clock, XCircle, Phone, Mail, Calendar, Eye } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { Property, Appointment } from "../types";
import PropertyCard from "../components/PropertyCard";
import { usePageMeta } from "../hooks/usePageMeta";

function Dashboard() {
  usePageMeta(
    "Dashboard | SapphireIQ RealEstate",
    "Manage your property listings, incoming viewing requests, and booked viewings.",
    true
  );
  const { user } = useAuth();
  const [data, setData] = useState<{
    appointments: Appointment[];
    receivedAppointments: Appointment[];
    properties: Property[];
  }>({ appointments: [], receivedAppointments: [], properties: [] });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDashboard = () => {
    if (!user) return;
    setLoading(true);
    api.get("/appointments/mine")
      .then(r => {
        setData({
          appointments: r.data.appointments || [],
          receivedAppointments: r.data.receivedAppointments || [],
          properties: r.data.properties || []
        });
      })
      .catch(e => setErr(e.response?.data?.message || "Could not load dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, [user]);

  const cancelAppointment = async (id: string) => {
    if (!window.confirm("Cancel this viewing appointment?")) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      fetchDashboard();
    } catch (e: any) {
      alert(e.response?.data?.message || "Could not cancel appointment");
    }
  };

  const updateStatus = async (id: string, status: "pending" | "confirmed" | "cancelled") => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      fetchDashboard();
    } catch (e: any) {
      alert(e.response?.data?.message || "Could not update status");
    }
  };

  return (
    <main className="wrap section">
      <div className="section-heading">
        <div>
          <div className="eyebrow dark">YOUR SPACE</div>
          <h2>Welcome back, <em>{user?.name?.split(" ")[0]}.</em></h2>
          <p>Your listings and property appointments, all in one place.</p>
        </div>
        <Link to="/list-property" className="primary-btn">
          <Plus size={16} /> Add a property
        </Link>
      </div>

      {err && <div className="notice">{err}</div>}

      {/* Your Listings */}
      <div className="subheading">
        <span>Your properties ({data.properties.length})</span>
      </div>
      {loading ? (
        <div className="empty">Loading dashboard…</div>
      ) : data.properties.length ? (
        <div className="property-grid">
          {data.properties.map(p => (
            <PropertyCard key={p._id} p={p} onDeleted={fetchDashboard} />
          ))}
        </div>
      ) : (
        <div className="empty">
          You haven't listed a property yet.{" "}
          <Link to="/list-property" style={{ color: "#1e4939", fontWeight: 700 }}>
            List your first property now
          </Link>
        </div>
      )}

      {/* Received Viewing Requests (As Property Owner) */}
      <div className="subheading" style={{ marginTop: "48px" }}>
        <span>Viewing requests on your listings ({data.receivedAppointments.length})</span>
      </div>
      <div className="appointment-list">
        {data.receivedAppointments.map(a => (
          <div className="appointment" key={a._id}>
            <div>
              <strong>{a.property?.title || "Property"}</strong>
              <p>
                <Calendar size={13} style={{ verticalAlign: "middle", marginRight: "4px" }} />
                {new Date(a.visitDate).toLocaleString("en-IN")} ·{" "}
                <span className={`status ${a.status}`}>{a.status}</span>
              </p>
              <p style={{ marginTop: "4px", color: "#4f6356" }}>
                <strong>Requested by:</strong> {a.guestName || "Visitor"}
                {a.guestEmail && <> · <Mail size={12} style={{ verticalAlign: "middle" }} /> {a.guestEmail}</>}
                {a.guestPhone && <> · <Phone size={12} style={{ verticalAlign: "middle" }} /> {a.guestPhone}</>}
              </p>
              {a.message && <p style={{ fontStyle: "italic", marginTop: "4px" }}>"{a.message}"</p>}
            </div>
            <div className="appointment-actions">
              {a.status !== "confirmed" && (
                <button className="success-btn" onClick={() => updateStatus(a._id, "confirmed")}>
                  <CheckCircle size={14} /> Confirm
                </button>
              )}
              {a.status !== "cancelled" && (
                <button className="danger-btn" onClick={() => updateStatus(a._id, "cancelled")}>
                  <XCircle size={14} /> Decline
                </button>
              )}
              {a.status !== "pending" && (
                <button className="outline-btn" onClick={() => updateStatus(a._id, "pending")}>
                  <Clock size={14} /> Mark Pending
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {!data.receivedAppointments.length && (
        <div className="empty">No viewing requests received on your properties yet.</div>
      )}

      {/* Your Booked Appointments (As Visitor) */}
      <div className="subheading" style={{ marginTop: "48px" }}>
        <span>Your booked viewings ({data.appointments.length})</span>
      </div>
      <div className="appointment-list">
        {data.appointments.map(a => (
          <div className="appointment" key={a._id}>
            <div>
              <strong>{a.property?.title || "Property"}</strong>
              <p>
                <Calendar size={13} style={{ verticalAlign: "middle", marginRight: "4px" }} />
                {new Date(a.visitDate).toLocaleString("en-IN")} ·{" "}
                <span className={`status ${a.status}`}>{a.status}</span>
              </p>
              {a.property?.address && (
                <p><MapPin size={12} style={{ verticalAlign: "middle" }} /> {a.property.address}, {a.property.city}</p>
              )}
            </div>
            <div className="appointment-actions">
              {a.property?._id && (
                <Link to={`/properties/${a.property._id}`} className="outline-btn">
                  <Eye size={14} /> View
                </Link>
              )}
              {a.status !== "cancelled" && (
                <button className="danger-btn" onClick={() => cancelAppointment(a._id)}>
                  Cancel Visit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {!data.appointments.length && (
        <div className="empty">You have not booked any property viewings yet.</div>
      )}
    </main>
  );
}

export default Dashboard;
