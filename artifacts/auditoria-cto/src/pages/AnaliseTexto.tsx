import { useState } from "react";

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
  nome: string;
  numero: string;
}

const STATUSES = ["OFF LINE", "LINK LOSS", "DYINGGASP"];

function extractCTO(line: string, status: string): string {
  const upper = line.toUpperCase();
  const idx = upper.indexOf(status.toUpperCase());
  if (idx === -1) return "";
  const after = line.slice(idx + status.length).trim();
  const firstWord = after.split(/\s+/)[0] || "";
  const parts = firstWord.split("-");
  return parts.length > 3 ? parts.slice(0, 3).join("-") : firstWord;
}

function extrairNome(linha: string): string {
  if (!linha) return "";
  const partes = linha.split("-");
  let nomeParte = partes.slice(3).join("-");
  nomeParte = nomeParte.split("/")[0];
  return nomeParte
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extrairNumero(linha: string): string {
  if (!linha) return "";
  const match = linha.match(/\/\s*(\d+)/);
  return match ? match[1] : "";
}

function buscarCliente(numero: string) {
  if (!numero) return;
  window.open(
    `https://adapter.veronet.com.br/adapter/#/comercial/clientes/${numero}/gerenciar_conexoes`,
    "_blank"
  );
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
    const nome = extrairNome(line);
    const numero = extrairNumero(line);
    results.push({ status: foundStatus, cto, contrato, sn, nome, numero });
  }
  return results;
}

export default function AnaliseTexto({ theme, toggleTheme, onNavigateToAuditoria }: Props) {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<ResultItem[] | null>(null);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  function processar() { setResultados(processarTexto(texto)); }
  function limpar() { setTexto(""); setResultados(null); }

  function abrirTodos() {
    if (!resultados) return;
    const comNumero = resultados.filter(r => r.numero);
    if (!comNumero.length) return;
    comNumero.forEach(r => buscarCliente(r.numero));
    showToast(`✓ ${comNumero.length} cliente(s) abertos no Adapter`);
  }

  const statusColor = (s: string) => {
    if (s === "LINK LOSS") return "#F28AB2";
    if (s === "OFF LINE")  return "#F58220";
    if (s === "DYINGGASP") return "#FFD100";
    return "var(--text-primary)";
  };

  const comNumero = resultados?.filter(r => r.numero) ?? [];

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

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
          color: "white", padding: "10px 22px", borderRadius: 12,
          fontSize: 13, fontWeight: 600, zIndex: 9999,
          boxShadow: "0 4px 20px rgba(229,0,110,0.4)",
          animation: "fadeIn 0.25s ease",
          whiteSpace: "nowrap",
        }}>
          {toast}
        </div>
      )}

      <div style={{ maxWidth: 1300, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <h1 style={{ fontSize: 18, margin: 0, color: "var(--rosa-claro)", flex: 1, fontWeight: 700 }}>
              👥 Clientes Desconectados
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento de CTO</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
            Filtra{" "}
            <strong style={{ color: "#F28AB2" }}>LINK LOSS</strong>,{" "}
            <strong style={{ color: "#F58220" }}>OFF LINE</strong> e{" "}
            <strong style={{ color: "#FFD100" }}>DYINGGASP</strong>{" "}
            — extrai o nome e abre direto no{" "}
            <strong style={{ color: "#3b82f6" }}>Adapter</strong> com 1 clique.
          </p>
        </div>

        {/* Textarea */}
        <div style={cardStyle}>
          <h3 style={h3Style}>📄 Cole o texto do sistema</h3>
          <textarea
            className="theme-textarea"
            style={textareaStyle}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={"Cole aqui o output do sistema...\nEx: LINK LOSS JF07-0124-3-ANA_FATIMA_RODRIGUES_/_593262"}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button className="btn-gradient" onClick={processar} style={btnBase}>
              ⚡ Processar
            </button>
            <button
              className="btn-gradient"
              onClick={limpar}
              style={{ ...btnBase, background: "linear-gradient(135deg, #374151, #1f2937)" }}
            >
              Limpar
            </button>
          </div>
        </div>

        {/* Results */}
        {resultados !== null && (
          <div className="fade-in" style={{ ...cardStyle, marginTop: 15 }}>

            {/* Summary + global action */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: resultados.length > 0 ? "#4ade80" : "var(--text-muted)", flex: 1 }}>
                {resultados.length > 0
                  ? `✅ ${resultados.length} cliente${resultados.length !== 1 ? "s" : ""} encontrado${resultados.length !== 1 ? "s" : ""}`
                  : "Nenhuma ocorrência encontrada"}
              </div>
              {comNumero.length > 0 && (
                <button
                  className="btn-adapter"
                  onClick={abrirTodos}
                  style={btnAdapterStyle}
                >
                  🔍 Abrir todos no Adapter
                </button>
              )}
            </div>

            {resultados.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>STATUS</th>
                      <th style={thStyle}>CTO</th>
                      <th style={thStyle}>NOME</th>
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
                        <td style={{ ...tdStyle, color: "var(--text-primary)", fontWeight: 500, maxWidth: 220 }}>
                          {r.nome ? (
                            <span title={r.nome} style={{
                              display: "block",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}>
                              {r.nome}
                            </span>
                          ) : <Em />}
                        </td>
                        <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--text-primary)" }}>
                          {r.contrato || <Em />}
                        </td>
                        <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--amarelo)", fontWeight: 500 }}>
                          {r.sn || <Em />}
                        </td>
                        <td style={tdStyle}>
                          <button
                            className="btn-adapter"
                            onClick={() => buscarCliente(r.numero)}
                            disabled={!r.numero}
                            style={{ ...btnAdapterStyle, padding: "5px 13px", fontSize: 12, opacity: r.numero ? 1 : 0.35 }}
                          >
                            🔍 Abrir Cliente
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

const btnBase: React.CSSProperties = {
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

const btnAdapterStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "7px 16px",
  borderRadius: 10,
  color: "white",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  transition: "transform 0.18s, box-shadow 0.18s",
  whiteSpace: "nowrap",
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
