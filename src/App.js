import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0e1a",
  panel: "#111827",
  card: "#161f30",
  border: "#1e2d45",
  accent: "#0ea5e9",
  accentGlow: "#0ea5e933",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  text: "#e2e8f0",
  muted: "#64748b",
  sapBlue: "#0070f3",
  sapTeal: "#00627a",
  fiori: "#1473e6",
};

const initialSystems = [
  { id: "DEV", name: "Development", status: "Running", cpu: 35, memory: 4, memMax: 16, uptime: "14d 6h", version: "S/4HANA 2023", host: "sapdev01", color: COLORS.success },
  { id: "QA", name: "Quality Assurance", status: "Running", cpu: 52, memory: 6, memMax: 16, uptime: "14d 6h", version: "S/4HANA 2023", host: "sapqa01", color: COLORS.accent },
  { id: "PRD", name: "Production", status: "Warning", cpu: 83, memory: 10, memMax: 16, uptime: "30d 2h", version: "S/4HANA 2023", host: "sapprd01", color: COLORS.warning },
];

const initialTransports = [
  { id: "TR001", desc: "FI Config - Chart of Accounts", source: "DEV", target: "QA", status: "Approved", owner: "basis_admin", date: "2025-03-01", size: "1.2 MB" },
  { id: "TR002", desc: "MM Module Customizing", source: "QA", target: "PRD", status: "Pending", owner: "mm_consultant", date: "2025-03-03", size: "3.4 MB" },
  { id: "TR003", desc: "SD Pricing Procedure Fix", source: "DEV", target: "QA", status: "Released", owner: "sd_team", date: "2025-03-04", size: "0.8 MB" },
  { id: "TR004", desc: "Basis Security Roles", source: "DEV", target: "QA", status: "Imported", owner: "basis_admin", date: "2025-02-28", size: "2.1 MB" },
];

const initialClients = [
  { id: "000", name: "Reference Client", type: "SAP Reference", system: "ALL", status: "Active", users: 0 },
  { id: "100", name: "Development", type: "Customizing", system: "DEV", status: "Active", users: 12 },
  { id: "200", name: "Testing", type: "Test", system: "QA", status: "Active", users: 25 },
  { id: "300", name: "Production", type: "Production", system: "PRD", status: "Active", users: 2480 },
];

const hanaMetrics = {
  dbSize: 120, activeConnections: 56, queryTime: 120,
  indexServer: "Running", nameServer: "Running", xsEngine: "Running",
  backupStatus: "Success", lastBackup: "2025-03-04 23:00", logMode: "Normal",
  diskUsed: 68, ramUsed: 74,
};

const btpServices = [
  { name: "Cloud Connector", status: "Connected", region: "AP21 - Singapore", latency: "12ms" },
  { name: "HANA Cloud", status: "Running", region: "AP21 - Singapore", latency: "8ms" },
  { name: "Integration Suite", status: "Running", region: "AP21 - Singapore", latency: "23ms" },
  { name: "SAP Build Apps", status: "Idle", region: "EU10 - Frankfurt", latency: "--" },
  { name: "Alert Notification", status: "Active", region: "AP21 - Singapore", latency: "5ms" },
];

const tabs = [
  { id: "dashboard", label: "Fiori Dashboard", icon: "⬡" },
  { id: "landscape", label: "Landscape Monitor", icon: "◈" },
  { id: "transport", label: "Transport (TMS)", icon: "⇄" },
  { id: "client", label: "Client Admin", icon: "◻" },
  { id: "hana", label: "HANA Monitor", icon: "◆" },
  { id: "btp", label: "BTP Cloud", icon: "☁" },
  { id: "ai", label: "AI Alert Engine", icon: "⚡" },
];

