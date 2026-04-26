import { useState, useEffect, useRef, useCallback } from "react";

// ─── Constantes y datos ───────────────────────────────────────────────────────
const G = "#1a6b3c", GL = "#e8f5ee", GS = "#4caf72", Y = "#f5c518", YD = "#c79a0f";

const MAT_CFG = {
  "Plástico (PET)": { pts: 40, icon: "🍾", caneca: "Caneca blanca" },
  "Cartón":         { pts: 20, icon: "📦", caneca: "Caneca gris" },
  "Vidrio":         { pts: 25, icon: "🍶", caneca: "Caneca verde" },
  "Aluminio":       { pts: 60, icon: "🥫", caneca: "Caneca gris" },
  "Papel":          { pts: 15, icon: "📄", caneca: "Caneca gris" },
  "Tetrapack":      { pts: 30, icon: "🧃", caneca: "Caneca gris" },
  "Electrónicos":   { pts: 80, icon: "💻", caneca: "Punto especial" },
  "Metal":          { pts: 50, icon: "🔩", caneca: "Caneca gris" },
};

const REWARDS = [
  { id: 1, titulo: "10% descuento tienda",      empresa: "SuperMercado Verde", pts: 1000, icon: "%",  color: G },
  { id: 2, titulo: "Bono $5.000 en compras",    empresa: "SuperMercado Verde", pts: 1500, icon: "$",  color: YD },
  { id: 3, titulo: "Bebida 500ml gratis",        empresa: "EcoTienda",          pts: 1200, icon: "🧃", color: G },
  { id: 4, titulo: "Bolsa reutilizable",         empresa: "EcoTienda",          pts: 800,  icon: "👜", color: "#0f6e56" },
  { id: 5, titulo: "Café gratis",                empresa: "Café Verde",         pts: 600,  icon: "☕", color: "#854f0b" },
  { id: 6, titulo: "Bono $10.000",               empresa: "SuperMercado Verde", pts: 2500, icon: "💳", color: "#1e40af" },
];

const ALL_POINTS = [
  { id: 1, name: "Punto Verde Centro",   address: "Calle 26 # 13-19, La Candelaria", distance: "0.4 km", open: true,  hours: "Lun - Dom: 7:00 AM - 7:00 PM",  materials: ["Plástico","Vidrio","Papel"],              rating: 4.8, phone: "601 234 5678" },
  { id: 2, name: "EcoPunto Norte",       address: "Cra 7 # 67-45, Chapinero",        distance: "1.2 km", open: true,  hours: "Lun - Sáb: 8:00 AM - 6:00 PM",  materials: ["Papel","Cartón","Metal"],                 rating: 4.5, phone: "601 345 6789" },
  { id: 3, name: "Supermercado Verde",   address: "Av. 19 # 103-20, Usaquén",        distance: "2.1 km", open: true,  hours: "Lun - Dom: 8:00 AM - 9:00 PM",  materials: ["Plástico","Vidrio","Metal","Papel"],      rating: 4.6, phone: "601 456 7890" },
  { id: 4, name: "EcoPunto Sur",         address: "Cra 30 # 3-50, Puente Aranda",    distance: "3.5 km", open: false, hours: "Lun - Vie: 7:00 AM - 5:00 PM",  materials: ["Metal","Electrónicos"],                  rating: 4.2, phone: "601 567 8901" },
  { id: 5, name: "Centro Verde Kennedy", address: "Av. 1 de Mayo # 50-30, Kennedy",  distance: "4.8 km", open: true,  hours: "Mar - Dom: 9:00 AM - 6:00 PM",  materials: ["Plástico","Papel","Vidrio","Orgánico"],   rating: 4.7, phone: "601 678 9012" },
  { id: 6, name: "Eco Hub Suba",         address: "Cra 91 # 147-27, Suba",           distance: "6.2 km", open: false, hours: "Lun - Sáb: 8:00 AM - 5:00 PM",  materials: ["Papel","Metal","Vidrio"],                 rating: 4.3, phone: "601 789 0123" },
];

const MAT_COLORS = {
  "Plástico": "#2d7a4f", "Vidrio": "#3a9c63", "Papel": "#6b7280",
  "Cartón": "#92400e",   "Metal": "#f0b429",  "Orgánico": "#22c55e", "Electrónicos": "#2563eb",
};

const CHART_DATA = [
  { label: "1 may", val: 32, pts: 280 },
  { label: "2 may", val: 41, pts: 350 },
  { label: "3 may", val: 38, pts: 330 },
  { label: "4 may", val: 45, pts: 400 },
  { label: "5 may", val: 64, pts: 735, hi: true },
  { label: "6 may", val: 37, pts: 310 },
  { label: "7 may", val: 28, pts: 240 },
];

const MAT_ICONS = {
  "Plástico (PET)": "🍾", "Cartón": "📦", "Vidrio": "🍶",
  "Aluminio": "🥫", "Papel": "📄", "Tetrapack": "🧃",
  "Electrónicos": "💻", "Metal": "🔩", "Orgánico": "🥦", "Tela": "👕",
};

const INITIAL_ENTREGAS = [
  { id: 1, material: "Plástico (PET)", icon: "🍾", punto: "Punto Verde Centro",  fecha: "20 May 2024", peso: 2.25, pts: 120, estado: "Validada" },
  { id: 2, material: "Cartón",         icon: "📦", punto: "EcoPunto Norte",       fecha: "18 May 2024", peso: 3.80, pts: 80,  estado: "Validada" },
  { id: 3, material: "Vidrio",         icon: "🍶", punto: "Punto Verde Centro",  fecha: "15 May 2024", peso: 1.60, pts: 60,  estado: "Validada" },
  { id: 4, material: "Aluminio",       icon: "🥫", punto: "EcoPunto Sur",         fecha: "12 May 2024", peso: 1.20, pts: 40,  estado: "Pendiente" },
];

const INITIAL_HISTORIAL = [
  { id: 1, desc: "Ganaste 120 puntos",  sub: "Entrega de Plástico (PET)",          tiempo: "Hace 2 horas", icon: "⭐" },
  { id: 2, desc: "Ganaste 80 puntos",   sub: "Entrega de Cartón",                  tiempo: "18 May 2024",  icon: "⭐" },
  { id: 3, desc: "Canje realizado",     sub: "10% de descuento en toda la tienda", tiempo: "15 May 2024",  icon: "🎁" },
];

const INITIAL_IA_HIST = [
  { id: 1, material: "Plástico (PET)", confianza: 98, caneca: "Caneca blanca", fecha: "2024-05-20", icon: "🍾" },
  { id: 2, material: "Cartón",         confianza: 94, caneca: "Caneca gris",   fecha: "2024-05-18", icon: "📦" },
];

