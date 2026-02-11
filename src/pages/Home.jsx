import { useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../utils/storage";

function Home() {
  const user = getUser();
  const [hoveredCard, setHoveredCard] = useState(null);

  const infoCards = [
    {
      title: "📢 Raise Complaint",
      text: "Report civic issues like water, road, streetlight, or garbage problems easily.",
      color: "#3b82f6",
      path: "/complaint"
    },
    {
      title: "📍 Track Status",
      text: "Track the status of your complaints in real time using your complaint ID.",
      color: "#10b981",
      path: "/track"
    },
    {
      title: "🏛️ Government Action",
      text: "Your complaint will be reviewed and resolved by the concerned department.",
      color: "#f59e0b",
      path: "/home"
    },
  ];

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
          .animate-section {
            animation: fadeInUp 0.6s ease-out forwards;
            opacity: 0;
          }
        `}
      </style>

      {/* 1. Public Notice */}
      <div className="animate-section" style={{ ...styles.noticeBanner, animationDelay: "0.1s" }}>
        <div style={styles.pulseContainer}>
          <span style={styles.noticeBadge}>PUBLIC NOTICE</span>
        </div>
        <p style={styles.noticeText}>
          🚧 <strong>Maintenance Alert:</strong> Scheduled water pipeline repairs in Zone 4 this Sunday.
        </p>
      </div>

      {/* 2. Welcome Header */}
      <div className="animate-section" style={{ ...styles.card, animationDelay: "0.2s" }}>
        <h2 style={styles.title}>Welcome, {user?.name || "Citizen"} 👋</h2>
        <p style={styles.subtitle}>
          Manage your civic requests and contribute to a better city environment.
        </p>
      </div>

      {/* 3. Info Cards Grid */}
      <div className="animate-section" style={{ ...styles.grid, animationDelay: "0.3s" }}>
        {infoCards.map((card, idx) => (
          <Link 
            to={card.path} 
            key={idx} 
            style={styles.linkWrapper}
            onMouseEnter={() => setHoveredCard(idx)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div
              style={{
                ...styles.infoCard,
                borderTop: `4px solid ${card.color}`,
                ...(hoveredCard === idx ? styles.infoCardHover : {}),
              }}
            >
              <h3 style={styles.infoTitle}>{card.title}</h3>
              <p style={styles.infoText}>{card.text}</p>
              
              {/* HIDDEN BY DEFAULT - SHOWS ON HOVER */}
              <div style={{
                  ...styles.arrow,
                  opacity: hoveredCard === idx ? 1 : 0,
                  transform: hoveredCard === idx ? "translateX(0)" : "translateX(-10px)"
              }}>
                  Explore Section →
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 4. Assistance Section */}
      <div className="animate-section" style={{ ...styles.assistanceSection, animationDelay: "0.4s" }}>
        <div style={styles.assistanceHeader}>
            <h3 style={styles.sectionTitle}>Need Assistance?</h3>
            <div style={styles.statusBadge}>● Support Online</div>
        </div>
        <div style={styles.contactGrid}>
          {[
            { icon: "📞", label: "Helpline", val: "1800-123-4567" },
            { icon: "✉️", label: "Email Support", val: "help@city.gov" },
            { icon: "⏰", label: "Office Hours", val: "Mon-Sat, 9AM-6PM" }
          ].map((item, i) => (
            <div key={i} style={styles.contactItem}>
              <span style={styles.contactIcon}>{item.icon}</span>
              <div>
                <p style={styles.contactLabel}>{item.label}</p>
                <p style={styles.contactValue}>{item.val}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;

/* ---------- Styles ---------- */

const styles = {
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "'Inter', sans-serif",
    color: "#1e293b",
    display: "flex",
    flexDirection: "column",
    gap: "30px",
  },
  linkWrapper: {
    textDecoration: "none",
    color: "inherit",
    display: "flex",
  },
  noticeBanner: {
    background: "#fff7ed",
    border: "1px solid #ffedd5",
    padding: "14px 24px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  pulseContainer: {
    animation: "pulse 2s infinite ease-in-out",
  },
  noticeBadge: {
    background: "#f97316",
    color: "#fff",
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "20px",
    letterSpacing: "0.5px",
  },
  noticeText: {
    margin: 0,
    fontSize: "14px",
    color: "#9a3412",
  },
  card: {
    background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
    padding: "40px",
    borderRadius: "20px",
    boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
    border: "1px solid #f1f5f9",
  },
  title: {
    margin: 0,
    fontSize: "32px",
    fontWeight: "800",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    marginTop: "12px",
    fontSize: "18px",
    color: "#64748b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "25px",
  },
  infoCard: {
    flex: 1,
    background: "#fff",
    padding: "32px",
    borderRadius: "16px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    cursor: "pointer",
    border: "1px solid #f1f5f9",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  infoCardHover: {
    transform: "translateY(-8px)",
    boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
    borderColor: "#e2e8f0",
  },
  infoTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "12px",
    color: "#1e293b",
  },
  infoText: {
    fontSize: "15px",
    color: "#475569",
    lineHeight: "1.6",
    marginBottom: "10px",
  },
  arrow: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#2563eb",
    transition: "all 0.3s ease-out", // Smooth transition for opacity and movement
  },
  assistanceSection: {
    background: "#0f172a",
    color: "#f8fafc",
    padding: "40px",
    borderRadius: "24px",
  },
  assistanceHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    borderBottom: "1px solid #334155",
    paddingBottom: "20px",
  },
  sectionTitle: {
    fontSize: "22px",
    fontWeight: "700",
    margin: 0,
  },
  statusBadge: {
    fontSize: "12px",
    color: "#4ade80",
    fontWeight: "600",
    background: "rgba(74, 222, 128, 0.1)",
    padding: "4px 12px",
    borderRadius: "20px",
  },
  contactGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "30px",
  },
  contactItem: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  contactIcon: {
    fontSize: "24px",
    background: "rgba(255,255,255,0.05)",
    width: "50px",
    height: "50px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "12px",
  },
  contactLabel: {
    fontSize: "11px",
    color: "#94a3b8",
    margin: 0,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  contactValue: {
    fontSize: "16px",
    fontWeight: "500",
    margin: 0,
  },
};