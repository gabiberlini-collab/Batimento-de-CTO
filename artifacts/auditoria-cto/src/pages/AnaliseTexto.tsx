import { useState } from "react";

type Theme = "dark" | "light";

interface Props {
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAuditoria: () => void;
  onNavigateToAjuda: () => void;
  onNavigateToComparador: () => void;
}

interface ResultItem {
  status: string;
  cto: string;
  contrato: string;
  sn: string;
  nome: string;
  numero: string;
  linha: string;
}

const STATUSES = ["OFF LINE", "LINK LOSS", "DYINGGASP"];
const ADAPTER_URL = "https://adapter.veronet.com.br/adapter/#/comercial/clientes";
const NG_URL = "https://ng.vero.objective.com.br/#/atendimento";

/* ─── Parsing helpers (never touch) ──────────────────────── */

function extractCTO(line: string, status: string): string {
  const upper = line.toUpperCase();
  const idx = upper.indexOf(status.toUpperCase());
  if (idx === -1) return "";
  const after = line.slice(idx + status.length).trim();
  const firstWord = after.split(/\s+/)[0] || "";
  const parts = firstWord.split("-");
  return parts.length > 3 ? parts.slice(0, 3).join("-") : firstWord;
}

function extrairDados(linha: string): { numero: string; nome: string } {
  if (!linha) return { numero: "", nome: "" };
  const numeroMatch = linha.match(/\/\s*(\d+)/);
  const numero = numeroMatch ? numeroMatch[1] : "";
  const matchNome = linha.match(/-(?:[^-]*-){1,}([^/]+)/);
  let nome = matchNome ? matchNome[1] : linha;
  nome = nome.split("/")[0];
  nome = nome.replace(/\d+/g, "");
  nome = nome.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  return { numero, nome };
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
    const { numero, nome } = extrairDados(line);
    results.push({ status: foundStatus, cto, contrato, sn, nome, numero, linha: line });
  }
  return results;
}

/* ─── Busca (regional única) ──────────────────────────────── */

function extrairNome(textoCompleto: string): string {
  if (!textoCompleto) return "";
  const match = textoCompleto.match(/[A-ZÀ-Ÿ]+(?:_[A-ZÀ-Ÿ]+){1,}/);
  if (!match) return "";
  return match[0].replace(/_/g, " ").trim();
}

function buscarCliente(texto: string) {
  const nome = extrairNome(texto);
  if (!nome) return;
  try { navigator.clipboard.writeText(nome); } catch { /* blocked */ }
  const regional = localStorage.getItem("regional") || "adapter";
  window.open(regional === "adapter" ? ADAPTER_URL : NG_URL, "_blank");
}

/* ─── Component ───────────────────────────────────────────── */