function StatusBadge({ status }) {
  const map = {
    Running: { bg: "#10b98122", color: "#10b981", label: "● Running" },
    Warning: { bg: "#f59e0b22", color: "#f59e0b", label: "▲ Warning" },
    Error: { bg: "#ef444422", color: "#ef4444", label: "✕ Error" },
    Approved: { bg: "#0ea5e922", color: "#0ea5e9", label: "✓ Approved" },
    Pending: { bg: "#f59e0b22", color: "#f59e0b", label: "⏳ Pending" },
    Released: { bg: "#10b98122", color: "#10b981", label: "↑ Released" },
    Imported: { bg: "#6366f122", color: "#6366f1", label: "⬇ Imported" },
    Active: { bg: "#10b98122", color: "#10b981", label: "● Active" },
    Connected: { bg: "#10b98122", color: "#10b981", label: "● Connected" },
    Idle: { bg: "#64748b22", color: "#64748b", label: "○ Idle" },
    Success: { bg: "#10b98122", color: "#10b981", label: "✓ Success" },
  };
  const s = map[status] || { bg: "#64748b22", color: "#64748b", label: status };
  return (
    <span style={{ background: s.bg, color: s.color, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }}>
      {s.label}
    </span>
  );
}

function MiniBar({ value, max = 100, color }) {
  const pct = Math.min((value / max) * 100, 100);
  const c = value > 80 ? COLORS.danger : value > 60 ? COLORS.warning : COLORS.success;
  return (
    <div style={{ background: "#1e2d45", borderRadius: 4, height: 6, width: "100%", overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color || c, borderRadius: 4, transition: "width 1s ease" }} />
    </div>
  );
}

function Card({ children, style = {} }) {
  return (
    <div style={{
      background: COLORS.card, border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: 20, ...style
    }}>{children}</div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: COLORS.accent, textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 3, height: 14, background: COLORS.accent, borderRadius: 2 }} />
      {children}
    </div>
  );
}

