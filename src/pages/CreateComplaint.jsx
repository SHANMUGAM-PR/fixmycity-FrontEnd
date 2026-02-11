import React, { useState, useEffect, useMemo, useRef } from "react";
import { getUser } from "../utils/storage";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Modern Marker Fix
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 16);
      map.invalidateSize();
    }
  }, [lat, lng, map]);
  return null;
}

function CreateComplaint() {
  const user = getUser();
  const markerRef = useRef(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "WATER",
  });

  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    address: "Detecting location...",
    isFetching: true,
  });

  const categories = {
    WATER: { label: "Water", icon: "💧", color: "#3b82f6" },
    ELECTRICITY: { label: "Power", icon: "⚡", color: "#eab308" },
    ROAD: { label: "Roads", icon: "🛣️", color: "#64748b" },
    GARBAGE: { label: "Waste", icon: "🗑️", color: "#10b981" },
  };

  // UPDATED: Search using Address instead of Lat/Lng
  const handleSearchOnGoogleMaps = () => {
    if (location.address && location.address !== "Detecting location...") {
      // encodeURIComponent handles spaces, commas, and special characters
      const query = encodeURIComponent(location.address);
      const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
      window.open(url, "_blank");
    } else if (location.latitude && location.longitude) {
      // Fallback to coordinates if address isn't ready
      const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
      window.open(url, "_blank");
    } else {
      setMessage("Please wait for location to load.");
    }
  };

  const getAddressFromCoords = async (lat, lon) => {
    setLocation(prev => ({ ...prev, isFetching: true, latitude: lat, longitude: lon }));
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
      );
      const data = await response.json();
      setLocation({
        latitude: lat,
        longitude: lon,
        address: data.display_name || "Unknown location",
        isFetching: false,
      });
    } catch (error) {
      setLocation({
        latitude: lat,
        longitude: lon,
        address: "Pin dropped manually",
        isFetching: false,
      });
    }
  };

  const handleFetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported.");
      return;
    }
    setLocation(prev => ({ ...prev, isFetching: true }));
    navigator.geolocation.getCurrentPosition(
      (pos) => getAddressFromCoords(pos.coords.latitude, pos.coords.longitude),
      () => {
        setMessage("Location access denied.");
        setLocation(prev => ({ ...prev, isFetching: false }));
        if (!location.latitude) getAddressFromCoords(12.9716, 77.5946);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => { handleFetchCurrentLocation(); }, []);

  const eventHandlers = useMemo(() => ({
    dragend() {
      const marker = markerRef.current;
      if (marker != null) {
        const { lat, lng } = marker.getLatLng();
        getAddressFromCoords(lat, lng);
      }
    },
  }), []);

  const handleSubmit = async () => {
    if (!location.latitude) return setMessage("Pin a location first.");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, citizenId: user?.id, latitude: location.latitude, longitude: location.longitude, address: location.address }),
      });
      if (res.ok) setStep(4);
    } catch (e) { setMessage("Submission failed."); }
    finally { setLoading(false); }
  };

  return (
    <div style={styles.pageWrapper}>
      <div style={styles.container}>
        {step < 4 && (
          <div style={styles.progressHeader}>
            <div style={{ ...styles.progressBar, width: `${(step / 3) * 100}%` }}></div>
            <span style={styles.stepCount}>Step {step} of 3</span>
          </div>
        )}

        <div style={styles.card}>
          {step === 1 && (
            <div>
              <h2 style={styles.cardTitle}>Issue Category</h2>
              <div style={styles.categoryGrid}>
                {Object.entries(categories).map(([key, val]) => (
                  <div key={key} onClick={() => setFormData({ ...formData, category: key })}
                    style={{ ...styles.catBox, borderColor: formData.category === key ? val.color : "#f1f5f9", background: formData.category === key ? `${val.color}10` : "#fff" }}>
                    <span style={styles.catIcon}>{val.icon}</span>
                    <span style={{ ...styles.catLabel, color: formData.category === key ? val.color : "#475569" }}>{val.label}</span>
                  </div>
                ))}
              </div>
              <label style={styles.fieldLabel}>Brief Heading</label>
              <input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Broken pipe" style={styles.input} />
              <button disabled={!formData.title} onClick={() => setStep(2)} style={styles.primaryBtn}>Next Step</button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={styles.cardTitle}>Details</h2>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the issue..." style={styles.textarea} />
              <div style={styles.btnRow}>
                <button onClick={() => setStep(1)} style={styles.secondaryBtn}>Back</button>
                <button disabled={!formData.description} onClick={() => setStep(3)} style={styles.primaryBtn}>Review Map</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={styles.cardTitle}>Pin Location</h2>
              <div style={styles.mapContainerOuter}>
                <div style={styles.mapActionContainer}>
                  <button onClick={handleFetchCurrentLocation} style={styles.mapActionBtn} disabled={location.isFetching}>
                    {location.isFetching ? "⏳" : "🎯 Reset GPS"}
                  </button>
                  <button onClick={handleSearchOnGoogleMaps} style={{...styles.mapActionBtn, background: '#4285F4', color: '#fff', border: 'none'}}>
                    🌐 View Address on Google Maps
                  </button>
                </div>

                <div style={styles.mapFrame}>
                  {location.latitude ? (
                    <MapContainer center={[location.latitude, location.longitude]} zoom={16} style={{ height: "100%", width: "100%" }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker draggable={true} eventHandlers={eventHandlers} position={[location.latitude, location.longitude]} ref={markerRef} />
                      <RecenterMap lat={location.latitude} lng={location.longitude} />
                    </MapContainer>
                  ) : <div style={styles.mapLoading}>Locating...</div>}
                </div>
                <div style={styles.addressOverlay}>
                  <div style={styles.addressPill}>{location.isFetching ? "🔍 Fetching Address..." : location.address}</div>
                </div>
              </div>
              <div style={styles.btnRow}>
                <button onClick={() => setStep(2)} style={styles.secondaryBtn}>Back</button>
                <button onClick={handleSubmit} disabled={loading || location.isFetching} style={styles.submitBtn}>Submit</button>
              </div>
            </div>
          )}

          {step === 4 && <div style={{ textAlign: "center" }}><div style={styles.successCircle}>✓</div><h2 style={styles.cardTitle}>Submitted</h2><button onClick={() => window.location.href = "/home"} style={styles.primaryBtn}>Home</button></div>}
        </div>
        {message && <div style={styles.errorToast}>{message}</div>}
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: { minHeight: "100vh", background: "#f8fafc", padding: "20px", fontFamily: "'Inter', sans-serif" },
  container: { maxWidth: "450px", margin: "0 auto" },
  progressHeader: { marginBottom: "20px", textAlign: "right" },
  progressBar: { height: "6px", background: "#3b82f6", borderRadius: "10px" },
  stepCount: { fontSize: "12px", color: "#64748b" },
  card: { background: "#fff", padding: "32px", borderRadius: "28px", boxShadow: "0 20px 50px rgba(0,0,0,0.05)" },
  cardTitle: { fontSize: "24px", fontWeight: "800", marginBottom: "16px" },
  categoryGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" },
  catBox: { padding: "16px", borderRadius: "16px", border: "2px solid", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center" },
  catIcon: { fontSize: "24px" },
  catLabel: { fontSize: "14px", fontWeight: "700" },
  fieldLabel: { fontSize: "12px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase" },
  input: { width: "100%", padding: "16px", borderRadius: "14px", border: "1.5px solid #e2e8f0", marginBottom: "20px", boxSizing: "border-box" },
  textarea: { width: "100%", padding: "16px", height: "140px", borderRadius: "14px", border: "1.5px solid #e2e8f0", marginBottom: "20px", boxSizing: "border-box", resize: "none" },
  mapContainerOuter: { position: "relative", marginBottom: "20px" },
  mapFrame: { height: "280px", borderRadius: "20px", overflow: "hidden", border: "1px solid #e2e8f0" },
  mapActionContainer: { position: "absolute", top: "12px", right: "12px", zIndex: 1001, display: "flex", flexDirection: "column", gap: "8px" },
  mapActionBtn: { background: "#fff", border: "1px solid #e2e8f0", padding: "10px 14px", borderRadius: "12px", fontWeight: "bold", cursor: "pointer", fontSize: "11px" },
  addressOverlay: { position: "absolute", bottom: "12px", left: "12px", right: "12px", zIndex: 1000 },
  addressPill: { background: "#fff", padding: "10px 16px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
  mapLoading: { height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f1f5f9" },
  btnRow: { display: "flex", gap: "12px" },
  primaryBtn: { width: "100%", padding: "16px", background: "#1e293b", color: "#fff", borderRadius: "16px", border: "none", fontWeight: "700" },
  secondaryBtn: { padding: "16px", background: "#f1f5f9", borderRadius: "16px", border: "none" },
  submitBtn: { flex: 1, padding: "16px", background: "#3b82f6", color: "#fff", borderRadius: "16px", border: "none" },
  successCircle: { width: "64px", height: "64px", background: "#10b981", color: "#fff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" },
  errorToast: { color: "#ef4444", textAlign: "center", fontWeight: "600" }
};

export default CreateComplaint;