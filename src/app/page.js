"use client";

import { useState, useEffect } from "react";

export default function WeddingRSVP() {
  const [form, setForm] = useState({
    name: "",
    guests: "1",
    dietary: "",
    attending: null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [rsvpList, setRsvpList] = useState([]);
  const [adminPass, setAdminPass] = useState("");
  const [adminError, setAdminError] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAttending = (val) => {
    setForm({ ...form, attending: val });
  };

  const handleSubmit = async () => {
    if (!form.name || form.attending === null) return;
    setLoading(true);
    try {
      await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } catch (e) {
      console.error("Error submitting RSVP:", e);
    }
    setLoading(false);
    setSubmitted(true);
  };

  const handleAdminLogin = async () => {
    try {
      const res = await fetch(`/api/rsvp?password=${encodeURIComponent(adminPass)}`);
      if (res.ok) {
        const data = await res.json();
        setRsvpList(data.rsvps || []);
        setAdminMode(true);
        setAdminError(false);
      } else {
        setAdminError(true);
      }
    } catch {
      setAdminError(true);
    }
  };

  const totalGuests = rsvpList
    .filter((r) => r.attending === "yes")
    .reduce((acc, r) => acc + parseInt(r.guests || 1), 0);

  const attending = rsvpList.filter((r) => r.attending === "yes").length;
  const notAttending = rsvpList.filter((r) => r.attending === "no").length;

  return (
    <div style={styles.root}>
      {!adminMode ? (
        <div className={`wrapper ${visible ? "visible" : ""}`}>
          {/* Header */}
          <header style={styles.header}>
            <div style={styles.datePill}>22 · 05 · 2026</div>
            <h1 style={styles.names}>
              <span className="name-line">Alejandra</span>
              <span style={styles.ampersand}>&</span>
              <span className="name-line">Tamir</span>
            </h1>
            <p style={styles.venue}>Los Ingleses de Chicureo</p>
          </header>

          <div style={styles.divider} />

          {!submitted ? (
            <div style={styles.form}>
              <p style={styles.intro}>
                Nos encantaría que nos acompañes.<br />
                Por favor confirma tu asistencia.
              </p>

              {/* Attending toggle */}
              <div style={styles.toggleGroup}>
                <button
                  style={{
                    ...styles.toggleBtn,
                    ...(form.attending === "yes" ? styles.toggleActive : {}),
                  }}
                  onClick={() => handleAttending("yes")}
                >
                  Asistiré
                </button>
                <button
                  style={{
                    ...styles.toggleBtn,
                    ...(form.attending === "no" ? styles.toggleActiveNo : {}),
                  }}
                  onClick={() => handleAttending("no")}
                >
                  No podré asistir
                </button>
              </div>

              {/* Name */}
              <div style={styles.field}>
                <label style={styles.label}>Nombre completo</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  style={styles.input}
                  className="input-field"
                />
              </div>

              {form.attending === "yes" && (
                <>
                  {/* Guests */}
                  <div style={styles.field}>
                    <label style={styles.label}>
                      Número de acompañantes (incluyéndote)
                    </label>
                    <select
                      name="guests"
                      value={form.guests}
                      onChange={handleChange}
                      style={styles.input}
                      className="input-field"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "persona" : "personas"}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dietary */}
                  <div style={styles.field}>
                    <label style={styles.label}>
                      Restricciones alimentarias{" "}
                      <span style={styles.optional}>(opcional)</span>
                    </label>
                    <input
                      name="dietary"
                      value={form.dietary}
                      onChange={handleChange}
                      placeholder="Ej: vegetariano, sin gluten..."
                      style={styles.input}
                      className="input-field"
                    />
                  </div>
                </>
              )}

              {/* Falabella Registry */}
              <div style={styles.registry}>
                <p style={styles.registryLabel}>Lista de novios</p>
                <div style={styles.registryCard}>
                  <span style={styles.registryBrand}>Falabella</span>
                  <span style={styles.registryCode}>Código · 2103398</span>
                </div>
              </div>

              <button
                style={{
                  ...styles.submitBtn,
                  opacity: !form.name || form.attending === null ? 0.4 : 1,
                  cursor:
                    !form.name || form.attending === null
                      ? "not-allowed"
                      : "pointer",
                }}
                onClick={handleSubmit}
                disabled={!form.name || form.attending === null || loading}
                className="submit-btn"
              >
                {loading ? "Enviando..." : "Confirmar"}
              </button>
            </div>
          ) : (
            <div style={styles.thanks} className="thanks-in">
              {form.attending === "yes" ? (
                <>
                  <div style={styles.thanksMark}>✦</div>
                  <h2 style={styles.thanksTitle}>¡Nos vemos el 22 de mayo!</h2>
                  <p style={styles.thanksText}>
                    {form.name}, gracias por confirmar tu asistencia.
                    <br />
                    Estamos muy felices de celebrar con vosotros.
                  </p>
                </>
              ) : (
                <>
                  <div style={styles.thanksMark}>♡</div>
                  <h2 style={styles.thanksTitle}>¡Gracias por avisarnos!</h2>
                  <p style={styles.thanksText}>
                    {form.name}, lamentamos que no puedas acompañarnos,
                    <br />
                    pero te tendremos muy presente.
                  </p>
                </>
              )}
            </div>
          )}

          <div style={styles.divider} />

          {/* Admin access */}
          <div style={styles.adminSection}>
            <input
              type="password"
              placeholder="Acceso novios"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              style={styles.adminInput}
              onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
            />
            <button onClick={handleAdminLogin} style={styles.adminBtn}>
              →
            </button>
            {adminError && (
              <span style={styles.adminError}>Contraseña incorrecta</span>
            )}
          </div>
        </div>
      ) : (
        /* Admin panel */
        <div className={`wrapper ${visible ? "visible" : ""}`}>
          <header style={styles.header}>
            <div style={styles.datePill}>Panel de confirmaciones</div>
            <h1 style={{ ...styles.names, fontSize: "clamp(2rem, 6vw, 3.5rem)" }}>
              Alejandra & Tamir
            </h1>
          </header>

          <div style={styles.statsRow}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{attending}</span>
              <span style={styles.statLabel}>Confirmados</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{totalGuests}</span>
              <span style={styles.statLabel}>Total personas</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statNum}>{notAttending}</span>
              <span style={styles.statLabel}>No asisten</span>
            </div>
          </div>

          <div style={styles.divider} />

          {rsvpList.length === 0 ? (
            <p style={{ ...styles.intro, textAlign: "center" }}>
              Aún no hay confirmaciones.
            </p>
          ) : (
            <div style={styles.rsvpList}>
              {rsvpList.map((r) => (
                <div key={r.id} style={styles.rsvpCard}>
                  <div style={styles.rsvpTop}>
                    <strong style={styles.rsvpName}>{r.name}</strong>
                    <span
                      style={{
                        ...styles.badge,
                        background: r.attending === "yes" ? "#1a1a1a" : "#e5e5e5",
                        color: r.attending === "yes" ? "#fff" : "#666",
                      }}
                    >
                      {r.attending === "yes" ? "Asiste" : "No asiste"}
                    </span>
                  </div>
                  {r.attending === "yes" && (
                    <div style={styles.rsvpDetails}>
                      <span>
                        👥 {r.guests}{" "}
                        {parseInt(r.guests) === 1 ? "persona" : "personas"}
                      </span>
                      {r.dietary && <span>🍽 {r.dietary}</span>}
                    </div>
                  )}
                  <div style={styles.rsvpDate}>
                    {new Date(r.timestamp).toLocaleDateString("es-CL", {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            style={{ ...styles.submitBtn, marginTop: "2rem" }}
            onClick={() => {
              setAdminMode(false);
              setAdminPass("");
            }}
            className="submit-btn"
          >
            ← Volver
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#f8f6f2",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "3rem 1.5rem 4rem",
    fontFamily: "'Cormorant Garamond', 'Georgia', serif",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  datePill: {
    display: "inline-block",
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.72rem",
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "#999",
    marginBottom: "1.5rem",
  },
  names: {
    fontSize: "clamp(2.8rem, 8vw, 5.5rem)",
    fontWeight: 300,
    lineHeight: 1.05,
    color: "#1a1a1a",
    margin: "0 0 0.6rem",
    letterSpacing: "-0.01em",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.1em",
  },
  ampersand: {
    fontSize: "0.55em",
    color: "#bba97c",
    fontStyle: "italic",
    lineHeight: 1,
  },
  venue: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.7rem",
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    color: "#aaa",
    margin: 0,
  },
  divider: {
    height: "1px",
    background: "linear-gradient(to right, transparent, #d4c9b0, transparent)",
    margin: "2rem 0",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  intro: {
    textAlign: "center",
    color: "#666",
    fontSize: "1.05rem",
    lineHeight: 1.7,
    margin: 0,
    fontStyle: "italic",
  },
  toggleGroup: {
    display: "flex",
    gap: "0.75rem",
  },
  toggleBtn: {
    flex: 1,
    padding: "0.85rem 1rem",
    border: "1.5px solid #d4c9b0",
    background: "transparent",
    borderRadius: "4px",
    cursor: "pointer",
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.72rem",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#888",
    transition: "all 0.2s ease",
  },
  toggleActive: {
    background: "#1a1a1a",
    borderColor: "#1a1a1a",
    color: "#fff",
  },
  toggleActiveNo: {
    background: "#f0ede8",
    borderColor: "#c4b9a0",
    color: "#555",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  label: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.68rem",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: "#999",
  },
  optional: {
    fontStyle: "italic",
    textTransform: "none",
    letterSpacing: 0,
    fontSize: "0.85em",
  },
  input: {
    padding: "0.85rem 1rem",
    border: "1.5px solid #e0dbd1",
    borderRadius: "4px",
    background: "#fff",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1rem",
    color: "#1a1a1a",
    outline: "none",
    transition: "border-color 0.2s",
    appearance: "none",
    width: "100%",
  },
  submitBtn: {
    padding: "1rem 2rem",
    background: "#1a1a1a",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.75rem",
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    cursor: "pointer",
    transition: "background 0.2s",
    marginTop: "0.5rem",
    width: "100%",
  },
  thanks: {
    textAlign: "center",
    padding: "1rem 0",
  },
  thanksMark: {
    fontSize: "2.5rem",
    color: "#bba97c",
    marginBottom: "1rem",
  },
  thanksTitle: {
    fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
    fontWeight: 300,
    color: "#1a1a1a",
    margin: "0 0 1rem",
  },
  thanksText: {
    color: "#777",
    fontSize: "1.05rem",
    lineHeight: 1.8,
    fontStyle: "italic",
  },
  registry: {
    textAlign: "center",
    margin: "0.5rem 0",
  },
  registryLabel: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.68rem",
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    color: "#aaa",
    margin: "0 0 0.85rem",
  },
  registryCard: {
    display: "inline-flex",
    alignItems: "center",
    gap: "1.25rem",
    padding: "0.85rem 2rem",
    border: "1.5px solid #e0dbd1",
    borderRadius: "4px",
    background: "#fff",
  },
  registryBrand: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.1rem",
    fontWeight: 400,
    color: "#1a1a1a",
    letterSpacing: "0.04em",
  },
  registryCode: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.72rem",
    color: "#bba97c",
    letterSpacing: "0.1em",
    borderLeft: "1px solid #e0dbd1",
    paddingLeft: "1.25rem",
  },
  adminSection: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    justifyContent: "center",
  },
  adminInput: {
    padding: "0.5rem 0.75rem",
    border: "1px solid #e0dbd1",
    borderRadius: "4px",
    background: "transparent",
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.72rem",
    color: "#bbb",
    outline: "none",
    width: "140px",
  },
  adminBtn: {
    background: "transparent",
    border: "none",
    color: "#bbb",
    cursor: "pointer",
    fontSize: "1rem",
  },
  adminError: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.65rem",
    color: "#c44",
    letterSpacing: "0.05em",
  },
  statsRow: {
    display: "flex",
    justifyContent: "space-around",
    margin: "1.5rem 0",
  },
  stat: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },
  statNum: {
    fontSize: "2.5rem",
    fontWeight: 300,
    color: "#1a1a1a",
    lineHeight: 1,
  },
  statLabel: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.65rem",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#aaa",
  },
  rsvpList: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  rsvpCard: {
    padding: "1rem 1.25rem",
    border: "1px solid #e8e3d9",
    borderRadius: "6px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  rsvpTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rsvpName: {
    fontSize: "1.1rem",
    fontWeight: 400,
    color: "#1a1a1a",
  },
  badge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.62rem",
    letterSpacing: "0.08em",
    padding: "0.25rem 0.6rem",
    borderRadius: "3px",
    textTransform: "uppercase",
  },
  rsvpDetails: {
    display: "flex",
    gap: "1rem",
    fontSize: "0.88rem",
    color: "#777",
  },
  rsvpDate: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "0.62rem",
    color: "#bbb",
    letterSpacing: "0.05em",
  },
};
