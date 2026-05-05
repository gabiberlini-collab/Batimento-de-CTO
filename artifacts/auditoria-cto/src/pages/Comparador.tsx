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
  index: number;
  text: string;
}

function comparar(t1: string, t2: string): DiffLine[] {
  const linhas1 = t1.split("\n").map(l => l.trim());
  const linhas2 = t2.split("\n").map(l => l.trim());
  const resultado: DiffLine[] = [];
  const max = Math.max(linhas1.length, linhas2.length);

  for (let i = 0; i < max; i++) {
    const a = linhas1[i];
    const b = linhas2[i];
    if (a === b) continue;
    if (a !== undefined && a !== "") resultado.push({ type: "removido", index: i + 1, text: a });
    if (b !== undefined && b !== "") resultado.push({ type: "adicionado", index: i + 1, text: b });
  }

  return resultado;
}

export default function Comparador({ theme, toggleTheme, onNavigateToAuditoria, onNavigateToAnalise, onNavigateToAjuda }: Props) {
  const [texto1, setTexto1] = useState("");
  const [texto2, setTexto2] = useState("");
  const [resultado, setResultado] = useState<DiffLine[] | null>(null);
  const [comparado, setComparado] = useState(false);

  function handleComparar() {
    setResultado(comparar(texto1, texto2));
    setComparado(true);
  }

  function limpar() {
    setTexto1("");
    setTexto2("");
    setResultado(null);
    setComparado(false);
  }

  const removidos   = resultado?.filter(r => r.type === "removido").length  ?? 0;
  const adicionados = resultado?.filter(r => r.type === "adicionado").length ?? 0;
  const igual = comparado && resultado?.length === 0;

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at top, var(--bg-start), var(--bg-end))",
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
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ fontSize: 17, margin: 0, color: "#a78bfa", flex: 1, fontWeight: 700 }}>
              🔀 Comparador de Texto
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento</button>
            <button className="btn-outline" onClick={onNavigateToAnalise}>👥 Desconectados</button>
            <button className="btn-outline" onClick={onNavigateToAjuda}>📘 Ajuda</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Text areas */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div style={cardStyle}>
            <h3 style={h3Style}>Texto 1 — original / antes</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={texto1}
              onChange={e => setTexto1(e.target.value)}
              placeholder="Cole aqui o texto original..."
            />
            <div style={{ marginTop: 5, fontSize: 11, color: "var(--text-muted)" }}>
              {texto1.split("\n").filter(Boolean).length} linha(s)
            </div>
          </div>
          <div style={cardStyle}>
            <h3 style={h3Style}>Texto 2 — atualizado / depois</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={texto2}
              onChange={e => setTexto2(e.target.value)}
              placeholder="Cole aqui o texto atualizado..."
            />
            <div style={{ marginTop: 5, fontSize: 11, color: "var(--text-muted)" }}>
              {texto2.split("\n").filter(Boolean).length} linha(s)
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <button className="btn-gradient" onClick={handleComparar} style={btnPrimary}>
            🔀 Comparar
          </button>
          <button onClick={limpar} style={btnGray}>
            Limpar
          </button>
        </div>

        {/* Results */}
        {comparado && (
          <div className="fade-in" style={cardStyle}>
            {/* Summary */}
            <div style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "center", flexWrap: "wrap" }}>
              {igual ? (
                <span style={{ fontSize: 13, color: "#4ade80", fontWeight: 600 }}>✓ Textos idênticos — nenhuma diferença</span>
              ) : (
                <>
                  <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                    {(resultado?.length ?? 0)} diferença(s) encontrada(s)
                  </span>
                  {removidos > 0 && (
                    <span style={{ fontSize: 12, color: "#f87171", background: "rgba(248,113,113,0.1)", padding: "2px 8px", borderRadius: 5, border: "1px solid rgba(248,113,113,0.2)" }}>
                      −{removidos} removido(s)
                    </span>
                  )}
                  {adicionados > 0 && (
                    <span style={{ fontSize: 12, color: "#4ade80", background: "rgba(74,222,128,0.1)", padding: "2px 8px", borderRadius: 5, border: "1px solid rgba(74,222,128,0.2)" }}>
                      +{adicionados} adicionado(s)
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Diff lines */}
            {!igual && (
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {resultado?.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex", gap: 10, alignItems: "flex-start",
                      padding: "6px 12px", borderRadius: 7,
                      fontFamily: "monospace", fontSize: 13,
                      background: r.type === "removido" ? "rgba(248,113,113,0.08)" : "rgba(74,222,128,0.08)",
                      borderLeft: `3px solid ${r.type === "removido" ? "#f87171" : "#4ade80"}`,
                      wordBreak: "break-all",
                    }}
                  >
                    <span style={{
                      fontWeight: 700, flexShrink: 0,
                      color: r.type === "removido" ? "#f87171" : "#4ade80",
                      minWidth: 100, fontSize: 11,
                      textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 1,
                    }}>
                      {r.type === "removido" ? "− REMOVIDO" : "+ ADICIONADO"}
                      <span style={{ fontWeight: 400, opacity: 0.6, marginLeft: 6 }}>L{r.index}</span>
                    </span>
                    <span style={{ color: "var(--text-primary)", flex: 1, lineHeight: 1.5 }}>{r.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  borderRadius: 16,
  padding: "14px 18px",
  marginBottom: 14,
  boxShadow: "0 0 30px var(--header-shadow)",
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
  transition: "border-color 0.16s, box-shadow 0.16s",
};

const btnPrimary: React.CSSProperties = {
  background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
  border: "none", padding: "9px 20px", borderRadius: 9,
  color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
};

const btnGray: React.CSSProperties = {
  background: "rgba(55,65,81,0.6)",
  border: "1px solid var(--card-border)",
  padding: "9px 18px", borderRadius: 9,
  color: "var(--text-secondary)", cursor: "pointer", fontSize: 13, transition: "0.16s",
};

const h3Style: React.CSSProperties = {
  margin: "0 0 10px", fontSize: 12, fontWeight: 600,
  color: "var(--text-muted)", letterSpacing: "0.04em", textTransform: "uppercase",
};
