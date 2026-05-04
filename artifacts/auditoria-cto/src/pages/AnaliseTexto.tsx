import { useState, useEffect } from "react";

type Theme = "dark" | "light";

interface Props {
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAuditoria: () => void;
}

interface ResultItem {
  status: string;
  cto: string;
  contrato: string;
  sn: string;
}

const STATUSES = ["OFF LINE", "LINK LOSS", "DYINGGASP"];
const NGBILLING_URL = "https://ng.vero.objective.com.br/#/atendimento";

function extractCTO(line: string, status: string): string {
  const upper = line.toUpperCase();
  const idx = upper.indexOf(status.toUpperCase());
  if (idx === -1) return "";
  const after = line.slice(idx + status.length).trim();
  const firstWord = after.split(/\s+/)[0] || "";
  const parts = firstWord.split("-");
  return parts.length > 3 ? parts.slice(0, 3).join("-") : firstWord;
}

function processarTexto(text: string): ResultItem[] {
  const lines = text.split("\n");
  const results: ResultItem[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    let foundStatus: string | null = null;
    for (const s of STATUSES) {
      if (line.toUpperCase().includes(s)) { foundStatus = s; break; }
    }
    if (!foundStatus) continue;
    const cto = extractCTO(line, foundStatus);
    const numeros = line.match(/\d+/g) || [];
    const contrato = numeros.find((n) => n.length >= 6) || "";
    const snMatch = line.match(/\b[A-Z]{4}[a-z0-9]+\b/);
    const sn = snMatch ? snMatch[0] : "";
    results.push({ status: foundStatus, cto, contrato, sn });
  }
  return results;
}

