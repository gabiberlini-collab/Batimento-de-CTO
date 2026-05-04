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
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      {/* Theme toggle top-right */}
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        title="Alternar tema"
        style={{ position: "fixed", top: 16, right: 20 }}
      >
        {theme === "dark" ? "☀️" : "🌙"}
      </button>

      {/* Login card */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          background: "var(--card-bg)",
          backdropFilter: "blur(20px)",
          border: "1px solid var(--card-border)",
          borderRadius: 24,
          padding: "48px 40px",
          width: "100%",
          maxWidth: 380,
          boxShadow: "0 0 60px var(--header-shadow)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 8 }}>🔎</div>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, color: "var(--rosa-claro)", fontWeight: 700 }}>
          Auditoria CTO
        </h1>
        <p style={{ margin: "0 0 32px", fontSize: 12, color: "var(--text-muted)" }}>
          Ferramenta de auditoria de portas CTO
        </p>

        <label style={{ display: "block", textAlign: "left", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>
          Digite sua inicial
        </label>
        <input
          className="theme-input"
          autoFocus
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: 12,
            border: `1px solid ${erro ? "var(--bordo)" : "var(--input-border)"}`,
            background: "var(--input-bg)",
            color: "var(--input-color)",
            fontSize: 15,
            outline: "none",
            marginBottom: 6,
            transition: "border-color 0.18s, box-shadow 0.18s",
            textTransform: "uppercase",
          }}
          placeholder="Ex: AB"
          value={inicial}
          onChange={(e) => { setInicial(e.target.value); setErro(false); }}
          onKeyDown={(e) => e.key === "Enter" && handleEnter("auditoria")}
        />
        {erro && (
          <p style={{ margin: "0 0 10px", fontSize: 11, color: "#f87171", textAlign: "left" }}>
            Informe sua inicial antes de entrar.
          </p>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button
            className="btn-gradient"
            onClick={() => handleEnter("auditoria")}
            style={btnPrimary}
          >
            Batimento de CTO
          </button>
          <button
            className="btn-gradient"
            onClick={() => handleEnter("analise")}
            style={{ ...btnPrimary, background: "linear-gradient(135deg, var(--laranja), var(--bordo))" }}
          >
            Clientes Desconectados
          </button>
        </div>
      </div>
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  flex: 1,
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "10px 14px",
  borderRadius: 12,
  color: "white",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  transition: "0.2s",
};
