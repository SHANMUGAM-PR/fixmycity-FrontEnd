import React, { useState, useEffect } from "react";
import { getUser, saveUser } from "../../utils/storage";

const OfficerProfile = () => {
  const [officer, setOfficer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = getUser();
    if (!storedUser) {
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8080/api/users/${storedUser.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch profile");
        return res.json();
      })
      .then((data) => {
        setOfficer(data);
        saveUser(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load profile");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setOfficer({ ...officer, [name]: value });
  };

  const handleUpdate = () => {
    setError("");
    setUpdating(true);

    const payload = {
      id: officer.id,
      name: officer.name,
      email: officer.email,
      departmentName: officer.departmentName,
      role: officer.role,
    };

    fetch(`http://localhost:8080/api/users/${officer.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Update failed");
        return res.json();
      })
      .then((data) => {
        setOfficer(data);
        saveUser(data);
        setUpdating(false);
        alert("Profile updated successfully!");
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to update profile. Check backend or network.");
        setUpdating(false);
      });
  };

  if (loading) return <div style={styles.statusMsg}>
    <div className="spinner"></div> Loading Profile...
  </div>;

  if (!officer) return <div style={styles.statusMsg}>Please login to view profile.</div>;

  return (
    <div style={styles.pageBackground}>
      {/* Dynamic CSS for hover and focus effects */}
      <style>
        {`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          input:focus { border-color: #4A90E2 !important; box-shadow: 0 0 8px rgba(74, 144, 226, 0.2) !important; outline: none; }
          button:hover { background-color: #357ABD !important; transform: translateY(-1px); }
          button:active { transform: translateY(0); }
          .spinner { border: 3px solid #f3f3f3; border-top: 3px solid #3498db; border-radius: 50%; width: 20px; height: 20px; animation: spin 1s linear infinite; margin-right: 10px; display: inline-block; vertical-align: middle;}
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}
      </style>

      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Officer Profile</h2>
          <p style={styles.subtitle}>Update your professional credentials</p>
        </div>

        {error && <div style={styles.errorBox}>⚠️ {error}</div>}

        <div style={styles.formGroup}>
          <label style={styles.label}>Full Name</label>
          <input
            type="text"
            name="name"
            value={officer.name || ""}
            onChange={handleChange}
            style={styles.input}
            placeholder="John Doe"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Email Address</label>
          <input
            type="email"
            name="email"
            value={officer.email || ""}
            onChange={handleChange}
            style={styles.input}
            placeholder="john.doe@department.gov"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Department</label>
          <input
            type="text"
            name="departmentName"
            value={officer.departmentName || ""}
            onChange={handleChange}
            style={styles.input}
            placeholder="Cyber Security"
          />
        </div>

        <button
          onClick={handleUpdate}
          disabled={updating}
          style={{
            ...styles.button,
            opacity: updating ? 0.7 : 1,
            cursor: updating ? "not-allowed" : "pointer",
          }}
        >
          {updating ? "Syncing with Server..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

// Professional Stylesheet Object
const styles = {
  pageBackground: {
    minHeight: "100vh",
    backgroundColor: "#f5f7fa",
    padding: "40px 20px",
    display: "flex",
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#ffffff",
    width: "100%",
    maxWidth: "480px",
    padding: "40px",
    borderRadius: "16px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
    animation: "fadeIn 0.5s ease-out",
    height: "fit-content",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  title: {
    margin: 0,
    fontSize: "24px",
    color: "#2c3e50",
    fontWeight: "700",
  },
  subtitle: {
    margin: "5px 0 0",
    fontSize: "14px",
    color: "#7f8c8d",
  },
  errorBox: {
    backgroundColor: "#fff5f5",
    color: "#e53e3e",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
    border: "1px solid #feb2b2",
  },
  formGroup: {
    marginBottom: "20px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#34495e",
    marginBottom: "8px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    width: "100%",
    padding: "12px 15px",
    fontSize: "15px",
    border: "2px solid #edf2f7",
    borderRadius: "10px",
    transition: "all 0.3s ease",
    boxSizing: "border-box",
    backgroundColor: "#fcfdff",
    color: "#2d3436",
  },
  button: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#4A90E2",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "600",
    marginTop: "10px",
    transition: "all 0.2s ease",
  },
  statusMsg: {
    textAlign: "center",
    marginTop: "50px",
    fontSize: "18px",
    color: "#7f8c8d",
    fontFamily: "sans-serif",
  },
};

export default OfficerProfile;