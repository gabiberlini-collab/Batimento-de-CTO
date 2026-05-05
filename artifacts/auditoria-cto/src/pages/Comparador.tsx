import { useState } from "react";

type Theme = "dark" | "light";

interface Props {
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAuditoria: () => void;
  onNavigateToAnalise: () => void;
  onNavigateToAjuda: () => void;
}

interface DiffLine {
  type: "removido" | "adicionado" | "igual";
  text: string;
}

function comparar(t1: string, t2: string): DiffLine[] {
  const linhas1 = t1.split("\n").map(l => l.trim()).filter(Boolean);
  const linhas2 = t2.split("\n").map(l => l.trim()).filter(Boolean);
  const resultado: DiffLine[] = [];

  linhas1.forEach(l => {
    if (!linhas2.includes(l)) resultado.push({ type: "removido", text: l });
  });
  linhas2.forEach(l => {
    if (!linhas1.includes(l)) resultado.push({ type: "adicionado", text: l });
  });

  if (resultado.length === 0 && (linhas1.length > 0 || linhas2.length > 0)) {
    resultado.push({ type: "igual", text: "✓ Textos idênticos — nenhuma diferença encontrada." });
  }

  return resultado;
}

export default function Comparador({ theme, toggleTheme, onNavigateToAuditoria, onNavigateToAnalise, onNavigateToAjuda }: Props) {
  const [texto1, setTexto1] = useState("");
  const [texto2, setTexto2] = useState("");
  const [resultado, setResultado] = useState<DiffLine[] | null>(null);

  function handleComparar() {
    setResultado(comparar(texto1, texto2));
  }

  function limpar() {
    setTexto1("");
    setTexto2("");
    setResultado(null);
  }

  const removidos  = resultado?.filter(r => r.type === "removido").length  ?? 0;
  const adicionados = resultado?.filter(r => r.type === "adicionado").length ?? 0;

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, var(--bg-start), var(--bg-end))",
        fontFamily: "'Inter', sans-serif",
        color: "var(--text-primary)",
        fontSize: 14,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      <div style={{ maxWidth: 1300, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 18, margin: 0, color: "var(--rosa-claro)", flex: 1, fontWeight: 700 }}>
              🔀 Comparador de Texto
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento</button>
            <button className="btn-outline" onClick={onNavigateToAnalise}>📊 Desconectados</button>
            <button className="btn-outline" onClick={onNavigateToAjuda}>📘 Ajuda</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
            Cole dois textos e veja as diferenças linha a linha.{" "}
            <span style={{ color: "#f87171" }}>REMOVIDO</span> = estava só no Texto 1 •{" "}
            <span style={{ color: "#4ade80" }}>ADICIONADO</span> = apareceu só no Texto 2.
          </p>
        </div>

        {/* Text areas */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div style={cardStyle}>
            <h3 style={h3Style}>📄 Texto 1 (original / antes)</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={texto1}
              onChange={e => setTexto1(e.target.value)}
              placeholder="Cole aqui o texto original..."
            />
            <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-muted)" }}>
              {texto1.split("\n").filter(Boolean).length} linha(s)
            </div>
          </div>
          <div style={cardStyle}>
            <h3 style={h3Style}>📄 Texto 2 (atualizado / depois)</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={texto2}
              onChange={e => setTexto2(e.target.value)}
              placeholder="Cole aqui o texto atualizado..."
            />
            <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-muted)" }}>
              {texto2.split("\n").filter(Boolean).length} linha(s)
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <button
            className="btn-gradient"
            onClick={handleComparar}
            style={btnBase}
          >
            🔀 Comparar
          </button>
          <button
            className="btn-gradient"
            onClick={limpar}
            style={{ ...btnBase, background: "linear-gradient(135deg, #374151, #1f2937)" }}
          >
            Limpar
          </button>
        </div>

        {/* Results */}
        {resultado !== null && (
          <div className="fade-in" style={cardStyle}>
            {/* Summary */}
            <div style={{ display: "flex", gap: 16, marginBottom: 14, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                {resultado[0]?.type === "igual"
                  ? "✓ Textos idênticos"
                  : `${resultado.length} diferença(s) encontrada(s)`}
              </span>
              {removidos > 0 && (
                <span style={{ fontSize: 12, color: "#f87171", background: "rgba(248,113,113,0.1)", padding: "2px 8px", borderRadius: 6 }}>
                  −{removidos} removido(s)
                </span>
              )}
              {adicionados > 0 && (
                <span style={{ fontSize: 12, color: "#4ade80", background: "rgba(74,222,128,0.1)", padding: "2px 8px", borderRadius: 6 }}>
                  +{adicionados} adicionado(s)
                </span>
              )}
            </div>

            {/* Diff lines */}
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {resultado.map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    padding: "6px 12px",
                    borderRadius: 8,
                    fontFamily: "monospace",
                    fontSize: 13,
                    background:
                      r.type === "removido"  ? "rgba(248,113,113,0.1)"  :
                      r.type === "adicionado" ? "rgba(74,222,128,0.1)"  :
                      "rgba(100,116,139,0.1)",
                    borderLeft: `3px solid ${
                      r.type === "removido"  ? "#f87171"  :
                      r.type === "adicionado" ? "#4ade80"  :
                      "#64748b"
                    }`,
                    wordBreak: "break-all",
                  }}
                >
                  <span style={{
                    fontWeight: 700,
                    flexShrink: 0,
                    color:
                      r.type === "removido"  ? "#f87171" :
                      r.type === "adicionado" ? "#4ade80" :
                      "#64748b",
                    minWidth: 90,
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginTop: 1,
                  }}>
                    {r.type === "removido" ? "− REMOVIDO" : r.type === "adicionado" ? "+ ADICIONADO" : "= IGUAL"}
                  </span>
                  <span style={{ color: "var(--text-primary)", flex: 1 }}>{r.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  borderRadius: 20,
  padding: 20,
  marginBottom: 15,
  boxShadow: "0 0 40px var(--header-shadow)",
  backdropFilter: "blur(12px)",
  border: "1px solid var(--card-border)",
};

const cardStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  borderRadius: 14,
  padding: 16,
  backdropFilter: "blur(10px)",
  border: "1px solid var(--card-border)",
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  height: 260,
  background: "var(--textarea-bg)",
  border: "1px solid var(--card-border)",
  borderRadius: 10,
  padding: 10,
  color: "var(--input-color)",
  fontSize: 13,
  resize: "vertical",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "monospace",
  lineHeight: 1.6,
  transition: "border-color 0.18s, box-shadow 0.18s",
};

const btnBase: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "9px 20px",
  borderRadius: 10,
  color: "white",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  transition: "0.2s",
};

const h3Style: React.CSSProperties = {
  margin: "0 0 10px",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--text-primary)",
};
