import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../config/axios.config";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "CITIZEN",
    departmentName: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name || !form.email) {
      setError("Please fill all fields");
      return;
    }

    // Officer must select department
    if (form.role === "OFFICER" && !form.departmentName) {
      setError("Please select department");
      return;
    }

    try {
      setLoading(true);

      await api.post("/users", {
        name: form.name,
        email: form.email,
        role: form.role,
        departmentName:
          form.role === "OFFICER" ? form.departmentName : null,
      });

      setSuccess("Account created successfully!");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      console.error(err);
      setError("User already exists or backend error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create account</h2>
        <p style={styles.subtitle}>Register for civic services</p>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleRegister}>
          <input
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            style={styles.input}
          />

          {/* ROLE */}
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="CITIZEN">CITIZEN</option>
            <option value="OFFICER">OFFICER</option>
          </select>

          {/* DEPARTMENT (only officer) */}
          {form.role === "OFFICER" && (
            <select
              name="departmentName"
              value={form.departmentName}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="">Select Department</option>
              <option value="WATER">Water</option>
              <option value="ELECTRICITY">Electricity</option>
              <option value="ROAD">Road</option>
              <option value="SANITATION">Sanitation</option>
            </select>
          )}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Already have an account?</span>
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;


/* ---------- Google-style minimal design ---------- */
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
  success: {
    background: "#e6f4ea",
    color: "#137333",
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