const INITIAL_USUARIOS = [
  { id: 1, nombre: "Ana García",   email: "ana@email.com",    rol: "Admin",      pts: 2560, activo: true,  av: "AG" },
  { id: 2, nombre: "Carlos Ruiz",  email: "carlos@email.com", rol: "Reciclador", pts: 1340, activo: true,  av: "CR" },
  { id: 3, nombre: "María López",  email: "maria@email.com",  rol: "Validador",  pts: 980,  activo: false, av: "ML" },
  { id: 4, nombre: "José Torres",  email: "jose@email.com",   rol: "Reciclador", pts: 450,  activo: true,  av: "JT" },
  { id: 5, nombre: "Luisa Mora",   email: "luisa@email.com",  rol: "Empresa",    pts: 3200, activo: true,  av: "LM" },
];

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [onDone]);
  const bg = type === "error" ? "#991b1b" : type === "warning" ? YD : G;
  return (
    <div style={{
      background: bg, color: "#fff", padding: "10px 18px", borderRadius: 10,
      fontSize: 13, fontWeight: 700, boxShadow: "0 4px 16px rgba(0,0,0,.18)",
      maxWidth: 280, animation: "tin .25s ease",
    }}>{msg}</div>
  );
}

function ToastContainer({ toasts, remove }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => <Toast key={t.id} msg={t.msg} type={t.type} onDone={() => remove(t.id)} />)}
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
function Dashboard({ state, setView }) {
  const totalKg = state.entregas.reduce((a, e) => a + e.peso, 0);
  const max = Math.max(...CHART_DATA.map(d => d.val));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
      {/* Resumen reciclaje */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>🌿 Resumen de reciclaje</div>
          <div style={{ fontSize: 12, color: "#9ca3af", background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 8, padding: "4px 10px" }}>📅 Este mes ▾</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>Total reciclado</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1f2937", lineHeight: 1 }}>{totalKg.toFixed(1)} kg</div>
            <div style={{ fontSize: 11, color: GS, marginTop: 4 }}>↑ 12% vs mes anterior</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>Puntos acumulados</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1f2937", lineHeight: 1 }}>{state.pts.toLocaleString()} ⭐</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>Disponibles</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100, marginBottom: 6 }}>
          {CHART_DATA.map((d, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              {d.hi && (
                <div style={{ background: G, color: "#fff", borderRadius: 6, padding: "2px 6px", fontSize: 9, fontWeight: 700, whiteSpace: "nowrap", textAlign: "center" }}>
                  {d.val}kg<br />+{d.pts}pts
                </div>
              )}
              <div style={{ width: "100%", height: Math.max(4, Math.round((d.val / max) * 70)), background: d.hi ? Y : GL, borderRadius: "4px 4px 0 0" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {CHART_DATA.map((d, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 9, color: "#9ca3af" }}>{d.label}</div>
          ))}
        </div>
      </div>

      {/* Entregas recientes */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>♻️ Entregas recientes</div>
          <span style={{ fontSize: 12, color: G, cursor: "pointer", fontWeight: 600 }} onClick={() => setView("entregas")}>Ver todas</span>
        </div>
        {state.entregas.slice(0, 4).map(e => (
          <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f3f4f6" }}>
            <div style={{ width: 38, height: 38, background: GL, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{e.icon}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{e.material}</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>{e.punto}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{e.peso} kg</div>
              <div style={{ fontSize: 11, color: G, fontWeight: 700 }}>+{e.pts} pts</div>
              <span className={`badge ${e.estado === "Validada" ? "badge-success" : "badge-gray"}`}>{e.estado}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recompensas */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>🎁 Recompensas disponibles</div>
          <span style={{ fontSize: 12, color: G, cursor: "pointer", fontWeight: 600 }} onClick={() => setView("recompensas")}>Ver todas</span>
        </div>
        {REWARDS.slice(0, 3).map(r => (
          <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, background: r.color, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff", fontWeight: 700, flexShrink: 0 }}>{r.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{r.titulo}</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>{r.empresa}</div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 14, color: G }}>{r.pts.toLocaleString()} pts</div>
          </div>
        ))}
        <button className="btn btn-yellow" style={{ width: "100%", marginTop: 6 }} onClick={() => setView("recompensas")}>🎁 Ver más recompensas</button>
      </div>

      {/* Saldo */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: G, borderRadius: 16, padding: 20, color: "#fff" }}>
          <div style={{ fontSize: 13, fontWeight: 600, opacity: .85, marginBottom: 6 }}>Saldo de puntos</div>
          <div style={{ fontSize: 32, fontWeight: 800 }}>{state.pts.toLocaleString()} pts</div>
        </div>
        <div style={{ background: Y, borderRadius: 16, padding: "16px 20px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#7a5a00", marginBottom: 4 }}>Puntos disponibles</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#1a1a1a" }}>{state.pts.toLocaleString()} pts</div>
          <div style={{ fontSize: 11, color: "#7a5a00", marginTop: 4 }}>Canjear por recompensas y beneficios</div>
        </div>
        <button className="btn btn-outline" style={{ width: "100%", borderRadius: 12 }} onClick={() => setView("recompensas")}>🎁 Canjear ahora</button>
      </div>

      {/* Impacto */}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18 }}>🌿 Impacto ambiental</div>
        {[["🌳","CO₂ evitado","8.4 kg","≈ 1.2 árboles"],["💧","Agua ahorrada","120 L","Este mes"],["🌿","Residuos reciclados",`${totalKg.toFixed(1)} kg`,"Este mes"]].map(([ic,lb,v,s],i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
            <div style={{ width: 42, height: 42, background: GL, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{ic}</div>
            <div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>{lb}</div>
              <div style={{ fontWeight: 800, fontSize: 20, color: "#1f2937", lineHeight: 1.1 }}>{v}</div>
              <div style={{ fontSize: 11, color: GS }}>{s}</div>
            </div>
          </div>
        ))}
        <button className="btn btn-outline" style={{ width: "100%", borderRadius: 12 }} onClick={() => setView("eco")}>📊 Ver mi impacto</button>
      </div>

      {/* IA + Actividad */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>🤖 Clasificación IA</div>
          <span style={{ fontSize: 12, color: G, cursor: "pointer", fontWeight: 600 }} onClick={() => setView("ia")}>Ver historial</span>
        </div>
        {(state.iaResult || state.iaHist[0]) ? (
          <div style={{ background: "#f9fafb", borderRadius: 12, padding: 12, marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 60, height: 60, background: "#f0f0f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
              {(state.iaResult || state.iaHist[0]).icon}
            </div>
            <div>
              <span className="badge badge-success">{(state.iaResult || state.iaHist[0]).material}</span>
              <div style={{ fontSize: 12, color: "#4b5563", marginTop: 6 }}>Confianza: <strong>{(state.iaResult || state.iaHist[0]).confianza}%</strong></div>
              <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>🗑️ {(state.iaResult || state.iaHist[0]).caneca}</div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", color: "#9ca3af", padding: "20px 0", fontSize: 13 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📷</div>Sin clasificaciones
          </div>
        )}
        <button className="btn btn-primary" style={{ width: "100%", marginBottom: 16 }} onClick={() => setView("ia")}>📷 Clasificar residuo</button>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>🔔 Actividad reciente</div>
        {state.historial.slice(0, 3).map(h => (
          <div key={h.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 0", borderBottom: "1px solid #f3f4f6" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{h.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 12 }}>{h.desc}</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>{h.sub}</div>
            </div>
            <div style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0 }}>{h.tiempo}</div>
          </div>
        ))}
      </div>

      {/* Mapa cercanos */}
      <div style={{ gridColumn: "1/-1" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>📍 Puntos de reciclaje cercanos</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
            {[
              { id: 1, nombre: "Punto Verde Centro",   dist: "0.4 km", horario: "Lun-Dom 7:00AM – 7:00PM", abierto: true,  icon: "🏪" },
              { id: 2, nombre: "EcoPunto Norte",        dist: "1.2 km", horario: "Lun-Dom 8:00AM – 6:00PM", abierto: true,  icon: "♻️" },
              { id: 3, nombre: "EcoPunto Sur",          dist: "1.8 km", horario: "Lun-Sáb 8:00AM – 5:00PM", abierto: false, icon: "🏬" },
              { id: 4, nombre: "Supermercado Verde",    dist: "2.1 km", horario: "Lun-Dom 8:00AM – 9:00PM", abierto: true,  icon: "🛒" },
            ].map(p => (
              <div key={p.id} style={{ background: "#f9fafb", borderRadius: 12, padding: 12, border: "1px solid #f0f0f0" }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{p.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{p.nombre}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>A {p.dist}</div>
                <span className={`badge ${p.abierto ? "badge-success" : "badge-gray"}`}>{p.abierto ? "Abierto" : "Cerrado"}</span>
                <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 6 }}>{p.horario}</div>
              </div>
            ))}
          </div>
          <button className="btn btn-outline" style={{ width: "100%", marginTop: 14, borderRadius: 12 }} onClick={() => setView("mapa")}>📍 Ver todos los puntos</button>
        </div>
      </div>
    </div>
  );
}

// ─── Entregas ─────────────────────────────────────────────────────────────────
function Entregas({ state, dispatch, showToast }) {
  const [modal, setModal] = useState(false);
  const [mat, setMat] = useState(Object.keys(MAT_CFG)[0]);
  const [punto, setPunto] = useState(ALL_POINTS[0].name);
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [peso, setPeso] = useState("");

  const registrar = () => {
    const p = parseFloat(peso);
    if (!p || p <= 0) { showToast("❌ Ingresa un peso válido", "error"); return; }
    const cfg = MAT_CFG[mat] || { pts: 20, icon: "♻️" };
    const pts = Math.round(p * cfg.pts);
    dispatch({ type: "ADD_ENTREGA", payload: { id: Date.now(), material: mat, icon: cfg.icon, punto, fecha, peso: p, pts, estado: "Pendiente" } });
    dispatch({ type: "ADD_HISTORIAL", payload: { id: Date.now(), desc: `Ganaste ${pts} puntos`, sub: `Entrega de ${mat}`, tiempo: "Ahora", icon: "⭐" } });
    dispatch({ type: "ADD_PTS", payload: pts });
    showToast(`✅ Entrega registrada — +${pts} pts`);
    setModal(false); setPeso("");
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h4 className="page-title" style={{ margin: 0 }}>📦 Entregas</h4>
        <button className="btn btn-primary" onClick={() => setModal(true)}>+ Nueva entrega</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["Material","Punto de entrega","Fecha","Peso","Puntos","Estado"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, fontSize: 11, color: "#9ca3af", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.entregas.map(e => (
              <tr key={e.id} style={{ borderTop: "1px solid #f3f4f6" }}>
                <td style={{ padding: "12px 16px" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontSize: 18 }}>{e.icon}</span><span style={{ fontWeight: 600 }}>{e.material}</span></div></td>
                <td style={{ padding: "12px 16px", color: "#6b7280" }}>{e.punto}</td>
                <td style={{ padding: "12px 16px", color: "#6b7280" }}>{e.fecha}</td>
                <td style={{ padding: "12px 16px", fontWeight: 700 }}>{e.peso} kg</td>
                <td style={{ padding: "12px 16px", fontWeight: 800, color: G }}>+{e.pts}</td>
                <td style={{ padding: "12px 16px" }}><span className={`badge ${e.estado === "Validada" ? "badge-success" : "badge-gray"}`}>{e.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 28, width: "90%", maxWidth: 440, position: "relative" }}>
            <button onClick={() => setModal(false)} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9ca3af" }}>✕</button>
            <h5 style={{ margin: "0 0 20px", fontWeight: 700, color: G }}>📦 Nueva entrega</h5>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { label: "Material", el: <select value={mat} onChange={e => setMat(e.target.value)} style={selStyle}>{Object.keys(MAT_CFG).map(m => <option key={m}>{m}</option>)}</select> },
                { label: "Punto de entrega", el: <select value={punto} onChange={e => setPunto(e.target.value)} style={selStyle}>{ALL_POINTS.map(p => <option key={p.id}>{p.name}</option>)}</select> },
                { label: "Fecha", el: <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} style={selStyle} /> },
                { label: "Peso (kg)", el: <input type="number" value={peso} onChange={e => setPeso(e.target.value)} placeholder="Ej: 2.5" style={selStyle} /> },
              ].map(({ label, el }) => (
                <div key={label}><label style={{ fontSize: 12, fontWeight: 700, color: "#4b5563", display: "block", marginBottom: 5 }}>{label}</label>{el}</div>
              ))}
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setModal(false)}>Cancelar</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={registrar}>Registrar entrega</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const selStyle = { width: "100%", padding: "9px 12px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, fontFamily: "inherit", background: "#f9fafb" };

// ─── IA ───────────────────────────────────────────────────────────────────────
function ClasificadorIA({ state, dispatch, showToast }) {
  const [preview, setPreview] = useState(null);
  const [b64, setB64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();
  const dropRef = useRef();

  const handleFile = (file) => {
    if (!file?.type.startsWith("image/")) { showToast("❌ Solo imágenes", "error"); return; }
    const reader = new FileReader();
    reader.onload = e => {
      setB64(e.target.result.split(",")[1]);
      setPreview(e.target.result);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const clasificar = async () => {
    if (!b64) { showToast("❌ Sube una imagen primero", "error"); return; }
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres un experto clasificador de residuos. Analiza la imagen y responde SOLO con JSON válido sin markdown:
{"material":"Plástico (PET)|Cartón|Vidrio|Aluminio|Papel|Tetrapack|Electrónicos|Metal|Orgánico|Tela|Mixto","confianza":0-100,"caneca":"nombre caneca","descripcion":"máx 80 chars","reciclable":true,"consejo":"máx 80 chars"}`,
          messages: [{ role: "user", content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } },
            { type: "text", text: "Clasifica este residuo." }
          ]}]
        })
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      const icon = MAT_ICONS[parsed.material] || "♻️";
      const r = { id: Date.now(), material: parsed.material, confianza: parsed.confianza, caneca: parsed.caneca, fecha: new Date().toISOString().split("T")[0], icon };
      setResult({ ...parsed, icon });
      dispatch({ type: "ADD_IA_HIST", payload: r });
      dispatch({ type: "SET_IA_RESULT", payload: r });
      showToast(`🤖 ${parsed.material} (${parsed.confianza}%)`);
    } catch {
      showToast("❌ Error al clasificar", "error");
    } finally {
      setLoading(false);
    }
  };

  const confColor = result ? (result.confianza > 85 ? G : result.confianza > 60 ? Y : "#ef4444") : G;

  return (
    <div>
      <h4 className="page-title">🤖 Clasificador IA de residuos</h4>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 16 }}>
        <div className="card">
          <div
            ref={dropRef}
            style={{ border: "2px dashed #d1d5db", borderRadius: 12, padding: 28, textAlign: "center", cursor: "pointer", background: "#f9fafb" }}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); dropRef.current.style.borderColor = GS; dropRef.current.style.background = GL; }}
            onDragLeave={() => { dropRef.current.style.borderColor = "#d1d5db"; dropRef.current.style.background = "#f9fafb"; }}
            onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          >
            <div style={{ fontSize: 44, marginBottom: 10 }}>📷</div>
            <div style={{ fontWeight: 700, color: "#4b5563", fontSize: 14 }}>Arrastra o haz clic</div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>JPG, PNG, WEBP — máx. 5MB</div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
            <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}>Seleccionar imagen</button>
          </div>
          {preview && (
            <div style={{ marginTop: 14 }}>
              <img src={preview} alt="preview" style={{ width: "100%", maxHeight: 200, objectFit: "contain", borderRadius: 10, border: "1px solid #e5e7eb" }} />
              <button className="btn btn-primary" style={{ width: "100%", marginTop: 10 }} onClick={clasificar} disabled={loading}>
                {loading ? "⏳ Analizando..." : "🔍 Clasificar residuo"}
              </button>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="card" style={{ flex: 1, minHeight: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ width: 40, height: 40, border: `3px solid ${GL}`, borderTopColor: G, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 12px" }} />
                <p style={{ fontSize: 14, color: "#6b7280" }}>Analizando con IA...</p>
              </div>
            ) : result ? (
              <div style={{ width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                  <div style={{ fontSize: 52 }}>{result.icon}</div>
                  <div>
                    <span className="badge badge-success">{result.material}</span>
                    <div style={{ marginTop: 8 }}>
                      <span className="badge" style={{ background: result.reciclable ? "#dcfce7" : "#fee2e2", color: result.reciclable ? "#166534" : "#991b1b" }}>
                        {result.reciclable ? "✅ Reciclable" : "❌ No reciclable"}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4b5563", marginBottom: 4 }}><span>Confianza</span><strong>{result.confianza}%</strong></div>
                  <div style={{ height: 8, background: "#e5e7eb", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${result.confianza}%`, background: confColor, borderRadius: 4, transition: "width .6s" }} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                  <div style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>Caneca recomendada</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: G }}>🗑️ {result.caneca}</div>
                  </div>
                  <div style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>Material</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{result.material}</div>
                  </div>
                </div>
                {result.descripcion && <div style={{ background: GL, borderRadius: 8, padding: "10px 12px", fontSize: 12, color: G, marginBottom: 8 }}>🌿 {result.descripcion}</div>}
                {result.consejo && <div style={{ background: "#fef9c3", borderRadius: 8, padding: "10px 12px", fontSize: 12, color: "#854d0e" }}>💡 {result.consejo}</div>}
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#9ca3af", padding: "40px 0" }}>
                <div style={{ fontSize: 52, marginBottom: 12 }}>🔍</div>
                <p style={{ fontSize: 14 }}>Sube una imagen para analizar el residuo</p>
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>🕐 Historial de clasificaciones</div>
            {state.iaHist.length === 0 ? (
              <div style={{ textAlign: "center", color: "#9ca3af", fontSize: 13, padding: "12px 0" }}>Sin clasificaciones</div>
            ) : state.iaHist.slice(0, 5).map(h => (
              <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f3f4f6" }}>
                <span style={{ fontSize: 22 }}>{h.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{h.material}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>{h.caneca} · {h.fecha}</div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: h.confianza > 85 ? G : YD }}>{h.confianza}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Recompensas ─────────────────────────────────────────────────────────────
function Recompensas({ state, dispatch, showToast }) {
  const canjear = (r) => {
    if (state.pts < r.pts) { showToast("❌ Puntos insuficientes", "error"); return; }
    dispatch({ type: "ADD_PTS", payload: -r.pts });
    dispatch({ type: "ADD_HISTORIAL", payload: { id: Date.now(), desc: "Canje realizado", sub: r.titulo, tiempo: "Ahora", icon: "🎁" } });
    showToast(`🎁 ¡Canjeado! ${r.titulo}`);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h4 className="page-title" style={{ margin: 0 }}>🎁 Recompensas disponibles</h4>
        <div style={{ fontSize: 14, color: "#4b5563" }}>Disponibles: <strong style={{ color: G, fontSize: 16 }}>{state.pts.toLocaleString()} pts</strong></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {REWARDS.map(r => {
          const can = state.pts >= r.pts;
          const pct = Math.min(100, Math.round((state.pts / r.pts) * 100));
          return (
            <div key={r.id} className="card" style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ width: 52, height: 52, background: r.color, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10, color: "#fff", fontWeight: 800 }}>{r.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{r.titulo}</div>
              <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 10 }}>{r.empresa}</div>
              <div style={{ flex: 1 }} />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: G }}>{r.pts.toLocaleString()} pts</span>
                {!can && <span style={{ fontSize: 11, color: "#9ca3af" }}>Faltan {(r.pts - state.pts).toLocaleString()}</span>}
              </div>
              <div style={{ height: 6, background: "#e5e7eb", borderRadius: 3, marginBottom: 12, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: can ? G : Y, borderRadius: 3, transition: ".4s" }} />
              </div>
              <button className={`btn ${can ? "btn-primary" : "btn-secondary"}`} style={{ width: "100%" }} onClick={() => can && canjear(r)} disabled={!can}>
                {can ? "🎁 Canjear ahora" : "🔒 Puntos insuficientes"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Puntos ───────────────────────────────────────────────────────────────────
function MisPuntos({ state }) {
  const ganados = state.historial.filter(h => h.icon === "⭐").reduce((a, h) => a + (parseInt(h.desc.match(/\d+/)?.[0]) || 0), 0);
  const canjeados = state.historial.filter(h => h.icon === "🎁").length;
  return (
    <div>
      <h4 className="page-title">🏆 Mis Puntos</h4>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: G, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .8, marginBottom: 8 }}>Saldo actual</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{state.pts.toLocaleString()}</div>
          <div style={{ fontSize: 12, opacity: .7, marginTop: 6 }}>puntos disponibles</div>
        </div>
        <div style={{ background: GL, borderRadius: 16, padding: "20px 22px", color: G }}>
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .8, marginBottom: 8 }}>Total ganado</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{ganados.toLocaleString()}</div>
          <div style={{ fontSize: 12, opacity: .7, marginTop: 6 }}>este mes</div>
        </div>
        <div style={{ background: "#fef9c3", borderRadius: 16, padding: "20px 22px", color: YD }}>
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .8, marginBottom: 8 }}>Canjes realizados</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{canjeados}</div>
          <div style={{ fontSize: 12, opacity: .7, marginTop: 6 }}>recompensas</div>
        </div>
      </div>
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>📋 Historial de movimientos</div>
        {state.historial.map(h => (
          <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: GL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{h.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{h.desc}</div>
              <div style={{ fontSize: 12, color: "#9ca3af" }}>{h.sub}</div>
            </div>
            <div style={{ fontSize: 12, color: "#9ca3af" }}>{h.tiempo}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Mapa ─────────────────────────────────────────────────────────────────────
function Mapa({ showToast }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [selected, setSelected] = useState(null);
  const [favs, setFavs] = useState([1, 3]);

  const openCount = ALL_POINTS.filter(p => p.open).length;
  const filtered = ALL_POINTS.filter(p => {
    const ms = p.name.toLowerCase().includes(search.toLowerCase()) || p.address.toLowerCase().includes(search.toLowerCase());
    const mo = filter === "Todos" || (filter === "Abiertos" ? p.open : !p.open);
    return ms && mo;
  });
  const selPoint = selected ? ALL_POINTS.find(p => p.id === selected) : null;
  const toggleFav = (id, e) => { e?.stopPropagation(); setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]); };

  return (
    <div>
      <h4 className="page-title">📍 Puntos de Reciclaje</h4>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
        <div className="stat-card green"><div className="stat-label">Puntos abiertos</div><div className="stat-value">{openCount}</div><div className="stat-change">disponibles ahora</div></div>
        <div className="stat-card"><div className="stat-label" style={{ color: "#9ca3af" }}>Más cercano</div><div className="stat-value" style={{ color: G }}>0.4 km</div><div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>Punto Verde Centro</div></div>
        <div className="stat-card yellow"><div className="stat-label">Favoritos</div><div className="stat-value">{favs.length}</div><div className="stat-change">guardados</div></div>
      </div>
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        <div style={{ flex: "0 0 360px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input className="search-input" placeholder="Buscar punto..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="tab-row">
            {["Todos","Abiertos","Cerrados"].map(f => (
              <button key={f} className={`tab-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 520, overflowY: "auto", paddingRight: 4 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#9ca3af" }}><div style={{ fontSize: 36, marginBottom: 8 }}>📍</div>Sin resultados</div>
            ) : filtered.map(p => (
              <div key={p.id} className={`point-card ${selected === p.id ? "selected" : ""}`} onClick={() => setSelected(p.id)}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: p.open ? GL : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>📍</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: "#1f2937" }}>{p.name}</span>
                    <span className={`badge ${p.open ? "badge-success" : "badge-gray"}`}>{p.open ? "Abierto" : "Cerrado"}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>{p.address}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                    {p.materials.slice(0, 3).map(m => (
                      <span key={m} className="mat-tag" style={{ background: `${MAT_COLORS[m] || "#6b7280"}20`, color: MAT_COLORS[m] || "#6b7280" }}>{m}</span>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#9ca3af" }}>
                    <span>⭐ {p.rating}</span><span>📍 {p.distance}</span>
                  </div>
                </div>
                <button onClick={e => toggleFav(p.id, e)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, flexShrink: 0 }}>
                  {favs.includes(p.id) ? "❤️" : "🤍"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          {selPoint ? (
            <div className="card" style={{ position: "sticky", top: 80 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18, color: "#1f2937", marginBottom: 2 }}>{selPoint.name}</div>
                  <div style={{ fontSize: 13, color: "#9ca3af" }}>{selPoint.address}</div>
                </div>
                <span className={`badge ${selPoint.open ? "badge-success" : "badge-gray"}`} style={{ fontSize: 13, padding: "5px 12px" }}>
                  {selPoint.open ? "🟢 Abierto" : "⚪ Cerrado"}
                </span>
              </div>
              <div style={{ background: "#f3f4f6", borderRadius: 12, height: 180, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: 14 }}>🗺️</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[["HORARIO", selPoint.hours],["TELÉFONO", selPoint.phone],["DISTANCIA", `📍 ${selPoint.distance}`],["CALIFICACIÓN", `⭐ ${selPoint.rating} / 5.0`]].map(([l,v]) => (
                  <div key={l} style={{ background: "#f9fafb", borderRadius: 10, padding: "12px" }}>
                    <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600, marginBottom: 4 }}>{l}</div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", marginBottom: 8 }}>Materiales aceptados</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {selPoint.materials.map(m => (
                    <span key={m} className="mat-tag" style={{ fontSize: 13, fontWeight: 600, padding: "5px 14px", background: `${MAT_COLORS[m] || "#6b7280"}20`, color: MAT_COLORS[m] || "#6b7280" }}>{m}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => showToast("🧭 Abriendo navegación...")}>🧭 Cómo llegar</button>
                <button className="btn btn-outline" onClick={e => toggleFav(selPoint.id, e)}>{favs.includes(selPoint.id) ? "❤️" : "🤍"}</button>
                <button className="btn btn-secondary" onClick={() => setSelected(null)}>✕ Cerrar</button>
              </div>
            </div>
          ) : (
            <div className="card" style={{ height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🗺️</div>
              <h3 style={{ color: "#6b7280", marginBottom: 8 }}>Selecciona un punto</h3>
              <p style={{ fontSize: 14, color: "#9ca3af" }}>Haz clic en cualquier punto de reciclaje para ver su detalle, horario, materiales y más.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Eco ──────────────────────────────────────────────────────────────────────
function ImpactoEco({ state }) {
  const totalKg = state.entregas.reduce((a, e) => a + e.peso, 0);
  const co2 = (totalKg * 0.13).toFixed(1);
  const agua = Math.round(totalKg * 1.86);
  const arboles = (co2 / 7).toFixed(1);
  const logros = [
    { icon: "🌱", title: "Primer reciclaje",   desc: "Registraste tu primera entrega", done: true },
    { icon: "🔟", title: "10 entregas",         desc: `${state.entregas.length}/10 entregas`, done: state.entregas.length >= 10 },
    { icon: "💯", title: "100 kg reciclados",   desc: `${totalKg.toFixed(1)}/100 kg`,          done: totalKg >= 100 },
    { icon: "⭐", title: "Acumulador",           desc: "Llega a 5,000 puntos",                   done: state.pts >= 5000 },
  ];
  return (
    <div>
      <h4 className="page-title">🌿 Impacto Ecológico</h4>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 20 }}>
        <div className="card" style={{ background: G, border: "none" }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🌳</div>
          <div style={{ fontSize: 11, color: "#fff", opacity: .8, marginBottom: 4 }}>CO₂ evitado</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#fff", lineHeight: 1 }}>{co2} kg</div>
          <div style={{ fontSize: 12, color: "#fff", opacity: .7, marginTop: 6 }}>≈ {arboles} árboles</div>
        </div>
        <div className="card" style={{ background: "#dbeafe", border: "none" }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>💧</div>
          <div style={{ fontSize: 11, color: "#1e40af", opacity: .8, marginBottom: 4 }}>Agua ahorrada</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#1e40af", lineHeight: 1 }}>{agua} L</div>
          <div style={{ fontSize: 12, color: "#1e40af", opacity: .7, marginTop: 6 }}>Este mes</div>
        </div>
        <div className="card" style={{ background: GL, border: "none" }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🌿</div>
          <div style={{ fontSize: 11, color: G, opacity: .8, marginBottom: 4 }}>Residuos reciclados</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: G, lineHeight: 1 }}>{totalKg.toFixed(1)} kg</div>
          <div style={{ fontSize: 12, color: G, opacity: .7, marginTop: 6 }}>Total acumulado</div>
        </div>
      </div>
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>🏅 Logros ambientales</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {logros.map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: l.done ? GL : "#f9fafb", borderRadius: 12, border: `1px solid ${l.done ? "#c6e6d5" : "#e5e7eb"}` }}>
              <div style={{ fontSize: 28, opacity: l.done ? 1 : .4 }}>{l.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: l.done ? G : "#6b7280" }}>{l.title}</div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>{l.desc}</div>
              </div>
              {l.done && <div style={{ marginLeft: "auto", fontSize: 16 }}>✅</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Config roles ─────────────────────────────────────────────────────────────
const ROLES_CFG = {
  "Admin":      { color: "#1e40af", bg: "#dbeafe", icon: "🛡️" },
  "Encargado":  { color: "#854f0b", bg: "#fef9c3", icon: "🔧" },
  "Reciclador": { color: "#1a6b3c", bg: "#e8f5ee", icon: "♻️" },
  "Validador":  { color: "#6b21a8", bg: "#f3e8ff", icon: "✅" },
  "Empresa":    { color: "#0f6e56", bg: "#d1fae5", icon: "🏢" },
};

function RolBadge({ rol }) {
  const cfg = ROLES_CFG[rol] || { color: "#6b7280", bg: "#f3f4f6", icon: "👤" };
  return (
    <span style={{ background: cfg.bg, color: cfg.color, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
      {cfg.icon} {rol}
    </span>
  );
}

const EMPTY_FORM = { nombre: "", email: "", telefono: "", rol: "Reciclador", zona: "", puntoAsignado: "", activo: true };
const ZONAS = ["Norte", "Sur", "Centro", "Oriente", "Occidente"];

function Usuarios({ state, dispatch, showToast }) {
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [errors, setErrors]     = useState({});
  const [search, setSearch]     = useState("");
  const [filterRol, setFilterRol] = useState("Todos");
  const [viewUser, setViewUser] = useState(null); // usuario seleccionado para ver detalle

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.nombre.trim())                                  e.nombre  = "El nombre es obligatorio";
    if (!form.email.trim())                                   e.email   = "El correo es obligatorio";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email   = "Correo inválido";
    else if (state.usuarios.some(u => u.email === form.email.trim())) e.email = "Este correo ya existe";
    return e;
  };

  const guardar = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const initials = form.nombre.trim().split(" ").slice(0,2).map(w => w[0].toUpperCase()).join("");
    dispatch({
      type: "ADD_USER",
      payload: {
        id: Date.now(), nombre: form.nombre.trim(), email: form.email.trim(),
        telefono: form.telefono.trim(), rol: form.rol, zona: form.zona,
        puntoAsignado: form.puntoAsignado, pts: 0, activo: form.activo, av: initials,
        fechaAlta: new Date().toLocaleDateString("es-CO"),
      }
    });
    showToast(`✅ Usuario "${form.nombre.trim()}" creado`);
    setModal(false); setForm(EMPTY_FORM); setErrors({});
  };

  const cerrarModal = () => { setModal(false); setForm(EMPTY_FORM); setErrors({}); };

  const filtered = state.usuarios.filter(u => {
    const q = search.toLowerCase();
    const matchQ = u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.zona||"").toLowerCase().includes(q);
    const matchR = filterRol === "Todos" || u.rol === filterRol;
    return matchQ && matchR;
  });

  const totalActivos = state.usuarios.filter(u => u.activo).length;

  const Field = ({ label, error, children }) => (
    <div>
      <label style={{ fontSize: 12, fontWeight: 700, color: "#4b5563", display: "block", marginBottom: 5 }}>{label}</label>
      {children}
      {error && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>⚠ {error}</div>}
    </div>
  );

  const inputSt = (err) => ({ ...selStyle, borderColor: err ? "#fca5a5" : "#e5e7eb", outline: "none" });

  return (
    <div>
      {/* Header + stats */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h4 className="page-title" style={{ margin: 0 }}>👥 Gestión de usuarios</h4>
        <button className="btn btn-primary" onClick={() => setModal(true)}>+ Nuevo usuario</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          ["👥", "Total usuarios",  state.usuarios.length, "#1f2937"],
          ["✅", "Activos",         totalActivos,           G],
          ["⏸️", "Inactivos",       state.usuarios.length - totalActivos, "#9ca3af"],
          ["🛡️", "Admins",          state.usuarios.filter(u => u.rol === "Admin").length, "#1e40af"],
        ].map(([ic, lb, val, col]) => (
          <div key={lb} className="card" style={{ padding: "14px 16px" }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{ic}</div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 2 }}>{lb}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: col }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Buscador + filtro rol */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <div className="search-wrapper" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Buscar por nombre, correo o zona..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {["Todos", ...Object.keys(ROLES_CFG)].map(r => (
            <button key={r} className={`tab-btn ${filterRol === r ? "active" : ""}`} onClick={() => setFilterRol(r)} style={{ fontSize: 11 }}>{r}</button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["Usuario","Email","Rol","Zona","Puntos","Estado","Acciones"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, fontSize: 11, color: "#9ca3af", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>👤</div>Sin usuarios que coincidan
              </td></tr>
            ) : filtered.map(u => (
              <tr key={u.id} style={{ borderTop: "1px solid #f3f4f6", opacity: u.activo ? 1 : .55, transition: ".15s" }}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: u.activo ? GL : "#f3f4f6", border: `2px solid ${u.activo ? G : "#9ca3af"}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: u.activo ? G : "#9ca3af", flexShrink: 0 }}>{u.av}</div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{u.nombre}</div>
                      {u.fechaAlta && <div style={{ fontSize: 10, color: "#9ca3af" }}>Alta: {u.fechaAlta}</div>}
                    </div>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", color: "#6b7280" }}>{u.email}</td>
                <td style={{ padding: "12px 16px" }}><RolBadge rol={u.rol} /></td>
                <td style={{ padding: "12px 16px", color: "#6b7280", fontSize: 12 }}>{u.zona || "—"}</td>
                <td style={{ padding: "12px 16px", fontWeight: 800, color: G }}>{u.pts.toLocaleString()}</td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ width: 40, height: 22, borderRadius: 11, background: u.activo ? GS : "#d1d5db", position: "relative", cursor: "pointer" }}
                    onClick={() => dispatch({ type: "TOGGLE_USER", payload: u.id })}>
                    <div style={{ width: 16, height: 16, background: "#fff", borderRadius: "50%", position: "absolute", top: 3, left: u.activo ? 20 : 4, transition: ".2s" }} />
                  </div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button title="Ver detalle" style={{ width: 30, height: 30, borderRadius: 6, border: `1px solid ${GL}`, background: GL, cursor: "pointer", fontSize: 13 }}
                      onClick={() => setViewUser(u)}>👁</button>
                    <button title="Eliminar" style={{ width: 30, height: 30, borderRadius: 6, border: "1px solid #fca5a5", background: "#fff", cursor: "pointer", fontSize: 13 }}
                      onClick={() => { dispatch({ type: "DEL_USER", payload: u.id }); showToast("🗑️ Usuario eliminado", "error"); if (viewUser?.id === u.id) setViewUser(null); }}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal detalle usuario */}
      {viewUser && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 28, width: "90%", maxWidth: 400, position: "relative" }}>
            <button onClick={() => setViewUser(null)} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9ca3af" }}>✕</button>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: GL, border: `3px solid ${G}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, color: G, margin: "0 auto 10px" }}>{viewUser.av}</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{viewUser.nombre}</div>
              <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>{viewUser.email}</div>
              <div style={{ marginTop: 8 }}><RolBadge rol={viewUser.rol} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                ["📍 Zona",         viewUser.zona || "Sin asignar"],
                ["📞 Teléfono",     viewUser.telefono || "Sin registrar"],
                ["⭐ Puntos",       `${viewUser.pts.toLocaleString()} pts`],
                ["📅 Alta",         viewUser.fechaAlta || "—"],
                ["🏪 Punto",        viewUser.puntoAsignado || "Sin asignar"],
                ["Estado",          viewUser.activo ? "🟢 Activo" : "⚪ Inactivo"],
              ].map(([l, v]) => (
                <div key={l} style={{ background: "#f9fafb", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 3 }}>{l}</div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{v}</div>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" style={{ width: "100%", marginTop: 16 }} onClick={() => setViewUser(null)}>Cerrar</button>
          </div>
        </div>
      )}

      {/* Modal nuevo usuario */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 28, width: "90%", maxWidth: 500, position: "relative", maxHeight: "90vh", overflowY: "auto" }}>
            <button onClick={cerrarModal} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9ca3af" }}>✕</button>

            <div style={{ marginBottom: 20 }}>
              <h5 style={{ margin: "0 0 4px", fontWeight: 800, fontSize: 18, color: G }}>👤 Nuevo usuario</h5>
              <div style={{ fontSize: 12, color: "#9ca3af" }}>Completa la información para registrar un nuevo usuario en el sistema.</div>
            </div>

            {/* Preview avatar */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: GL, border: `2px solid ${G}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18, color: G }}>
                {form.nombre.trim().split(" ").slice(0,2).map(w => w[0]?.toUpperCase() || "").join("") || "?"}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Nombre + Email */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Nombre completo *" error={errors.nombre}>
                  <input value={form.nombre} onChange={e => set("nombre", e.target.value)} placeholder="Ej: Carlos Ruiz" style={inputSt(errors.nombre)} />
                </Field>
                <Field label="Correo electrónico *" error={errors.email}>
                  <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="correo@ejemplo.com" style={inputSt(errors.email)} />
                </Field>
              </div>

              {/* Teléfono + Rol */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Teléfono">
                  <input value={form.telefono} onChange={e => set("telefono", e.target.value)} placeholder="Ej: 300 123 4567" style={inputSt()} />
                </Field>
                <Field label="Tipo / Rol *">
                  <select value={form.rol} onChange={e => set("rol", e.target.value)} style={selStyle}>
                    {Object.keys(ROLES_CFG).map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
              </div>

              {/* Descripción del rol seleccionado */}
              {form.rol && (
                <div style={{ background: ROLES_CFG[form.rol]?.bg || GL, borderRadius: 10, padding: "10px 14px", fontSize: 12, color: ROLES_CFG[form.rol]?.color || G, fontWeight: 600 }}>
                  {ROLES_CFG[form.rol]?.icon} {form.rol === "Admin" ? "Acceso total al sistema, puede gestionar usuarios y configuración." : form.rol === "Encargado" ? "Gestiona un punto de recolección, valida entregas y reportes." : form.rol === "Reciclador" ? "Usuario que registra entregas y acumula puntos." : form.rol === "Validador" ? "Revisa y aprueba las entregas registradas por los recicladores." : "Empresa o comercio que ofrece recompensas y beneficios."}
                </div>
              )}

              {/* Zona + Punto asignado */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Zona">
                  <select value={form.zona} onChange={e => set("zona", e.target.value)} style={selStyle}>
                    <option value="">Sin zona</option>
                    {ZONAS.map(z => <option key={z}>{z}</option>)}
                  </select>
                </Field>
                <Field label="Punto asignado">
                  <select value={form.puntoAsignado} onChange={e => set("puntoAsignado", e.target.value)} style={selStyle}>
                    <option value="">Sin asignar</option>
                    {ALL_POINTS.map(p => <option key={p.id}>{p.name}</option>)}
                  </select>
                </Field>
              </div>

              {/* Estado inicial */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f9fafb", borderRadius: 10, padding: "12px 14px" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>Estado inicial</div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>El usuario podrá acceder de inmediato si está activo</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, color: form.activo ? G : "#9ca3af", fontWeight: 600 }}>{form.activo ? "Activo" : "Inactivo"}</span>
                  <div style={{ width: 40, height: 22, borderRadius: 11, background: form.activo ? GS : "#d1d5db", position: "relative", cursor: "pointer" }}
                    onClick={() => set("activo", !form.activo)}>
                    <div style={{ width: 16, height: 16, background: "#fff", borderRadius: "50%", position: "absolute", top: 3, left: form.activo ? 20 : 4, transition: ".2s" }} />
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={cerrarModal}>Cancelar</button>
                <button className="btn btn-primary" style={{ flex: 2 }} onClick={guardar}>✅ Crear usuario</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case "ADD_ENTREGA":     return { ...state, entregas: [action.payload, ...state.entregas] };
    case "ADD_HISTORIAL":   return { ...state, historial: [action.payload, ...state.historial] };
    case "ADD_PTS":         return { ...state, pts: state.pts + action.payload };
    case "ADD_IA_HIST":     return { ...state, iaHist: [action.payload, ...state.iaHist] };
    case "SET_IA_RESULT":   return { ...state, iaResult: action.payload };
    case "ADD_USER":        return { ...state, usuarios: [...state.usuarios, action.payload] };
    case "TOGGLE_USER":     return { ...state, usuarios: state.usuarios.map(u => u.id === action.payload ? { ...u, activo: !u.activo } : u) };
    case "DEL_USER":        return { ...state, usuarios: state.usuarios.filter(u => u.id !== action.payload) };
    default:                return state;
  }
}

// ─── App principal ────────────────────────────────────────────────────────────
export default function EcoRecicla() {
  const [view, setView] = useState("dashboard");
  const [toasts, setToasts] = useState([]);
  const [state, dispatch] = useState(() => ({
    pts: 2560,
    entregas: INITIAL_ENTREGAS,
    historial: INITIAL_HISTORIAL,
    iaHist: INITIAL_IA_HIST,
    iaResult: null,
    usuarios: INITIAL_USUARIOS,
  }));

  // Mini reducer manual (useState no tiene dispatch nativo)
  const dispatchAction = useCallback((action) => {
    setAppState(prev => reducer(prev, action));
  }, []);

  const [appState, setAppState] = useState({
    pts: 2560,
    entregas: INITIAL_ENTREGAS,
    historial: INITIAL_HISTORIAL,
    iaHist: INITIAL_IA_HIST,
    iaResult: null,
    usuarios: INITIAL_USUARIOS,
  });

  const showToast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const NAV = [
    { view: "dashboard",   icon: "🏠", title: "Dashboard" },
    { view: "entregas",    icon: "📦", title: "Entregas" },
    { view: "ia",          icon: "📷", title: "Clasificar IA" },
    { view: "recompensas", icon: "🎁", title: "Recompensas" },
    { view: "puntos",      icon: "🏆", title: "Mis Puntos" },
    { view: "mapa",        icon: "📍", title: "Puntos Cercanos" },
    { view: "eco",         icon: "🌿", title: "Impacto Ecológico" },
    { view: "usuarios",    icon: "👥", title: "Usuarios" },
  ];

  const renderView = () => {
    const props = { state: appState, dispatch: dispatchAction, showToast, setView };
    switch (view) {
      case "dashboard":   return <Dashboard {...props} />;
      case "entregas":    return <Entregas {...props} />;
      case "ia":          return <ClasificadorIA {...props} />;
      case "recompensas": return <Recompensas {...props} />;
      case "puntos":      return <MisPuntos {...props} />;
      case "mapa":        return <Mapa {...props} />;
      case "eco":         return <ImpactoEco {...props} />;
      case "usuarios":    return <Usuarios {...props} />;
      default:            return <Dashboard {...props} />;
    }
  };

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f0f4f1}
        button{font-family:inherit;cursor:pointer}
        input,select{font-family:inherit}
        .card{background:#fff;border-radius:16px;border:1px solid #e5e7eb;padding:18px;box-shadow:0 1px 6px rgba(0,0,0,.06)}
        .badge{border-radius:20px;padding:3px 10px;font-size:11px;font-weight:700;display:inline-block}
        .badge-success{background:#e8f5ee;color:#1a6b3c}
        .badge-gray{background:#f3f4f6;color:#9ca3af}
        .btn{border:none;font-family:inherit;font-weight:700;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:opacity .15s;padding:9px 18px;font-size:13px;cursor:pointer}
        .btn-primary{background:#1a6b3c;color:#fff}
        .btn-primary:hover{opacity:.88}
        .btn-outline{background:transparent;color:#1a6b3c;border:1.5px solid #1a6b3c}
        .btn-outline:hover{opacity:.8}
        .btn-secondary{background:#f3f4f6;color:#4b5563}
        .btn-yellow{background:#f5c518;color:#1a1a1a}
        .btn-sm{padding:6px 14px;font-size:12px}
        .stat-card{background:#fff;border-radius:12px;border:1px solid #e5e7eb;padding:14px 16px}
        .stat-card.green{background:#1a6b3c;color:#fff}
        .stat-card.yellow{background:#f5c518;color:#1a1a1a}
        .stat-label{font-size:11px;opacity:.8;margin-bottom:4px}
        .stat-value{font-size:22px;font-weight:800;line-height:1}
        .stat-change{font-size:11px;opacity:.7;margin-top:4px}
        .search-wrapper{position:relative}
        .search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:14px;color:#9ca3af}
        .search-input{width:100%;padding:8px 12px 8px 32px;border:1px solid #e5e7eb;border-radius:8px;font-size:13px;background:#f9fafb;outline:none}
        .tab-row{display:flex;gap:4px;margin:8px 0}
        .tab-btn{padding:6px 14px;border:none;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;background:#f3f4f6;color:#6b7280;transition:.15s}
        .tab-btn.active{background:#1a6b3c;color:#fff}
        .point-card{background:#fff;border-radius:12px;border:1.5px solid #e5e7eb;padding:12px;display:flex;align-items:flex-start;gap:10px;transition:.2s;cursor:pointer}
        .point-card:hover{box-shadow:0 4px 12px rgba(0,0,0,.1)}
        .point-card.selected{border-color:#1a6b3c;box-shadow:0 0 0 3px rgba(26,107,60,.12)}
        .mat-tag{font-size:10px;font-weight:600;padding:2px 7px;border-radius:999px}
        .page-title{margin:0 0 20px;font-weight:800;font-size:20px}
        @keyframes tin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", background: "#f0f4f1" }}>
        {/* Sidebar */}
        <nav style={{ width: 64, minHeight: "100vh", background: "#fff", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", alignItems: "center", padding: "14px 0", gap: 4, position: "fixed", top: 0, left: 0, zIndex: 100, boxShadow: "2px 0 8px rgba(0,0,0,.04)" }}>
          <div style={{ width: 38, height: 38, background: G, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#fff", marginBottom: 12 }}>♻</div>
          {NAV.map(n => (
            <button key={n.view} title={n.title} onClick={() => setView(n.view)}
              style={{ width: 44, height: 44, borderRadius: 10, border: "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, transition: ".15s", background: view === n.view ? G : "transparent", color: view === n.view ? "#fff" : "#9ca3af", cursor: "pointer" }}>
              {n.icon}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button title="Salir" style={{ width: 44, height: 44, borderRadius: 10, border: "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, background: "transparent", color: "#9ca3af", cursor: "pointer" }}>🚪</button>
        </nav>

        {/* Main */}
        <div style={{ flex: 1, marginLeft: 64, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          {/* Topbar */}
          <header style={{ height: 64, background: "#fff", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", padding: "0 24px", gap: 16, position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,.05)" }}>
            <div style={{ minWidth: 140 }}>
              <div style={{ fontWeight: 800, fontSize: 17, color: G, letterSpacing: "-.3px" }}>EcoRecicla</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>Recicla y gana</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: GL, border: `2px solid ${G}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: G, flexShrink: 0 }}>AG</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#1f2937" }}>¡Hola, Ana! 🌿</div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>Reciclador comprometido</div>
              </div>
            </div>
            <div style={{ flex: 1, maxWidth: 400, position: "relative" }}>
              <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#9ca3af" }}>🔍</span>
              <input type="text" placeholder="Buscar..." style={{ width: "100%", padding: "8px 12px 8px 34px", border: "1px solid #e5e7eb", borderRadius: 24, fontSize: 13, background: "#f9fafb", outline: "none" }} />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ background: GL, borderRadius: 20, padding: "5px 14px", fontSize: 13, fontWeight: 700, color: G, display: "flex", alignItems: "center", gap: 5 }}>
                ⭐ <span>{appState.pts.toLocaleString()}</span> pts
              </div>
              <button style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid #e5e7eb", background: "#fff", fontSize: 17, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                🔔
                <span style={{ position: "absolute", top: -4, right: -4, background: Y, color: "#1f2937", fontSize: 9, fontWeight: 800, width: 17, height: 17, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff" }}>3</span>
              </button>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: GL, border: `2px solid ${G}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: G }}>AG</div>
            </div>
          </header>

          <main style={{ flex: 1, padding: 24 }}>
            {renderView()}
          </main>
        </div>
      </div>

      <ToastContainer toasts={toasts} remove={removeToast} />
    </>
  );
}