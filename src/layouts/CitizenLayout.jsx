import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { getUser, clearUser } from "../utils/storage";

export default function CitizenLayout() {
  const navigate = useNavigate();
  const user = getUser();

  useEffect(() => {
    if (!user) navigate("/login", { replace: true });
  }, [user, navigate]);

  if (!user) return null;

  const handleLogout = () => {
    clearUser();
    navigate("/login", { replace: true });
  };

  return (
    <div style={styles.wrapper}>
      <nav style={styles.navbar}>
        <NavLink to="/home" style={{ textDecoration: "none" }}>
          <div style={styles.logoContainer}>
            <div style={styles.logoIcon}>🏛️</div>
            <h3 style={styles.logoText}>
              FixMyCity
            </h3>
          </div>
        </NavLink>

        <div style={styles.links}>
          <NavLink to="/home" style={navLinkStyle}>Home</NavLink>
          <NavLink to="/track" style={navLinkStyle}>Track Status</NavLink>
          <NavLink to="/complaint" style={navLinkStyle}>New Complaint</NavLink>

          <div style={styles.divider}></div>

          <button onClick={handleLogout} style={styles.logout}>
            Logout
          </button>
        </div>
      </nav>

      <main style={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}

/* NavLink Active Style */
const navLinkStyle = ({ isActive }) => ({
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: "600",
  padding: "8px 16px",
  borderRadius: "8px",
  transition: "all 0.3s ease",
  color: isActive ? "#2563eb" : "#64748b",
  background: isActive ? "#eff6ff" : "transparent",
});

/* Styles */
const styles = {
  wrapper: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 40px",
    height: "70px",
    background: "rgba(255,255,255,0.8)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
  },
  logoIcon: {
    fontSize: "24px",
  },
  logoText: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "800",
    letterSpacing: "-0.5px",
    color: "#2563eb", // Solid professional blue
  },
  links: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  divider: {
    width: "1px",
    height: "24px",
    background: "#e2e8f0",
    margin: "0 10px",
  },
  logout: {
    padding: "8px 18px",
    cursor: "pointer",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#ef4444",
  },
  content: {
    padding: "16px",
  },
};
