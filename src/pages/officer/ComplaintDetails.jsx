import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { getUser } from "../../utils/storage";

const priorities = ["LOW", "MEDIUM", "HIGH"];

const ComplaintDetails = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [priority, setPriority] = useState("LOW");
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("Fetching address...");
  const [similarComplaints, setSimilarComplaints] = useState([]);
  const [timeFilter, setTimeFilter] = useState(24);
  const [distanceFilter, setDistanceFilter] = useState(500);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  const navigate = useNavigate();
  const user = getUser();

  // Fetch complaint
  useEffect(() => { fetchComplaint(); }, [id]);

  // Fetch address via reverse geocoding
  useEffect(() => {
    if (complaint?.latitude && complaint?.longitude) fetchAddress(complaint.latitude, complaint.longitude);
    else if (complaint) setAddress("Location data not provided");
  }, [complaint]);

  // Fetch similar complaints whenever complaint or filters change
  useEffect(() => {
    if (!complaint) return;

    const fetchSimilar = async () => {
      setLoadingSimilar(true);
      try {
        const res = await axios.get(`http://localhost:8080/api/complaints/${complaint.id}/similar`, {
          params: { timeHours: timeFilter, distanceMeters: distanceFilter }
        });
        setSimilarComplaints(res.data);
      } catch (err) {
        console.error("Failed to fetch similar complaints", err);
      } finally {
        setLoadingSimilar(false);
      }
    };
    fetchSimilar();
  }, [complaint, timeFilter, distanceFilter]);

  const fetchComplaint = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/complaints/${id}`);
      setComplaint(res.data);
      setPriority(res.data.priority || "LOW");
    } catch (err) { console.error(err); }
  };

  const fetchAddress = async (lat, lon) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
      const data = await res.json();
      setAddress(data.display_name || "Address not found");
    } catch {
      setAddress("Unable to load address");
    }
  };

  const handleUpdateAction = async (actionType) => {
    setLoading(true);
    try {
      if (actionType === "TAKE") {
        await axios.put(`http://localhost:8080/api/complaints/${id}/assign`, null, { params: { officerId: user.id, expectedDays: 5, priority }});
        await axios.put(`http://localhost:8080/api/complaints/${id}/status`, null, { params: { status: "IN_PROGRESS" }});
      } else if (actionType === "PRIORITY") {
        await axios.put(`http://localhost:8080/api/complaints/${id}/assign`, null, { params: { officerId: user.id, expectedDays: complaint.expectedDays, priority }});
      } else if (actionType === "SOLVE") {
        await axios.put(`http://localhost:8080/api/complaints/${id}/status`, null, { params: { status: "SOLVED" }});
      }
      fetchComplaint();
    } catch {
      alert("Operation failed. Please check connection.");
    } finally { setLoading(false); }
  };

  const openInGoogleMaps = (lat = complaint.latitude, lon = complaint.longitude) => {
    window.open(`https://www.google.com/maps?q=${lat},${lon}`, "_blank");
  };

  if (!complaint) return <div style={styles.loading}>Accessing Secure Records...</div>;

  return (
    <div style={styles.page}>
      <button onClick={() => navigate(-1)} style={styles.backBtn}>← Back to Incident List</button>

      <div style={styles.container}>
        {/* Left: Complaint Info */}
        <div style={styles.detailsCard}>
          <div style={styles.header}>
            <span style={styles.idTag}>CASE #{complaint.id}</span>
            <h1 style={styles.title}>{complaint.title}</h1>
            <div style={{ ...styles.statusBadge, ...statusColors[complaint.status] }}>{complaint.status.replace("_", " ")}</div>
          </div>

          <div style={styles.infoGrid}>
            <div style={styles.infoItem}><label style={styles.label}>Category</label><div style={styles.value}>{complaint.category}</div></div>
            <div style={styles.infoItem}><label style={styles.label}>Reported By</label><div style={styles.value}>Citizen ID: {complaint.citizenId}</div></div>
          </div>

          <div style={styles.locationBox}>
            <label style={styles.label}>📍 Incident Location</label>
            <div style={styles.addressText}>{address}</div>
            {complaint.latitude && <button onClick={openInGoogleMaps} style={styles.mapBtn}>View on Google Maps</button>}
          </div>

          <div style={styles.descriptionBox}>
            <label style={styles.label}>Detailed Description</label>
            <p style={styles.descriptionText}>{complaint.description}</p>
          </div>

          {/* Similar Complaints Section */}
          <div style={{ marginTop: "30px" }}>
            <h4>Similar Complaints</h4>
            <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
              <select value={timeFilter} onChange={e => setTimeFilter(Number(e.target.value))} style={styles.select}>
                <option value={24}>Past 24 hrs</option>
                <option value={48}>Past 48 hrs</option>
                <option value={72}>Past 72 hrs</option>
              </select>
              <select value={distanceFilter} onChange={e => setDistanceFilter(Number(e.target.value))} style={styles.select}>
                <option value={100}>Within 100 m</option>
                <option value={250}>Within 250 m</option>
                <option value={500}>Within 500 m</option>
                <option value={1000}>Within 1 km</option>
                <option value={2000}>Within 2 km</option>
                <option value={4000}>Within 4 km</option>
                <option value={5000}>Within 5 km</option>
              </select>
            </div>

            {loadingSimilar ? (
              <div style={styles.loading}>Loading similar complaints...</div>
            ) : similarComplaints.length === 0 ? (
              <div style={{ color: "#64748b" }}>No similar complaints found.</div>
            ) : (
              similarComplaints.map(c => (
                <div key={c.id} style={styles.similarCard}>
                  <div style={{ fontWeight: 600 }}>{c.title}</div>
                  <div style={{ fontSize: "12px", color: "#475569" }}>
                    Status: {c.status.replace("_", " ")} | Priority: {c.priority}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Reported at: {new Date(c.createdAt).toLocaleString()}
                  </div>
                  {c.latitude && c.longitude && <button onClick={() => openInGoogleMaps(c.latitude, c.longitude)} style={styles.mapBtn}>View on Map</button>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Officer Actions */}
        <div style={styles.actionSidebar}>
          <h3 style={styles.sidebarTitle}>Officer Actions</h3>
          {complaint.status === "OPEN" && (
            <div style={styles.actionSection}>
              <p style={styles.hint}>Set the priority level before taking this case.</p>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={styles.select}>
                {priorities.map(p => <option key={p} value={p}>{p} PRIORITY</option>)}
              </select>
              <button onClick={() => handleUpdateAction("TAKE")} disabled={loading} style={styles.primaryBtn}>
                {loading ? "Assigning..." : "Accept Case"}
              </button>
            </div>
          )}

          {complaint.status === "IN_PROGRESS" && (
            <div style={styles.actionSection}>
              <label style={styles.label}>Adjust Priority</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <select value={priority} onChange={e => setPriority(e.target.value)} style={{ ...styles.select, marginBottom: 0 }}>
                  {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <button onClick={() => handleUpdateAction("PRIORITY")} style={styles.updateBtn}>Update</button>
              </div>
              <button onClick={() => handleUpdateAction("SOLVE")} disabled={loading} style={styles.solveBtn}>Mark as Resolved</button>
            </div>
          )}

          {complaint.status === "SOLVED" && (
            <div style={styles.solvedBox}>
              <div style={styles.checkIcon}>✓</div>
              <h4 style={{ margin: '10px 0 0' }}>Resolved</h4>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Priority & Status Colors
const priorityColors = { HIGH: "#e53e3e", MEDIUM: "#d97706", LOW: "#38a169" };
const statusColors = {
  OPEN: { backgroundColor: "#ebf8ff", color: "#2b6cb0" },
  IN_PROGRESS: { backgroundColor: "#fffaf0", color: "#9c4221" },
  SOLVED: { backgroundColor: "#f0fff4", color: "#2f855a" }
};

// Styles
const styles = {
  page: { padding: "40px", backgroundColor: "#f8fafc", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
  backBtn: { background: "none", border: "none", color: "#64748b", cursor: "pointer", fontWeight: "600", marginBottom: "20px" },
  container: { display: "grid", gridTemplateColumns: "1fr 350px", gap: "30px" },
  detailsCard: { backgroundColor: "#fff", borderRadius: "12px", padding: "40px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0" },
  header: { borderBottom: "1px solid #f1f5f9", paddingBottom: "20px", marginBottom: "30px" },
  idTag: { fontSize: "12px", fontWeight: "800", color: "#94a3b8", letterSpacing: "1px" },
  title: { fontSize: "28px", margin: "10px 0", color: "#1e293b" },
  statusBadge: { display: "inline-block", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" },
  infoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "25px", marginBottom: "20px" },
  label: { display: "block", fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", marginBottom: "8px" },
  value: { fontSize: "15px", fontWeight: "600", color: "#334155" },
  locationBox: { backgroundColor: "#f1f5f9", padding: "20px", borderRadius: "8px", marginBottom: "30px", borderLeft: "4px solid #3b82f6" },
  addressText: { fontSize: "14px", color: "#475569", marginBottom: "12px", lineHeight: "1.4" },
  mapBtn: { backgroundColor: "#fff", border: "1px solid #cbd5e0", padding: "8px 16px", borderRadius: "6px", fontSize: "13px", fontWeight: "600", cursor: "pointer", color: "#2563eb" },
  descriptionBox: { backgroundColor: "#f8fafc", padding: "20px", borderRadius: "8px", border: "1px solid #edf2f7" },
  descriptionText: { lineHeight: "1.6", color: "#475569", margin: 0 },
  actionSidebar: { backgroundColor: "#fff", borderRadius: "12px", padding: "30px", border: "1px solid #e2e8f0", height: "fit-content", position: "sticky", top: "20px" },
  sidebarTitle: { margin: "0 0 20px", fontSize: "18px", color: "#1e293b" },
  hint: { fontSize: "13px", color: "#64748b", marginBottom: "15px" },
  select: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", backgroundColor: "#fcfdff" },
  primaryBtn: { width: "100%", padding: "14px", border: "none", borderRadius: "8px", backgroundColor: "#2563eb", color: "#fff", fontWeight: "600", cursor: "pointer" },
  updateBtn: { padding: "0 15px", border: "1px solid #e2e8f0", borderRadius: "8px", backgroundColor: "#fff", color: "#475569", fontWeight: "600", cursor: "pointer" },
  solveBtn: { width: "100%", padding: "14px", border: "none", borderRadius: "8px", backgroundColor: "#059669", color: "#fff", fontWeight: "600", cursor: "pointer" },
  solvedBox: { textAlign: "center", padding: "20px", backgroundColor: "#f0fff4", borderRadius: "12px", color: "#166534" },
  checkIcon: { width: "40px", height: "40px", backgroundColor: "#166534", color: "#fff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontSize: "20px" },
  loading: { textAlign: "center", paddingTop: "100px", color: "#64748b", fontWeight: "600" },
  similarCard: { backgroundColor: "#f8fafc", borderRadius: "8px", padding: "15px 20px", marginBottom: "12px", border: "1px solid #e2e8f0" }
};

export default ComplaintDetails;
