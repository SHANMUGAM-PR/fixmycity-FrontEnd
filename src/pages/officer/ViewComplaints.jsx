import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const categories = ["ALL", "ELECTRICITY", "WATER", "ROAD"];
const statuses = ["ALL", "OPEN", "IN_PROGRESS", "SOLVED"];
const priorities = ["ALL", "LOW", "MEDIUM", "HIGH"];

const ViewComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL"); // New Priority Filter
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [complaints, categoryFilter, statusFilter, priorityFilter, dateFrom, dateTo]);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/complaints");
      setComplaints(res.data);
    } catch (err) {
      console.error("Failed to fetch complaints:", err);
    }
  };

  const applyFilters = () => {
    let filtered = [...complaints];
    if (categoryFilter !== "ALL") filtered = filtered.filter(c => c.category === categoryFilter);
    if (statusFilter !== "ALL") filtered = filtered.filter(c => c.status === statusFilter);
    if (priorityFilter !== "ALL") filtered = filtered.filter(c => c.priority === priorityFilter);
    if (dateFrom) filtered = filtered.filter(c => new Date(c.createdAt) >= new Date(dateFrom));
    if (dateTo) filtered = filtered.filter(c => new Date(c.createdAt) <= new Date(dateTo));
    setFilteredComplaints(filtered);
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
          tr:hover { background-color: #f8fafc !important; cursor: pointer; }
          select:focus, input:focus { border-color: #3b82f6 !important; outline: none; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        `}
      </style>

      <div style={styles.headerSection}>
        <h1 style={styles.title}>Officer Command Center</h1>
        <p style={styles.subtitle}>Filter and manage citizen grievances by priority and status</p>
      </div>

      {/* Advanced Filter Toolbar */}
      <div style={styles.filterBar}>
        <div style={styles.filterGroup}>
          <label style={styles.label}>Category</label>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={styles.input}>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Status</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={styles.input}>
            {statuses.map(stat => <option key={stat} value={stat}>{stat}</option>)}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Priority</label>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} style={styles.input}>
            {priorities.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Timeline</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={styles.input} />
            <span style={{alignSelf: 'center', color: '#cbd5e0'}}>to</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={styles.input} />
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Reference</th>
              <th style={styles.th}>Issue Title</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Priority</th>
              <th style={styles.th}>Current Status</th>
              <th style={styles.th}>Citizen ID</th>
            </tr>
          </thead>
          <tbody>
            {filteredComplaints.map(c => (
              <tr 
                key={c.id} 
                onClick={() => navigate(`/officer/complaints/${c.id}`)} 
                style={styles.tr}
              >
                <td style={styles.td}><span style={styles.idBadge}>#{c.id}</span></td>
                <td style={{...styles.td, fontWeight: '600'}}>{c.title}</td>
                <td style={styles.td}>{c.category}</td>
                <td style={styles.td}>
                   <span style={{...styles.priorityBadge, ...priorityColors[c.priority || 'LOW']}}>
                    {c.priority || 'PENDING'}
                   </span>
                </td>
                <td style={styles.td}>
                  <span style={{...styles.statusBadge, ...statusColors[c.status]}}>
                    {c.status.replace('_', ' ')}
                  </span>
                </td>
                <td style={styles.td}>USR-{c.citizenId}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredComplaints.length === 0 && (
          <div style={styles.noData}>
            <p>No results found for the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Professional Color Palettes
const priorityColors = {
  HIGH: { backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' },
  MEDIUM: { backgroundColor: '#ffedd5', color: '#d97706', border: '1px solid #fed7aa' },
  LOW: { backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' },
};

const statusColors = {
  OPEN: { backgroundColor: '#eff6ff', color: '#2563eb' },
  IN_PROGRESS: { backgroundColor: '#faf5ff', color: '#9333ea' },
  SOLVED: { backgroundColor: '#f0fdf4', color: '#16a34a' },
};

const styles = {
  container: { padding: '40px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" },
  headerSection: { marginBottom: '32px', animation: 'fadeIn 0.5s ease-out' },
  title: { fontSize: '28px', fontWeight: '800', color: '#1e293b', margin: 0 },
  subtitle: { color: '#64748b', marginTop: '4px' },
  filterBar: {
    display: 'flex', gap: '20px', backgroundColor: '#ffffff', padding: '24px', 
    borderRadius: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', marginBottom: '24px', 
    alignItems: 'flex-end', animation: 'fadeIn 0.6s ease-out', border: '1px solid #e2e8f0'
  },
  filterGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: { padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', color: '#334155' },
  tableWrapper: { backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  th: { backgroundColor: '#f8fafc', padding: '16px 24px', fontSize: '12px', fontWeight: '600', color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' },
  td: { padding: '16px 24px', fontSize: '14px', color: '#334155' },
  idBadge: { backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontWeight: '600', color: '#475569', fontSize: '12px' },
  statusBadge: { padding: '4px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '700' },
  priorityBadge: { padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700' },
  noData: { padding: '60px', textAlign: 'center', color: '#94a3b8' }
};

export default ViewComplaints;