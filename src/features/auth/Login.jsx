import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { saveUser } from "../../utils/storage";

function Login() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("CITIZEN");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email) {
      setError("Please enter Name and Email");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:8080/api/users/getByNameEmail?name=${encodeURIComponent(
          name
        )}&email=${encodeURIComponent(email)}`,
        {
          headers: { Accept: "application/json" },
        }
      );

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();

      if (!data.exists || !data.userId) {
        setError("User not found. Please register first.");
        return;
      }

      // ✅ NORMALIZE ROLES (VERY IMPORTANT)
      const backendRole = data.role?.trim().toUpperCase();
      const selectedRole = role.trim().toUpperCase();

      // 🔐 ROLE CHECK
      if (backendRole !== selectedRole) {
        setError(`You are not registered as ${selectedRole}`);
        return;
      }

      // 💾 SAVE USER
      saveUser({
        userId: data.userId,
        name: data.name,
        email: data.email,
        role: backendRole,
        departmentName: data.departmentName || "",
      });

      // ✅ ROLE BASED REDIRECT (BACKEND ROLE ONLY)
      if (backendRole === "CITIZEN") {
        navigate("/home", { replace: true });
      } else if (backendRole === "OFFICER") {
        navigate("/officer/", { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Check backend or network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Sign in</h2>
        <p style={styles.subtitle}>Use your civic account</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          {/* ROLE SELECT */}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={styles.input}
          >
            <option value="CITIZEN">CITIZEN</option>
            <option value="OFFICER">OFFICER</option>
          </select>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div style={styles.footer}>
          <span>New here?</span>
          <Link to="/register" style={styles.link}>
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;


// ---------- Styles ----------
const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f8f9fa",
    padding: "16px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "36px 32px",
    borderRadius: "8px",
    border: "1px solid #dadce0",
  },
  title: {
    fontSize: "22px",
    fontWeight: "500",
    marginBottom: "6px",
    textAlign: "center",
  },
  subtitle: {
    fontSize: "14px",
    color: "#5f6368",
    marginBottom: "24px",
    textAlign: "center",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "16px",
    borderRadius: "4px",
    border: "1px solid #dadce0",
    fontSize: "14px",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#1a73e8",
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "14px",
    cursor: "pointer",
    marginTop: "8px",
  },
  error: {
    background: "#fce8e6",
    color: "#d93025",
    padding: "10px",
    borderRadius: "4px",
    fontSize: "13px",
    marginBottom: "16px",
    textAlign: "center",
  },
  footer: {
    marginTop: "24px",
    display: "flex",
    justifyContent: "space-between",
    fontSize: "14px",
  },
  link: {
    color: "#1a73e8",
    textDecoration: "none",
    fontWeight: "500",
  },
};
