import React, { useState, useEffect } from "react";
import { getUser } from "../../utils/storage"; 

function OfficerHome() {
  const [user, setUser] = useState(null);
  const [deptData, setDeptData] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    solved: 0,
    loading: true,
    error: null
  });

  useEffect(() => {
    const userData = getUser();
    const dept = userData?.departmentName || userData?.category;

    if (!userData || !dept) {
      setDeptData(prev => ({ ...prev, loading: false, error: "Session expired. Please log in." }));
      return;
    }
    setUser(userData);

    const fetchDepartmentStats = async () => {
      try {
        const categoryEnum = dept.toUpperCase();
        const response = await fetch(`http://localhost:8080/api/complaints/category/${categoryEnum}`);
        if (!response.ok) throw new Error(`Server Error: ${response.status}`);
        const data = await response.json();

        setDeptData({
          total: data.length,
          open: data.filter(c => c.status === "OPEN").length,
          inProgress: data.filter(c => c.status === "IN_PROGRESS").length,
          solved: data.filter(c => c.status === "SOLVED").length,
          loading: false,
          error: null
        });
      } catch (error) {
        setDeptData(prev => ({ ...prev, loading: false, error: "Connection failed." }));
      }
    };

    fetchDepartmentStats();
  }, []);

  const completionRate = deptData.total > 0 ? Math.round((deptData.solved / deptData.total) * 100) : 0;

  if (deptData.loading) return <div style={styles.centerWrap}><div style={styles.loader}></div></div>;

  return (
    <div style={styles.container}>
      {/* 1. TOP HEADER SECTION */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Welcome to Fix My City Dashboard</h1>
          <p style={styles.subtitle}>Supervising the <strong>{user?.departmentName}</strong> Infrastructure</p>
        </div>
        <div style={styles.timeBox}>
            <span style={styles.dateText}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span style={styles.livePulse}>● Live System Active</span>
        </div>
      </div>

      {/* 2. STATS ROW */}
      <div style={styles.grid}>
        <div style={styles.card}>
            <div style={styles.cardHeader}><span style={styles.icon}>📋</span> Total Cases</div>
            <h2 style={styles.cardNum}>{deptData.total}</h2>
            <p style={styles.cardTrend}>+12% from last month</p>
        </div>
        <div style={{ ...styles.card, borderLeft: "4px solid #ef4444" }}>
            <div style={styles.cardHeader}><span style={styles.icon}>🚨</span> Unassigned</div>
            <h2 style={{ ...styles.cardNum, color: "#ef4444" }}>{deptData.open}</h2>
            <p style={styles.cardTrend}>Requires Immediate Action</p>
        </div>
        <div style={{ ...styles.card, borderLeft: "4px solid #f59e0b" }}>
            <div style={styles.cardHeader}><span style={styles.icon}>⏳</span> In Progress</div>
            <h2 style={{ ...styles.cardNum, color: "#f59e0b" }}>{deptData.inProgress}</h2>
            <p style={styles.cardTrend}>Currently being fixed</p>
        </div>
        <div style={{ ...styles.card, borderLeft: "4px solid #10b981" }}>
            <div style={styles.cardHeader}><span style={styles.icon}>✅</span> Resolved</div>
            <h2 style={{ ...styles.cardNum, color: "#10b981" }}>{deptData.solved}</h2>
            <p style={styles.cardTrend}>Successfully closed</p>
        </div>
      </div>

      {/* 3. MAIN CONTENT AREA (TWO COLUMNS) */}
      <div style={styles.mainContentLayout}>
        
        {/* Left Column: Resolution Efficiency & About the App */}
        <div style={styles.leftCol}>
            <div style={styles.sectionBox}>
                <h3 style={styles.boxTitle}>Department Efficiency</h3>
                <div style={styles.progressContainer}>
                    <div style={styles.progressFlex}>
                        <span>Task Completion Rate</span>
                        <span>{completionRate}%</span>
                    </div>
                    <div style={styles.progressBg}>
                        <div style={{ ...styles.progressFill, width: `${completionRate}%` }}></div>
                    </div>
                </div>
                <p style={styles.infoText}>
                    "Fix My City" helps you streamline urban maintenance. Currently, your department is operating at 
                    <strong> {completionRate < 50 ? 'Low' : 'Optimal'}</strong> efficiency. 
                    Target 85% to meet city standards.
                </p>
            </div>

            <div style={styles.sectionBox}>
                <h3 style={styles.boxTitle}>About Your Portal</h3>
                <div style={styles.aboutGrid}>
                    <div style={styles.aboutItem}>
                        <strong>📍 Geo-Tagging</strong>
                        <p>View real-time complaint locations on integrated maps.</p>
                    </div>
                    <div style={styles.aboutItem}>
                        <strong>⚠️ Priority Logic</strong>
                        <p>High-priority complaints are flagged automatically for quick response.</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Right Column: User Profile & Quick Actions */}
        <div style={styles.rightCol}>
            <div style={styles.profileBox}>
                <div style={styles.avatar}>{user?.name?.charAt(0)}</div>
                <h3 style={styles.profileName}>{user?.name}</h3>
                <p style={styles.profileId}>Officer ID: #{user?.id}</p>
                <div style={styles.deptTag}>{user?.departmentName}</div>
                <hr style={styles.hr} />
                <div style={styles.profileStat}>
                    <span>Role</span>
                    <span>{user?.role}</span>
                </div>
                <div style={styles.profileStat}>
                    <span>Email</span>
                    <span>{user?.email}</span>
                </div>
            </div>

            <div style={styles.actionBox}>
                <h3 style={styles.boxTitle}>Quick Tasks</h3>
                <button onClick={() => window.location.href='/officer/complaints'} style={styles.primaryBtn}>View New Complaints</button>
                <button style={styles.secondaryBtn}>Generate Department Report</button>
            </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: "30px", backgroundColor: "#f8fafc", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" },
  title: { fontSize: "32px", fontWeight: "900", color: "#0f172a", margin: 0 },
  subtitle: { color: "#64748b", fontSize: "16px", marginTop: "5px" },
  timeBox: { textAlign: "right", display: "flex", flexDirection: "column", gap: "5px" },
  dateText: { fontSize: "14px", fontWeight: "600", color: "#475569" },
  livePulse: { fontSize: "12px", color: "#10b981", fontWeight: "bold" },
  
  grid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "25px", marginBottom: "40px" },
  card: { background: "#fff", padding: "25px", borderRadius: "15px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0" },
  cardHeader: { fontSize: "13px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", marginBottom: "15px", display: "flex", alignItems: "center", gap: "8px" },
  cardNum: { fontSize: "38px", fontWeight: "900", color: "#1e293b", margin: 0 },
  cardTrend: { fontSize: "12px", color: "#94a3b8", marginTop: "10px" },

  mainContentLayout: { display: "grid", gridTemplateColumns: "2fr 1fr", gap: "30px" },
  sectionBox: { background: "#fff", padding: "30px", borderRadius: "15px", border: "1px solid #e2e8f0", marginBottom: "30px" },
  boxTitle: { fontSize: "18px", fontWeight: "800", color: "#1e293b", marginBottom: "20px" },
  
  progressContainer: { marginBottom: "20px" },
  progressFlex: { display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "700", marginBottom: "10px", color: "#475569" },
  progressBg: { height: "12px", background: "#f1f5f9", borderRadius: "10px", overflow: "hidden" },
  progressFill: { height: "100%", background: "#2563eb", borderRadius: "10px", transition: "width 1s ease" },
  infoText: { fontSize: "14px", color: "#64748b", lineHeight: "1.6" },

  aboutGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" },
  aboutItem: { padding: "15px", background: "#f8fafc", borderRadius: "10px", fontSize: "13px" },

  profileBox: { background: "#fff", padding: "35px", borderRadius: "15px", border: "1px solid #e2e8f0", textAlign: "center", marginBottom: "30px" },
  avatar: { width: "70px", height: "70px", background: "#0f172a", color: "white", borderRadius: "50%", margin: "0 auto 15px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", fontWeight: "900" },
  profileName: { fontSize: "20px", fontWeight: "800", margin: 0 },
  profileId: { fontSize: "13px", color: "#94a3b8", margin: "5px 0 15px" },
  deptTag: { display: "inline-block", background: "#eff6ff", color: "#2563eb", padding: "5px 15px", borderRadius: "20px", fontSize: "12px", fontWeight: "800" },
  hr: { margin: "25px 0", border: 0, borderTop: "1px solid #f1f5f9" },
  profileStat: { display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "10px", color: "#475569" },

  actionBox: { background: "#fff", padding: "30px", borderRadius: "15px", border: "1px solid #e2e8f0" },
  primaryBtn: { width: "100%", padding: "12px", background: "#0f172a", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", marginBottom: "12px" },
  secondaryBtn: { width: "100%", padding: "12px", background: "white", color: "#0f172a", border: "1px solid #e2e8f0", borderRadius: "8px", fontWeight: "700", cursor: "pointer" },

  centerWrap: { display: "flex", height: "80vh", alignItems: "center", justifyContent: "center" },
  loader: { border: "4px solid #f1f5f9", borderTop: "4px solid #2563eb", borderRadius: "50%", width: "40px", height: "40px", animation: "spin 1s linear infinite" }
};

export default OfficerHome;