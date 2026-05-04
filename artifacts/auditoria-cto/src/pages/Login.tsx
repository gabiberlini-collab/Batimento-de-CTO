import { useState } from "react";

type Page = "auditoria" | "analise";
type Theme = "dark" | "light";

interface Props {
  onLogin: (inicial: string, target?: Page) => void;
  theme: Theme;
  toggleTheme: () => void;
}

export default function Login({ onLogin, theme, toggleTheme }: Props) {
  const [inicial, setInicial] = useState("");
  const [erro, setErro] = useState(false);

  function handleEnter(target: Page = "auditoria") {
    if (!inicial.trim()) { setErro(true); return; }
    setErro(false);
    onLogin(inicial.trim(), target);
  }

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, var(--bg-start), var(--bg-end))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        position: "relative",
        overflow: "hidden",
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

      {/* Brand header above card */}
      <div style={{ textAlign: "center", marginBottom: 28, position: "relative", zIndex: 1 }}>
        <div style={{ fontSize: 48, marginBottom: 10 }}>🔎</div>
        <h1 style={{
          margin: "0 0 8px",
          fontSize: 28,
          fontWeight: 800,
          background: "linear-gradient(135deg, var(--rosa-vero), var(--rosa-claro))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          letterSpacing: "-0.5px",
        }}>
          Sistema de Batimento de CTO
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: "var(--text-muted)" }}>
          Automação de verificação e análise de clientes
        </p>
      </div>

      {/* Card */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          background: "var(--card-bg)",
          backdropFilter: "blur(24px)",
          border: "1px solid var(--card-border)",
          borderRadius: 24,
          padding: "36px 40px",
          width: "100%",
          maxWidth: 460,
          boxShadow: "0 0 80px var(--header-shadow), 0 20px 60px rgba(0,0,0,0.2)",
        }}
      >
        <label style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>
          Digite sua inicial
        </label>
        <input
          className="theme-input"
          autoFocus
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 12,
            border: `1px solid ${erro ? "var(--bordo)" : "var(--input-border)"}`,
            background: "var(--input-bg)",
            color: "var(--input-color)",
            fontSize: 16,
            outline: "none",
            marginBottom: erro ? 6 : 20,
            transition: "border-color 0.18s, box-shadow 0.18s",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
          placeholder="Ex: AB"
          value={inicial}
          onChange={(e) => { setInicial(e.target.value); setErro(false); }}
          onKeyDown={(e) => e.key === "Enter" && handleEnter("auditoria")}
        />
        {erro && (
          <p style={{ margin: "0 0 14px", fontSize: 11, color: "#f87171" }}>
            Informe sua inicial antes de entrar.
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <button
            className="btn-gradient"
            onClick={() => handleEnter("auditoria")}
            style={btnPrimary}
          >
            🔎 Batimento de CTO
          </button>
          <button
            className="btn-gradient"
            onClick={() => handleEnter("analise")}
            style={{ ...btnPrimary, background: "linear-gradient(135deg, var(--laranja), var(--bordo))" }}
          >
            👥 Clientes Desconectados
          </button>
        </div>
      </div>
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  width: "100%",
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "14px 20px",
  borderRadius: 14,
  color: "white",
  cursor: "pointer",
  fontSize: 15,
  fontWeight: 700,
  transition: "0.2s",
  letterSpacing: "0.02em",
};