export default function AnaliseTexto({ theme, toggleTheme, onNavigateToAuditoria }: Props) {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<ResultItem[] | null>(null);
  const [extensaoAtiva, setExtensaoAtiva] = useState<boolean | null>(null);
  const [buscando, setBuscando] = useState<number | null>(null);

  // Detect Chrome extension via ping/pong
  useEffect(() => {
    window.postMessage({ type: "EXTENSAO_PING" }, "*");

    const handler = (e: MessageEvent) => {
      if (e.data?.type === "EXTENSAO_PONG") setExtensaoAtiva(true);
    };
    window.addEventListener("message", handler);

    const timer = setTimeout(() => {
      setExtensaoAtiva((prev) => (prev === null ? false : prev));
    }, 1500);

    return () => {
      window.removeEventListener("message", handler);
      clearTimeout(timer);
    };
  }, []);

  function processar() {
    setResultados(processarTexto(texto));
  }

  function limpar() {
    setTexto("");
    setResultados(null);
  }

  async function buscar(contrato: string, idx: number) {
    setBuscando(idx);

    // Copy contract to clipboard
    try { await navigator.clipboard.writeText(contrato); } catch { /* fallback */ }

    // Send to extension
    window.postMessage({ type: "ENVIAR_CONTRATO", contrato }, "*");

    // Open ngbilling
    window.open(NGBILLING_URL, "_blank");

    setTimeout(() => setBuscando(null), 1500);
  }

  const statusColor = (s: string) => {
    if (s === "LINK LOSS") return "#F28AB2";
    if (s === "OFF LINE")  return "#F58220";
    if (s === "DYINGGASP") return "#FFD100";
    return "var(--text-primary)";
  };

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

      <div style={{ maxWidth: 1200, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <h1 style={{ fontSize: 18, margin: 0, color: "var(--rosa-claro)", flex: 1 }}>
              👥 Clientes Desconectados
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>
              ← Batimento de CTO
            </button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
            Filtra linhas com{" "}
            <strong style={{ color: "#F28AB2" }}>LINK LOSS</strong>,{" "}
            <strong style={{ color: "#F58220" }}>OFF LINE</strong> e{" "}
            <strong style={{ color: "#FFD100" }}>DYINGGASP</strong>{" "}
            — extrai CTO, Contrato e SN automaticamente.
          </p>

          {/* Extension status banner */}
          {extensaoAtiva === false && (
            <div style={{
              marginTop: 12,
              padding: "8px 14px",
              borderRadius: 10,
              background: "rgba(245,130,32,0.12)",
              border: "1px solid rgba(245,130,32,0.35)",
              color: "#F58220",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              ⚠️ <span>Extensão não detectada — instale a extensão para busca automática no ngbilling.</span>
            </div>
          )}
          {extensaoAtiva === true && (
            <div style={{
              marginTop: 12,
              padding: "8px 14px",
              borderRadius: 10,
              background: "rgba(74,222,128,0.1)",
              border: "1px solid rgba(74,222,128,0.3)",
              color: "#4ade80",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              ✅ <span>Extensão conectada — busca automática ativa.</span>
            </div>
          )}
        </div>

        {/* Textarea card */}
        <div style={cardStyle}>
          <h3 style={h3Style}>📄 Cole o texto do sistema</h3>
          <textarea
            className="theme-textarea"
            style={textareaStyle}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={"Cole aqui o output do sistema...\nEx: LINK LOSS JF07-0124-3-ANA 123456 ZTEHa1b2c3"}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button className="btn-gradient" onClick={processar} style={btnPrimary}>
              ⚡ Processar
            </button>
            <button
              className="btn-gradient"
              onClick={limpar}
              style={{ ...btnPrimary, background: "linear-gradient(135deg, #374151, #1f2937)" }}
            >
              Limpar
            </button>
          </div>
        </div>

        {/* Results */}
        {resultados !== null && (
          <div className="fade-in" style={{ ...cardStyle, marginTop: 15 }}>
            <div style={{ marginBottom: 12, fontSize: 13, fontWeight: "bold", color: resultados.length > 0 ? "#4ade80" : "var(--text-muted)" }}>
              {resultados.length > 0
                ? `✅ ${resultados.length} cliente${resultados.length !== 1 ? "s" : ""} encontrado${resultados.length !== 1 ? "s" : ""}`
                : "Nenhuma ocorrência encontrada (OFF LINE / LINK LOSS / DYINGGASP)"}
            </div>

            {resultados.length > 0 && (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={thStyle}>STATUS</th>
                    <th style={thStyle}>CTO</th>
                    <th style={thStyle}>CONTRATO</th>
                    <th style={thStyle}>SN</th>
                    <th style={thStyle}>AÇÃO</th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.map((r, i) => (
                    <tr
                      key={i}
                      style={{
                        borderTop: "1px solid var(--card-border)",
                        background: i % 2 === 0 ? "transparent" : "var(--input-bg)",
                      }}
                    >
                      <td style={tdStyle}>
                        <span style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: `${statusColor(r.status)}22`,
                          color: statusColor(r.status),
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: "0.05em",
                        }}>
                          {r.status}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--rosa-claro)", fontWeight: 600 }}>
                        {r.cto || <Em />}
                      </td>
                      <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--text-primary)" }}>
                        {r.contrato || <Em />}
                      </td>
                      <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--amarelo)", fontWeight: 500 }}>
                        {r.sn || <Em />}
                      </td>
                      <td style={tdStyle}>
                        <button
                          className="btn-gradient"
                          onClick={() => buscar(r.contrato, i)}
                          disabled={!r.contrato}
                          style={{
                            background: buscando === i
                              ? "linear-gradient(135deg, #4ade80, #16a34a)"
                              : "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
                            border: "none",
                            padding: "5px 12px",
                            borderRadius: 8,
                            color: "white",
                            cursor: r.contrato ? "pointer" : "not-allowed",
                            fontSize: 12,
                            fontWeight: 600,
                            opacity: r.contrato ? 1 : 0.4,
                            transition: "background 0.3s",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {buscando === i ? "✓ Abrindo..." : "🔍 Buscar"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Em() {
  return <span style={{ color: "var(--text-muted)", fontStyle: "italic", fontFamily: "inherit", fontWeight: 400 }}>—</span>;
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
  height: 200,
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

const btnPrimary: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "9px 18px",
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

const thStyle: React.CSSProperties = {
  padding: "8px 10px",
  textAlign: "left",
  fontSize: 11,
  color: "var(--table-header-color)",
  letterSpacing: "0.05em",
  fontWeight: 600,
};

const tdStyle: React.CSSProperties = {
  padding: "8px 10px",
  textAlign: "left",
  fontSize: 13,
};