// ── FIORI DASHBOARD ──
function FioriDashboard({ systems, transports, alerts, setTab }) {
  const tiles = [
    { label: "System Monitoring", icon: "◈", value: `${systems.filter(s => s.status === "Running").length}/${systems.length} Online`, color: COLORS.success, tab: "landscape", sub: "Landscape health overview" },
    { label: "Transport Requests", icon: "⇄", value: `${transports.filter(t => t.status === "Pending").length} Pending`, color: COLORS.accent, tab: "transport", sub: "Awaiting approval" },
    { label: "Client Administration", icon: "◻", value: "4 Clients Active", color: COLORS.fiori, tab: "client", sub: "Manage SAP clients" },
    { label: "HANA DB Monitor", icon: "◆", value: `${hanaMetrics.activeConnections} Connections`, color: "#a78bfa", tab: "hana", sub: "Database performance" },
    { label: "Backup Status", icon: "⊞", value: "Last: Success", color: COLORS.success, tab: "hana", sub: "2025-03-04 23:00" },
    { label: "BTP Cloud Services", icon: "☁", value: `${btpServices.filter(b => b.status === "Running" || b.status === "Connected" || b.status === "Active").length} Active`, color: COLORS.sapBlue, tab: "btp", sub: "Cloud monitoring" },
    { label: "AI Alert Engine", icon: "⚡", value: `${alerts.length} Alerts`, color: alerts.length > 0 ? COLORS.danger : COLORS.success, tab: "ai", sub: "Anomaly detection" },
    { label: "PRD CPU Usage", icon: "▲", value: "83% — Warning", color: COLORS.warning, tab: "landscape", sub: "Threshold exceeded" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, letterSpacing: -0.5 }}>SAP Fiori Launchpad</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>Intelligent Basis Administration — S/4HANA 2023</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {tiles.map(t => (
          <div key={t.label} onClick={() => setTab(t.tab)}
            style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 20, cursor: "pointer", transition: "all 0.2s", position: "relative", overflow: "hidden" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = t.color; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.transform = "translateY(0)"; }}>
            <div style={{ fontSize: 28, marginBottom: 12, color: t.color }}>{t.icon}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{t.label}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>{t.value}</div>
            <div style={{ fontSize: 11, color: COLORS.muted }}>{t.sub}</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: t.color, opacity: 0.6, borderRadius: "0 0 14px 14px" }} />
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <SectionTitle>System Health Overview</SectionTitle>
          {systems.map(s => (
            <div key={s.id} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>{s.id} — {s.name}</span>
                <StatusBadge status={s.status} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: COLORS.muted, width: 30 }}>CPU</span>
                <div style={{ flex: 1 }}><MiniBar value={s.cpu} /></div>
                <span style={{ fontSize: 11, color: COLORS.muted, width: 30 }}>{s.cpu}%</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontSize: 11, color: COLORS.muted, width: 30 }}>MEM</span>
                <div style={{ flex: 1 }}><MiniBar value={s.memory} max={s.memMax} /></div>
                <span style={{ fontSize: 11, color: COLORS.muted, width: 30 }}>{s.memory}GB</span>
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <SectionTitle>Recent Transport Activity</SectionTitle>
          {transports.map(t => (
            <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 12, borderBottom: `1px solid ${COLORS.border}` }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{t.id}</div>
                <div style={{ fontSize: 11, color: COLORS.muted }}>{t.desc.substring(0, 28)}...</div>
                <div style={{ fontSize: 10, color: COLORS.muted }}>{t.source} → {t.target}</div>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── LANDSCAPE ──
function LandscapeMonitor({ systems, setSystems }) {
  useEffect(() => {
    const interval = setInterval(() => {
      setSystems(prev => prev.map(s => ({
        ...s,
        cpu: Math.max(10, Math.min(99, s.cpu + (Math.random() * 6 - 3))),
        memory: Math.max(2, Math.min(s.memMax - 1, s.memory + (Math.random() * 0.4 - 0.2))),
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 6 }}>SAP Landscape Monitor</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 24 }}>Live metrics refresh every 3 seconds · DEV → QA → PRD</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {systems.map(s => (
          <Card key={s.id} style={{ borderColor: s.cpu > 80 ? COLORS.danger : s.cpu > 60 ? COLORS.warning : COLORS.border }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.id}</div>
                <div style={{ fontSize: 12, color: COLORS.muted }}>{s.name}</div>
              </div>
              <StatusBadge status={s.cpu > 85 ? "Warning" : s.status} />
            </div>
            {[
              { label: "CPU Usage", value: `${s.cpu.toFixed(1)}%`, bar: s.cpu },
              { label: "Memory", value: `${s.memory.toFixed(1)} / ${s.memMax} GB`, bar: (s.memory / s.memMax) * 100 },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: COLORS.muted }}>{m.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.text }}>{m.value}</span>
                </div>
                <MiniBar value={m.bar} />
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
              {[{ l: "Host", v: s.host }, { l: "Uptime", v: s.uptime }, { l: "Version", v: s.version }, { l: "Instance", v: "00" }].map(i => (
                <div key={i.l} style={{ background: COLORS.panel, borderRadius: 8, padding: "6px 10px" }}>
                  <div style={{ fontSize: 10, color: COLORS.muted }}>{i.l}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.text }}>{i.v}</div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <SectionTitle>Monitoring Transactions Reference</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {[
            { t: "SM21", d: "System Log" }, { t: "SM50", d: "Work Processes" }, { t: "SM66", d: "Global WP Overview" },
            { t: "ST22", d: "ABAP Dumps" }, { t: "SM37", d: "Background Jobs" }, { t: "AL11", d: "File System" },
            { t: "RZ20", d: "CCMS Alerts" }, { t: "DB02", d: "DB Monitor" },
          ].map(x => (
            <div key={x.t} style={{ background: COLORS.panel, borderRadius: 8, padding: "10px 12px", border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.accent, fontFamily: "monospace" }}>{x.t}</div>
              <div style={{ fontSize: 11, color: COLORS.muted }}>{x.d}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── TRANSPORT ──
function TransportModule({ transports, setTransports }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ desc: "", source: "DEV", target: "QA", owner: "" });
  const [log, setLog] = useState(["[STMS] Transport domain initialized: DOMAIN_S4", "[STMS] Domain controller: S4D", "[TMS] RFC connections verified: DEV↔QA↔PRD"]);

  const addLog = msg => setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 9)]);

  const createTransport = () => {
    if (!form.desc || !form.owner) return;
    const id = `TR00${transports.length + 1}`;
    setTransports(prev => [{ id, ...form, status: "Released", date: new Date().toISOString().split("T")[0], size: (Math.random() * 3 + 0.5).toFixed(1) + " MB" }, ...prev]);
    addLog(`Transport ${id} created by ${form.owner}: ${form.desc}`);
    setShowForm(false);
    setForm({ desc: "", source: "DEV", target: "QA", owner: "" });
  };

  const approve = (id) => {
    setTransports(prev => prev.map(t => t.id === id ? { ...t, status: "Approved" } : t));
    addLog(`Transport ${id} approved — ready for import`);
  };

  const moveToNext = (id) => {
    setTransports(prev => prev.map(t => {
      if (t.id !== id) return t;
      const next = t.target === "QA" ? "PRD" : null;
      if (!next) return { ...t, status: "Imported" };
      addLog(`Transport ${id} moved: ${t.target} → ${next}`);
      return { ...t, source: t.target, target: next, status: "Pending" };
    }));
  };

  const inputStyle = { background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 12px", color: COLORS.text, fontSize: 13, width: "100%", boxSizing: "border-box" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text }}>Transport Management System</div>
          <div style={{ fontSize: 12, color: COLORS.muted }}>STMS · DEV → QA → PRD transport workflow</div>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>
          + New Transport
        </button>
      </div>

      {showForm && (
        <Card style={{ marginBottom: 20, borderColor: COLORS.accent }}>
          <SectionTitle>Create Transport Request</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Description</label>
              <input style={inputStyle} value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} placeholder="Transport description..." />
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Source</label>
              <select style={inputStyle} value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                <option>DEV</option><option>QA</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Target</label>
              <select style={inputStyle} value={form.target} onChange={e => setForm({ ...form, target: e.target.value })}>
                <option>QA</option><option>PRD</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Owner</label>
              <input style={inputStyle} value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} placeholder="Your username" />
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <button onClick={createTransport} style={{ background: COLORS.success, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", flex: 1 }}>Create</button>
              <button onClick={() => setShowForm(false)} style={{ background: COLORS.panel, color: COLORS.muted, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 20px", cursor: "pointer", flex: 1 }}>Cancel</button>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 16 }}>
        <Card>
          <SectionTitle>Transport Queue</SectionTitle>
          {transports.map(t => (
            <div key={t.id} style={{ padding: "14px 0", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 800, color: COLORS.accent }}>{t.id}</span>
                  <StatusBadge status={t.status} />
                </div>
                <div style={{ fontSize: 13, color: COLORS.text, marginBottom: 2 }}>{t.desc}</div>
                <div style={{ fontSize: 11, color: COLORS.muted }}>{t.source} → {t.target} · {t.owner} · {t.size}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {t.status === "Released" && (
                  <button onClick={() => approve(t.id)} style={{ background: COLORS.accentGlow, color: COLORS.accent, border: `1px solid ${COLORS.accent}`, borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Approve</button>
                )}
                {t.status === "Approved" && (
                  <button onClick={() => moveToNext(t.id)} style={{ background: "#10b98122", color: COLORS.success, border: `1px solid ${COLORS.success}`, borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Import →</button>
                )}
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <SectionTitle>Transport Log</SectionTitle>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: COLORS.success }}>
            {log.map((l, i) => <div key={i} style={{ marginBottom: 6, color: i === 0 ? COLORS.success : COLORS.muted }}>{l}</div>)}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── CLIENT ADMIN ──
function ClientAdmin({ clients, setClients }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ id: "", name: "", type: "Customizing", system: "DEV" });
  const inputStyle = { background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 12px", color: COLORS.text, fontSize: 13, width: "100%", boxSizing: "border-box" };

  const createClient = () => {
    if (!form.id || !form.name) return;
    setClients(prev => [...prev, { ...form, status: "Active", users: 0 }]);
    setShowForm(false);
    setForm({ id: "", name: "", type: "Customizing", system: "DEV" });
  };

  const deleteClient = (id) => setClients(prev => prev.filter(c => c.id !== id));

  const copyClient = (client) => {
    const newId = String(parseInt(client.id) + 1).padStart(3, "0");
    if (clients.find(c => c.id === newId)) return alert("Client ID already exists");
    setClients(prev => [...prev, { ...client, id: newId, name: `${client.name} (Copy)`, users: 0 }]);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text }}>Client Administration</div>
          <div style={{ fontSize: 12, color: COLORS.muted }}>SCC4 · SCCL · SCC9 · Client lifecycle management</div>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>
          + Create Client
        </button>
      </div>

      {showForm && (
        <Card style={{ marginBottom: 20, borderColor: COLORS.accent }}>
          <SectionTitle>New Client (SCC4)</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Client ID</label>
              <input style={inputStyle} value={form.id} onChange={e => setForm({ ...form, id: e.target.value })} placeholder="e.g. 400" maxLength={3} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Name</label>
              <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Client name" />
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>Type</label>
              <select style={inputStyle} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option>Customizing</option><option>Test</option><option>Production</option><option>SAP Reference</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.muted, display: "block", marginBottom: 4 }}>System</label>
              <select style={inputStyle} value={form.system} onChange={e => setForm({ ...form, system: e.target.value })}>
                <option>DEV</option><option>QA</option><option>PRD</option>
              </select>
            </div>
            <div style={{ gridColumn: "1/-1", display: "flex", gap: 8 }}>
              <button onClick={createClient} style={{ background: COLORS.success, color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", fontWeight: 700, cursor: "pointer" }}>Create</button>
              <button onClick={() => setShowForm(false)} style={{ background: COLORS.panel, color: COLORS.muted, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 24px", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 16 }}>
        {clients.map(c => (
          <Card key={c.id} style={{ position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ background: COLORS.accentGlow, color: COLORS.accent, borderRadius: 8, padding: "4px 12px", fontFamily: "monospace", fontWeight: 800, fontSize: 18 }}>{c.id}</div>
              <StatusBadge status={c.status} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: COLORS.text, marginBottom: 4 }}>{c.name}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[{ l: "Type", v: c.type }, { l: "System", v: c.system }, { l: "Users", v: c.users }, { l: "Status", v: c.status }].map(i => (
                <div key={i.l} style={{ background: COLORS.panel, borderRadius: 6, padding: "6px 10px" }}>
                  <div style={{ fontSize: 10, color: COLORS.muted }}>{i.l}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{i.v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => copyClient(c)} style={{ flex: 1, background: COLORS.accentGlow, color: COLORS.accent, border: `1px solid ${COLORS.accent}40`, borderRadius: 6, padding: "7px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Copy (SCC9)</button>
              {c.id !== "000" && c.id !== "300" && (
                <button onClick={() => deleteClient(c.id)} style={{ flex: 1, background: "#ef444422", color: COLORS.danger, border: `1px solid ${COLORS.danger}40`, borderRadius: 6, padding: "7px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Delete</button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── HANA ──
function HanaMonitor() {
  const [metrics, setMetrics] = useState(hanaMetrics);
  const [backupLogs, setBackupLogs] = useState([
    { time: "2025-03-04 23:00", type: "Full Backup", status: "Success", size: "120 GB", duration: "42 min" },
    { time: "2025-03-03 23:00", type: "Full Backup", status: "Success", size: "118 GB", duration: "40 min" },
    { time: "2025-03-04 15:00", type: "Log Backup", status: "Success", size: "2.1 GB", duration: "3 min" },
    { time: "2025-03-04 14:45", type: "Log Backup", status: "Success", size: "1.8 GB", duration: "2 min" },
  ]);
  const [simRunning, setSimRunning] = useState(false);

  useEffect(() => {
    const i = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        activeConnections: Math.max(40, Math.min(80, prev.activeConnections + Math.floor(Math.random() * 6 - 3))),
        queryTime: Math.max(80, Math.min(300, prev.queryTime + Math.floor(Math.random() * 20 - 10))),
        diskUsed: Math.min(99, prev.diskUsed + (Math.random() * 0.1)),
      }));
    }, 3000);
    return () => clearInterval(i);
  }, []);

  const runBackup = () => {
    setSimRunning(true);
    setTimeout(() => {
      setBackupLogs(prev => [{
        time: new Date().toLocaleString(), type: "Full Backup", status: "Success",
        size: `${metrics.dbSize} GB`, duration: `${Math.floor(Math.random() * 15 + 35)} min`
      }, ...prev]);
      setSimRunning(false);
    }, 3000);
  };

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 6 }}>SAP HANA DB Monitor</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 24 }}>HANA 2.0 SPS07 · System: PRD · Host: saphana01</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { l: "DB Size", v: `${metrics.dbSize} GB`, color: COLORS.accent },
          { l: "Active Connections", v: metrics.activeConnections, color: COLORS.success },
          { l: "Avg Query Time", v: `${metrics.queryTime} ms`, color: metrics.queryTime > 200 ? COLORS.warning : COLORS.success },
          { l: "Last Backup", v: "Success ✓", color: COLORS.success },
        ].map(m => (
          <Card key={m.l} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 900, color: m.color }}>{m.v}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>{m.l}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <SectionTitle>Resource Utilization</SectionTitle>
          {[
            { l: "Disk Used", v: metrics.diskUsed.toFixed(1), max: 100, unit: "%" },
            { l: "RAM Used", v: metrics.ramUsed, max: 100, unit: "%" },
            { l: "Active Sessions", v: metrics.activeConnections, max: 200, unit: "" },
          ].map(m => (
            <div key={m.l} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: COLORS.muted }}>{m.l}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{m.v}{m.unit}</span>
              </div>
              <MiniBar value={parseFloat(m.v)} max={m.max} />
            </div>
          ))}
          <SectionTitle>Service Status</SectionTitle>
          {[
            { l: "Index Server", v: metrics.indexServer },
            { l: "Name Server", v: metrics.nameServer },
            { l: "XS Engine", v: metrics.xsEngine },
          ].map(s => (
            <div key={s.l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: COLORS.text }}>{s.l}</span>
              <StatusBadge status={s.v} />
            </div>
          ))}
        </Card>

        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <SectionTitle>Backup & Recovery Log</SectionTitle>
            <button onClick={runBackup} disabled={simRunning}
              style={{ background: simRunning ? COLORS.panel : COLORS.success, color: "#fff", border: "none", borderRadius: 6, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
              {simRunning ? "Running..." : "▶ Run Backup"}
            </button>
          </div>
          {backupLogs.map((b, i) => (
            <div key={i} style={{ padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{b.type}</span>
                <StatusBadge status={b.status} />
              </div>
              <div style={{ fontSize: 11, color: COLORS.muted }}>{b.time} · {b.size} · {b.duration}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── BTP ──
function BTPCloud() {
  const [logs, setLogs] = useState([
    "[BTP] Cloud Connector tunnel established",
    "[BTP] HANA Cloud instance health: OK",
    "[BTP] Integration Suite: Monitoring active",
    "[BTP] Alert rule triggered: PRD CPU > 80%",
    "[BTP] Log sync completed: 1,240 entries",
  ]);

  useEffect(() => {
    const msgs = [
      "[BTP] Heartbeat check: All services nominal",
      "[BTP] HANA Cloud: Query optimizer updated",
      "[BTP] Cloud Connector: Latency 12ms",
      "[BTP] Alert Notification: Email sent to basis_admin",
      "[BTP] Integration Suite: 42 messages processed",
    ];
    const i = setInterval(() => {
      setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msgs[Math.floor(Math.random() * msgs.length)]}`, ...prev.slice(0, 14)]);
    }, 4000);
    return () => clearInterval(i);
  }, []);

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 6 }}>SAP BTP Cloud Monitoring</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 24 }}>Business Technology Platform · Region: AP21 Singapore</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px,1fr))", gap: 14, marginBottom: 20 }}>
        {btpServices.map(s => (
          <Card key={s.name}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.text }}>{s.name}</div>
              <StatusBadge status={s.status} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ background: COLORS.panel, borderRadius: 6, padding: "5px 10px", flex: 1 }}>
                <div style={{ fontSize: 10, color: COLORS.muted }}>Region</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.text }}>{s.region}</div>
              </div>
              <div style={{ background: COLORS.panel, borderRadius: 6, padding: "5px 10px" }}>
                <div style={{ fontSize: 10, color: COLORS.muted }}>Latency</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.accent }}>{s.latency}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionTitle>Cloud Logging Stream (Live)</SectionTitle>
        <div style={{ background: "#0a0e1a", borderRadius: 8, padding: 16, fontFamily: "monospace", fontSize: 12 }}>
          {logs.map((l, i) => (
            <div key={i} style={{ color: i === 0 ? COLORS.accent : COLORS.muted, marginBottom: 4 }}>{l}</div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── AI ALERT ENGINE ──
function AIAlertEngine({ systems, alerts, setAlerts }) {
  const [rules, setRules] = useState([
    { id: 1, metric: "CPU", operator: ">", threshold: 80, action: "Send Alert", enabled: true },
    { id: 2, metric: "Memory", operator: ">", threshold: 85, action: "Send Alert + Log", enabled: true },
    { id: 3, metric: "CPU", operator: ">", threshold: 90, action: "Emergency Alert", enabled: true },
  ]);

  useEffect(() => {
    const newAlerts = [];
    systems.forEach(s => {
      rules.filter(r => r.enabled).forEach(r => {
        const val = r.metric === "CPU" ? s.cpu : (s.memory / s.memMax) * 100;
        const triggered = r.operator === ">" ? val > r.threshold : val < r.threshold;
        if (triggered) newAlerts.push({
          id: `${s.id}-${r.id}-${Date.now()}`,
          system: s.id, metric: r.metric,
          value: r.metric === "CPU" ? `${s.cpu.toFixed(1)}%` : `${s.memory.toFixed(1)}GB`,
          threshold: `${r.threshold}${r.metric === "CPU" ? "%" : "GB"}`,
          action: r.action, severity: r.threshold >= 90 ? "Critical" : "Warning",
          time: new Date().toLocaleTimeString()
        });
      });
    });
    setAlerts(newAlerts);
  }, [systems, rules]);

  const toggleRule = id => setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, marginBottom: 6 }}>AI Alert Engine</div>
      <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 24 }}>Rule-based anomaly detection · Inspired by SAP AI introductory concepts</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <SectionTitle>Alert Rules (CCMS-style)</SectionTitle>
          {rules.map(r => (
            <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, fontFamily: "monospace" }}>
                  IF {r.metric} {r.operator} {r.threshold}{r.metric === "CPU" ? "%" : "GB"}
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted }}>→ {r.action}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, color: r.enabled ? COLORS.success : COLORS.muted }}>{r.enabled ? "ON" : "OFF"}</span>
                <div onClick={() => toggleRule(r.id)}
                  style={{ width: 36, height: 20, borderRadius: 10, background: r.enabled ? COLORS.success : COLORS.border, cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                  <div style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", position: "absolute", top: 2, left: r.enabled ? 18 : 2, transition: "left 0.2s" }} />
                </div>
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Active Alerts ({alerts.length})</SectionTitle>
          {alerts.length === 0 ? (
            <div style={{ textAlign: "center", color: COLORS.success, padding: 30 }}>
              <div style={{ fontSize: 28 }}>✓</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>All systems nominal</div>
              <div style={{ fontSize: 11, color: COLORS.muted }}>No alerts triggered</div>
            </div>
          ) : alerts.map((a, i) => (
            <div key={i} style={{ background: a.severity === "Critical" ? "#ef444411" : "#f59e0b11", border: `1px solid ${a.severity === "Critical" ? COLORS.danger : COLORS.warning}40`, borderRadius: 8, padding: 12, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontWeight: 800, color: a.severity === "Critical" ? COLORS.danger : COLORS.warning, fontSize: 13 }}>
                  {a.severity === "Critical" ? "🔴" : "🟡"} {a.severity} — {a.system}
                </span>
                <span style={{ fontSize: 11, color: COLORS.muted }}>{a.time}</span>
              </div>
              <div style={{ fontSize: 12, color: COLORS.text }}>{a.metric}: {a.value} (threshold: {a.threshold})</div>
              <div style={{ fontSize: 11, color: COLORS.muted }}>Action: {a.action}</div>
            </div>
          ))}
        </Card>
      </div>

      <Card style={{ marginTop: 16 }}>
        <SectionTitle>How the AI Engine Works (Resume Explanation)</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { step: "1. Collect", desc: "System metrics collected every 3 seconds from all landscape systems (CPU, Memory, DB)", icon: "◈" },
            { step: "2. Analyze", desc: "Rule engine evaluates each metric against defined thresholds (inspired by SAP CCMS & AI concepts)", icon: "⚡" },
            { step: "3. Alert", desc: "Anomalies trigger alerts routed to BTP Alert Notification Service for email/SMS delivery", icon: "🔔" },
          ].map(s => (
            <div key={s.step} style={{ background: COLORS.panel, borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.accent, marginBottom: 6 }}>{s.step}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, lineHeight: 1.5 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── MAIN APP ──
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [systems, setSystems] = useState(initialSystems);
  const [transports, setTransports] = useState(initialTransports);
  const [clients, setClients] = useState(initialClients);
  const [alerts, setAlerts] = useState([]);

  const renderTab = () => {
    switch (activeTab) {
      case "dashboard": return <FioriDashboard systems={systems} transports={transports} alerts={alerts} setTab={setActiveTab} />;
      case "landscape": return <LandscapeMonitor systems={systems} setSystems={setSystems} />;
      case "transport": return <TransportModule transports={transports} setTransports={setTransports} />;
      case "client": return <ClientAdmin clients={clients} setClients={setClients} />;
      case "hana": return <HanaMonitor />;
      case "btp": return <BTPCloud />;
      case "ai": return <AIAlertEngine systems={systems} alerts={alerts} setAlerts={setAlerts} />;
      default: return null;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, fontFamily: "'Segoe UI', sans-serif", color: COLORS.text }}>
      {/* Top Bar */}
      <div style={{ background: COLORS.panel, borderBottom: `1px solid ${COLORS.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, background: COLORS.sapBlue, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 900, color: "#fff" }}>S</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.text, letterSpacing: -0.3 }}>SAP Basis Admin Dashboard</div>
            <div style={{ fontSize: 10, color: COLORS.muted }}>Intelligent Landscape Management · S/4HANA 2023</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {alerts.length > 0 && (
            <div style={{ background: "#ef444422", color: COLORS.danger, border: `1px solid ${COLORS.danger}40`, borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>
              ⚡ {alerts.length} Alert{alerts.length > 1 ? "s" : ""}
            </div>
          )}
          <div style={{ fontSize: 12, color: COLORS.muted }}>basis_admin · {new Date().toLocaleDateString()}</div>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: COLORS.success }} />
        </div>
      </div>

      <div style={{ display: "flex", height: "calc(100vh - 56px)" }}>
        {/* Sidebar */}
        <div style={{ width: 200, background: COLORS.panel, borderRight: `1px solid ${COLORS.border}`, padding: "16px 8px", flexShrink: 0 }}>
          <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", padding: "0 8px", marginBottom: 8 }}>Modules</div>
          {tabs.map(t => (
            <div key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 2,
                background: activeTab === t.id ? COLORS.accentGlow : "transparent",
                color: activeTab === t.id ? COLORS.accent : COLORS.muted,
                borderLeft: activeTab === t.id ? `3px solid ${COLORS.accent}` : "3px solid transparent",
                fontWeight: activeTab === t.id ? 700 : 400, fontSize: 13, transition: "all 0.15s" }}
              onMouseEnter={e => { if (activeTab !== t.id) e.currentTarget.style.background = "#ffffff08"; }}
              onMouseLeave={e => { if (activeTab !== t.id) e.currentTarget.style.background = "transparent"; }}>
              <span style={{ fontSize: 14 }}>{t.icon}</span>
              {t.label}
            </div>
          ))}

          <div style={{ marginTop: 24, padding: "12px", background: COLORS.card, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 6 }}>SYSTEM HEALTH</div>
            {systems.map(s => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: COLORS.text }}>{s.id}</span>
                <span style={{ fontSize: 11, color: s.cpu > 80 ? COLORS.danger : s.cpu > 60 ? COLORS.warning : COLORS.success }}>{s.cpu.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
          {renderTab()}
        </div>
      </div>
    </div>
  );
}
