import { useEffect, useState, useMemo } from "react";
import axios from "../config/axios.config";
import { getUser } from "../utils/storage";

// Constants for UI feedback
const STATUS_THEMES = {
  OPEN: { bg: "#fff7ed", text: "#c2410c", dot: "#f97316" },
  IN_PROGRESS: { bg: "#eff6ff", text: "#1d4ed8", dot: "#3b82f6" },
  SOLVED: { bg: "#f0fdf4", text: "#15803d", dot: "#22c55e" },
  DEFAULT: { bg: "#f9fafb", text: "#374151", dot: "#9ca3af" },
};

function TrackComplaint() {
  const user = getUser();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("LATEST");

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get(`/complaints/citizen/${user.id}`);
      setComplaints(res.data);
    } catch {
      setError("Unable to load complaints. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const filteredComplaints = useMemo(() => {
    let data = [...complaints];
    if (statusFilter !== "ALL") data = data.filter(c => c.status === statusFilter);
    if (categoryFilter !== "ALL") data = data.filter(c => c.category === categoryFilter);
    if (search) {
      data = data.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
    }
    data.sort((a, b) => 
      sortOrder === "LATEST" 
        ? new Date(b.createdAt) - new Date(a.createdAt) 
        : new Date(a.createdAt) - new Date(b.createdAt)
    );
    return data;
  }, [complaints, statusFilter, categoryFilter, search, sortOrder]);

  if (loading) return <div style={styles.loader}>Processing records...</div>;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h2 style={styles.heading}>Complaint Dashboard</h2>
          <p style={styles.subHeading}>Monitor and track the real-time status of your reports.</p>
        </div>
        <div style={styles.countBadge}>{filteredComplaints.length} Records</div>
      </header>

      {/* Control Bar */}
      <div style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <input
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.selectGroup}>
          <select style={styles.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SOLVED">Solved</option>
          </select>

          <select style={styles.select} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="ALL">All Categories</option>
            {[...new Set(complaints.map(c => c.category))].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <button style={styles.clearBtn} onClick={() => {
            setStatusFilter("ALL"); setSearch(""); setCategoryFilter("ALL");
          }}>
            Reset
          </button>
        </div>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {/* List */}
      <div style={styles.list}>
        {filteredComplaints.length === 0 ? (
          <div style={styles.emptyState}>No records match your current filters.</div>
        ) : (
          filteredComplaints.map((c) => {
            const theme = STATUS_THEMES[c.status] || STATUS_THEMES.DEFAULT;
            return (
              <div key={c.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>{c.title}</h3>
                  <div style={{ ...styles.badge, backgroundColor: theme.bg, color: theme.text }}>
                    <span style={{ ...styles.dot, backgroundColor: theme.dot }}></span>
                    {c.status.replace("_", " ")}
                  </div>
                </div>

                <p style={styles.desc}>{c.description}</p>

                <div style={styles.footer}>
                  <div style={styles.metaInfo}>
                    <span style={styles.tag}>#{c.category}</span>
                    <span style={styles.priority}>Priority: {c.priority}</span>
                  </div>
                  <div style={styles.timelineInfo}>
                    <span>Target: {c.expectedDays || 5} Days</span>
                    <span style={styles.date}>{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1000px",
    margin: "40px auto",
    padding: "0 20px",
    fontFamily: "'Inter', system-ui, sans-serif",
    color: "#1f2937",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "30px",
  },
  heading: {
    fontSize: "28px",
    fontWeight: "700",
    margin: 0,
    color: "#111827",
  },
  subHeading: {
    color: "#6b7280",
    margin: "5px 0 0 0",
  },
  countBadge: {
    background: "#f3f4f6",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#4b5563",
  },
  filterBar: {
    display: "flex",
    gap: "15px",
    background: "#fff",
    padding: "16px",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    marginBottom: "25px",
    flexWrap: "wrap",
    alignItems: "center",
  },
  searchWrapper: { flex: 2, minWidth: "200px" },
  searchInput: {
    width: "100%",
    padding: "10px 15px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  selectGroup: { display: "flex", gap: "10px", flex: 3, justifyContent: "flex-end" },
  select: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    background: "#fff",
    fontSize: "14px",
    cursor: "pointer",
  },
  clearBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#f3f4f6",
    color: "#4b5563",
    fontWeight: "600",
    cursor: "pointer",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    border: "1px solid #f3f4f6",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
    transition: "transform 0.2s, boxShadow 0.2s",
    cursor: "default",
    marginBottom: "15px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: "600",
    margin: 0,
    color: "#111827",
  },
  badge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  dot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },
  desc: {
    fontSize: "15px",
    lineHeight: "1.6",
    color: "#4b5563",
    margin: "0 0 20px 0",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "15px",
    borderTop: "1px solid #f3f4f6",
  },
  metaInfo: { display: "flex", gap: "15px", alignItems: "center" },
  tag: {
    fontSize: "13px",
    color: "#6366f1",
    fontWeight: "600",
    background: "#eef2ff",
    padding: "2px 8px",
    borderRadius: "4px",
  },
  priority: { fontSize: "13px", color: "#6b7280" },
  timelineInfo: { textAlign: "right", fontSize: "13px", color: "#9ca3af" },
  date: { marginLeft: "15px", fontStyle: "italic" },
  loader: { textAlign: "center", padding: "50px", color: "#6b7280" },
  emptyState: { textAlign: "center", padding: "40px", color: "#9ca3af", background: "#f9fafb", borderRadius: "12px" },
  errorBanner: { background: "#fef2f2", color: "#b91c1c", padding: "12px", borderRadius: "8px", marginBottom: "20px", textAlign: "center" }
};

export default TrackComplaint;