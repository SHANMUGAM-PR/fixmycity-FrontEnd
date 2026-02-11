import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";

export default function OfficerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={styles.layoutWrapper}>
      <nav style={styles.navbar}>
        {/* LEFT SIDE: Brand Branding - Now Clickable */}
        <Link to="/officer/home" style={styles.brandLink}>
          <div style={styles.navLeft}>
            <h1 style={styles.brandTitle}>FIX MY CITY</h1>
            <span style={styles.badge}>OFFICER PORTAL</span>
          </div>
        </Link>

        {/* RIGHT SIDE: Nav Links + Actions */}
        <div style={styles.navRight}>
          <div style={styles.links}>
            <Link 
              to="/officer/home" 
              style={{ ...styles.link, ...(isActive("/officer/home") ? styles.activeLink : {}) }}
            >
              Dashboard
            </Link>
            <Link 
              to="/officer/complaints" 
              style={{ ...styles.link, ...(isActive("/officer/complaints") ? styles.activeLink : {}) }}
            >
              Complaints
            </Link>
            <Link 
              to="/officer/profile" 
              style={{ ...styles.link, ...(isActive("/officer/profile") ? styles.activeLink : {}) }}
            >
              Profile
            </Link>
          </div>
          
          <div style={styles.divider}></div>

          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.contentContainer}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const styles = {
  layoutWrapper: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    backgroundColor: "#f8fafc", 
  },
  navbar: {
    height: "72px",
    backgroundColor: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 60px",
    borderBottom: "1px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  },
  // Added this style for the Link wrapper
  brandLink: {
    textDecoration: "none",
    cursor: "pointer",
    transition: "opacity 0.2s ease",
  },
  navLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  brandTitle: {
    fontSize: "20px",
    fontWeight: "900",
    color: "#0f172a", 
    letterSpacing: "-1px",
    margin: 0,
  },
  badge: {
    fontSize: "10px",
    fontWeight: "700",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    padding: "4px 8px",
    borderRadius: "4px",
    letterSpacing: "0.5px",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "32px",
  },
  links: {
    display: "flex",
    gap: "4px",
  },
  link: {
    color: "#64748b",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
    padding: "10px 16px",
    borderRadius: "6px",
    transition: "all 0.2s ease",
  },
  activeLink: {
    color: "#2563eb", 
    backgroundColor: "#eff6ff",
  },
  divider: {
    width: "1px",
    height: "24px",
    backgroundColor: "#e2e8f0",
  },
  logoutBtn: {
    backgroundColor: "#0f172a",
    color: "#ffffff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "opacity 0.2s ease",
  },
  main: {
    flex: 1,
    padding: "40px",
  },
  contentContainer: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
};