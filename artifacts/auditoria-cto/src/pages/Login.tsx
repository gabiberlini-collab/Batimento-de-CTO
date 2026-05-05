import { useState, useEffect } from "react";

type Page = "auditoria" | "analise" | "comparador";
type Theme = "dark" | "light";

interface Props {
  onLogin: (inicial: string, target?: Page) => void;
  theme: Theme;
  toggleTheme: () => void;
}

export default function Login({ onLogin, theme, toggleTheme }: Props) {
  const [inicial, setInicial] = useState("");
  const [regional, setRegional] = useState<"adapter" | "ng">("adapter");
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("regional") as "adapter" | "ng" | null;
    if (saved === "adapter" || saved === "ng") setRegional(saved);
  }, []);

  function salvarRegional(val: "adapter" | "ng") {
    setRegional(val);
    localStorage.setItem("regional", val);
  }

  function handleEnter(target: Page) {
    if (!inicial.trim()) { setErro(true); return; }
    setErro(false);
    onLogin(inicial.trim(), target);
  }

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at top, var(--bg-start), var(--bg-end))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        position: "relative",
        overflow: "hidden",
        padding: "24px 16px",
      }}
    >
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      <button
        className="theme-toggle"
        onClick={toggleTheme}
        title="Alternar tema"
        style={{ position: "fixed", top: 16, right: 20 }}
      >
        {theme === "dark" ? "☀️" : "🌙"}
      </button>

      {/* Title */}
      <div style={{ textAlign: "center", marginBottom: 32, position: "relative", zIndex: 1 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🔎</div>
        <h1 style={{
          margin: "0 0 6px",
          fontSize: 24,
          fontWeight: 800,
          color: "var(--azul-claro)",
          letterSpacing: "-0.3px",
        }}>
          Auditoria CTO PRO
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
          Sistema de batimento e análise de rede
        </p>
      </div>

      {/* Config card */}
      <div
        style={{
          position: "relative", zIndex: 1,
          background: "var(--card-bg)",
          backdropFilter: "blur(20px)",
          border: "1px solid var(--card-border)",
          borderRadius: 20,
          padding: "28px 32px",
          width: "100%", maxWidth: 440,
          boxShadow: "0 0 60px var(--header-shadow)",
          marginBottom: 28,
        }}
      >
        {/* Regional */}
        <label style={labelStyle}>Regional</label>
        <select
          className="select-status"
          value={regional}
          onChange={e => salvarRegional(e.target.value as "adapter" | "ng")}
          style={{ width: "100%", marginBottom: 18 }}
        >
          <option value="adapter">MG — Adapter</option>
          <option value="ng">Outras Regionais — NG</option>
        </select>

        {/* Inicial */}
        <label style={labelStyle}>Sua inicial</label>
        <input
          className="theme-input"
          autoFocus
          style={{
            width: "100%", padding: "11px 14px",
            borderRadius: 10,
            border: `1px solid ${erro ? "#ef4444" : "var(--input-border)"}`,
            background: "var(--input-bg)",
            color: "var(--input-color)",
            fontSize: 15,
            outline: "none",
            marginBottom: erro ? 6 : 0,
            transition: "border-color 0.16s, box-shadow 0.16s",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
          placeholder="Ex: AB"
          value={inicial}
          onChange={e => { setInicial(e.target.value); setErro(false); }}
          onKeyDown={e => e.key === "Enter" && handleEnter("auditoria")}
        />
        {erro && (
          <p style={{ margin: "4px 0 0", fontSize: 11, color: "#ef4444" }}>
            Informe sua inicial antes de entrar.
          </p>
        )}
      </div>

      {/* Navigation cards */}
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 680, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        <HomeCard
          icon="🔎"
          label="Batimento de CTO"
          desc="Cruzar lacres com SN"
          color="#2563eb"
          onClick={() => handleEnter("auditoria")}
        />
        <HomeCard
          icon="👥"
          label="Desconectados"
          desc="Filtrar OFF LINE / LINK LOSS"
          color="#f59e0b"
          onClick={() => handleEnter("analise")}
        />
        <HomeCard
          icon="🔀"
          label="Comparador"
          desc="Diferenças entre textos"
          color="#8b5cf6"
          onClick={() => handleEnter("comparador")}
        />
      </div>
    </div>
  );
}

function HomeCard({ icon, label, desc, color, onClick }: {
  icon: string; label: string; desc: string; color: string; onClick: () => void;
}) {
  return (
    <div
      className="home-card"
      onClick={onClick}
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--card-border)",
        borderRadius: 16,
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 10,
        backdropFilter: "blur(16px)",
      }}
    >
      <div style={{
        width: 52, height: 52,
        borderRadius: 14,
        background: `${color}18`,
        border: `1px solid ${color}40`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 24,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 3 }}>{label}</div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4 }}>{desc}</div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 600,
  color: "var(--text-muted)",
  marginBottom: 6,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};