export default function AnaliseTexto({ theme, toggleTheme, onNavigateToAuditoria, onNavigateToAjuda, onNavigateToComparador }: Props) {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<ResultItem[] | null>(null);
  const [toast, setToast] = useState("");
  const [regional, setRegional] = useState<"adapter" | "ng">(
    () => (localStorage.getItem("regional") as "adapter" | "ng") || "adapter"
  );

  function handleRegional(val: "adapter" | "ng") {
    setRegional(val);
    localStorage.setItem("regional", val);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  function processar() { setResultados(processarTexto(texto)); }
  function limpar() { setTexto(""); setResultados(null); }

  const statusColor = (s: string) => {
    if (s === "LINK LOSS") return "#f472b6";
    if (s === "OFF LINE")  return "#f59e0b";
    if (s === "DYINGGASP") return "#facc15";
    return "var(--text-primary)";
  };

  const regionalLabel = regional === "adapter" ? "Adapter" : "NG";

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

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
          color: "white", padding: "10px 22px", borderRadius: 10,
          fontSize: 13, fontWeight: 600, zIndex: 9999,
          boxShadow: "0 4px 20px rgba(37,99,235,0.35)",
          whiteSpace: "nowrap",
        }}>
          {toast}
        </div>
      )}

      <div style={{ maxWidth: 1300, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h1 style={{ fontSize: 17, margin: 0, color: "var(--azul-claro)", flex: 1, fontWeight: 700 }}>
              👥 Clientes Desconectados
            </h1>
            <select
              value={regional}
              onChange={e => handleRegional(e.target.value as "adapter" | "ng")}
              style={{
                background: "#111827",
                border: "2px solid #2563eb",
                color: "#fff",
                padding: "6px 12px",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer",
                outline: "none",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              <option value="adapter">MG — Adapter</option>
              <option value="ng">Outras Regionais — NG</option>
            </select>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento</button>
            <button className="btn-outline" onClick={onNavigateToComparador}>🔀 Comparador</button>
            <button className="btn-outline" onClick={onNavigateToAjuda}>📘 Ajuda</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Textarea */}
        <div style={cardStyle}>
          <h3 style={h3Style}>Cole o texto do sistema</h3>
          <textarea
            className="theme-textarea"
            style={textareaStyle}
            value={texto}
            onChange={e => setTexto(e.target.value)}
            placeholder={"Cole aqui o output do sistema...\nEx: LINK LOSS JF07-0124-3-ANA_FATIMA_RODRIGUES_/_593262"}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button className="btn-gradient" onClick={processar} style={btnPrimary}>
              ⚡ Processar
            </button>
            <button onClick={limpar} style={btnGray}>
              Limpar
            </button>
          </div>
        </div>

        {/* Results */}
        {resultados !== null && (
          <div className="fade-in" style={{ ...cardStyle, marginTop: 14 }}>

            {/* Summary */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: resultados.length > 0 ? "#4ade80" : "var(--text-muted)", flex: 1 }}>
                {resultados.length > 0
                  ? `${resultados.length} cliente${resultados.length !== 1 ? "s" : ""} encontrado${resultados.length !== 1 ? "s" : ""}`
                  : "Nenhuma ocorrência encontrada"}
              </div>
            </div>

            {resultados.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>STATUS</th>
                      <th style={thStyle}>CTO</th>
                      <th style={thStyle}>NOME</th>
                      <th style={thStyle}>Nº / CONTRATO</th>
                      <th style={thStyle}>SN</th>
                      <th style={thStyle}>BUSCAR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultados.map((r, i) => (
                      <tr
                        key={i}
                        style={{
                          borderTop: "1px solid var(--card-border)",
                          background: i % 2 === 0 ? "transparent" : "rgba(0,0,0,0.15)",
                        }}
                      >
                        <td style={tdStyle}>
                          <span style={{
                            display: "inline-block", padding: "2px 8px", borderRadius: 5,
                            background: `${statusColor(r.status)}22`,
                            color: statusColor(r.status),
                            fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
                          }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--azul-claro)", fontWeight: 600 }}>
                          {r.cto || <Em />}
                        </td>
                        <td style={{ ...tdStyle, maxWidth: 180 }}>
                          {r.nome ? (
                            <span title={r.nome} style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {r.nome}
                            </span>
                          ) : <Em />}
                        </td>
                        <td style={{ ...tdStyle, fontFamily: "monospace" }}>
                          {r.numero || r.contrato || <Em />}
                        </td>
                        <td style={{ ...tdStyle, fontFamily: "monospace", color: "#facc15", fontWeight: 500 }}>
                          {r.sn || <Em />}
                        </td>
                        <td style={tdStyle}>
                          <button
                            className="btn-buscar"
                            onClick={() => {
                              buscarCliente(r.linha);
                              showToast(`✓ "${extrairNome(r.linha) || r.nome}" copiado — cole no ${regionalLabel}`);
                            }}
                            disabled={!r.nome}
                            style={{
                              ...btnSearch,
                              opacity: r.nome ? 1 : 0.3,
                              background: regional === "adapter"
                                ? "linear-gradient(135deg, #2563eb, #1d4ed8)"
                                : "linear-gradient(135deg, #7c3aed, #6d28d9)",
                            }}
                          >
                            🔍 {regionalLabel}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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

/* ─── Styles ──────────────────────────────────────────────── */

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
  height: 180,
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
  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
  border: "none", padding: "9px 18px", borderRadius: 9,
  color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
};

const btnGray: React.CSSProperties = {
  background: "rgba(55,65,81,0.6)",
  border: "1px solid var(--card-border)",
  padding: "9px 18px", borderRadius: 9,
  color: "var(--text-secondary)", cursor: "pointer", fontSize: 13,
  transition: "0.16s",
};

const btnSearch: React.CSSProperties = {
  border: "none", padding: "5px 12px", borderRadius: 8,
  color: "white", cursor: "pointer", fontSize: 12, fontWeight: 600,
  whiteSpace: "nowrap",
};

const h3Style: React.CSSProperties = {
  margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)",
};

const thStyle: React.CSSProperties = {
  padding: "8px 10px", textAlign: "left", fontSize: 11,
  color: "var(--table-header-color)", letterSpacing: "0.05em", fontWeight: 600,
};

const tdStyle: React.CSSProperties = {
  padding: "8px 10px", textAlign: "left", fontSize: 13,
};
