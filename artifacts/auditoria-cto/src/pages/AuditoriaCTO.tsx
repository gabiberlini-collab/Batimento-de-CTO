import { useState, useEffect, useCallback } from "react";

interface PortaData {
  porta: string;
  lacre: string;
  codigo: string;
  sn: string;
  erro: boolean;
}

function parseLacres(text: string): PortaData[] {
  const linhas = text.split(/\n/);
  const lista: PortaData[] = [];
  linhas.forEach((l) => {
    const p = l.match(/Porta\s*(\d+)/i);
    if (!p) return;
    const nums = l.match(/\d+/g) || [];
    let lacre = nums[1] || "Sem lacre";
    if (!lacre || lacre === p[1]) lacre = "Sem lacre";
    lista.push({ porta: String(p[1]).padStart(2, "0"), lacre, codigo: "", sn: "", erro: false });
  });
  return lista;
}

function completar(portas: PortaData[], modo: string): PortaData[] {
  let total = modo === "16" ? 16 : 8;
  if (modo === "auto") total = portas.length > 8 ? 16 : 8;
  const mapa: Record<string, PortaData> = {};
  portas.forEach((p) => (mapa[p.porta] = p));
  const lista: PortaData[] = [];
  for (let i = 1; i <= total; i++) {
    const k = String(i).padStart(2, "0");
    lista.push(mapa[k] || { porta: k, lacre: "Sem lacre", codigo: "", sn: "", erro: false });
  }
  return lista;
}

function cruzar(portas: PortaData[], texto: string): PortaData[] {
  const result = portas.map((p) => ({ ...p }));
  const linhas = texto.split("\n");
  linhas.forEach((linha) => {
    const numeros = linha.match(/\d+/g) || [];
    if (numeros.length === 0) return;
    const possiveisLacres = numeros.map((n) => String(Number(n)));
    result.forEach((p) => {
      if (p.lacre === "Sem lacre") return;
      const lacreLimpo = String(Number(p.lacre));
      if (!possiveisLacres.includes(lacreLimpo)) return;
      const snMatch = linha.match(/\b[A-Z]{4}[a-z0-9]+\b/);
      const contratoMatch = numeros.find((n) => n.length >= 6);
      if (snMatch) p.sn = snMatch[0];
      if (contratoMatch) p.codigo = contratoMatch;
    });
  });
  return result;
}

function validar(portas: PortaData[]): PortaData[] {
  return portas.map((p) => ({ ...p, erro: p.lacre === "Sem lacre" || !p.sn }));
}

const STATUS_OPTIONS = ["Verificado Parcial", "Verificado", "CTO Cheia"];

function getStatusStyle(status: string): React.CSSProperties {
  if (status === "Verificado Parcial") return { color: "#F28AB2" };
  if (status === "Verificado")         return { color: "#FFD100" };
  if (status === "CTO Cheia")          return { background: "#BF0A30", color: "#FFFFFF" };
  return { color: "var(--input-color)" };
}

type Theme = "dark" | "light";

interface Props {
  inicialProp?: string;
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAnalise: () => void;
  onNavigateToAjuda: () => void;
  onNavigateToComparador: () => void;
  onLogout: () => void;
}

export default function AuditoriaCTO({ inicialProp = "", theme, toggleTheme, onNavigateToAnalise, onNavigateToAjuda, onNavigateToComparador, onLogout }: Props) {
  const today = new Date().toLocaleDateString("pt-BR");
  const [data, setData]             = useState(today);
  const [inicial, setInicial]       = useState(inicialProp);
  const [ticket, setTicket]         = useState("");
  const [rota, setRota]             = useState("");
  const [slotPon, setSlotPon]       = useState("");
  const [status, setStatus]         = useState("Verificado Parcial");
  const [modo, setModo]             = useState("auto");
  const [lacresText, setLacresText] = useState("");
  const [textoSistema, setTextoSistema] = useState("");
  const [portas, setPortas]         = useState<PortaData[]>([]);
  const [copiado, setCopiado]       = useState(false);

  const processar = useCallback((lacres: string, texto: string, modoVal: string) => {
    let p = parseLacres(lacres);
    p = completar(p, modoVal);
    p = cruzar(p, texto);
    p = validar(p);
    setPortas(p);
  }, []);

  useEffect(() => {
    processar(lacresText, textoSistema, modo);
  }, [lacresText, textoSistema, modo, processar]);

  const erros = portas.filter((p) => p.erro).length;

  function editarPorta(portaNum: string, campo: keyof PortaData, valor: string) {
    setPortas((prev) => prev.map((p) => (p.porta === portaNum ? { ...p, [campo]: valor } : p)));
  }

  async function copiar() {
    const parts = [status, data, inicial, `Ticket: #${ticket}`, rota, slotPon].filter(Boolean);
    const txt = parts.join(" - ");
    try {
      await navigator.clipboard.writeText(txt);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch { /* fallback */ }
  }

  function limpar() {
    setLacresText("");
    setTextoSistema("");
  }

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
      {/* Background blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      <div style={{ maxWidth: 1400, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* Header card */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 15 }}>
            <h1 style={{ fontSize: 18, margin: 0, color: "var(--rosa-claro)", flex: 1 }}>
              🔎 Auditoria CTO
            </h1>
            <button className="btn-outline" onClick={onNavigateToAnalise}>
              📊 Análise de Texto
            </button>
            <button className="btn-outline" onClick={onNavigateToComparador}>
              🔀 Comparador
            </button>
            <button className="btn-outline" onClick={onNavigateToAjuda}>
              📘 Ajuda
            </button>
            <button className="btn-outline" onClick={onLogout}>
              Sair
            </button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="theme-input"
              style={inputStyle}
              value={data}
              onChange={(e) => setData(e.target.value)}
              placeholder="Data"
            />
            <input
              className="theme-input"
              style={inputStyle}
              value={inicial}
              onChange={(e) => setInicial(e.target.value)}
              placeholder="Suas iniciais"
            />
            <input
              className="theme-input"
              style={inputStyle}
              value={ticket}
              onChange={(e) => setTicket(e.target.value)}
              placeholder="#000000"
            />
            <input
              className="theme-input"
              style={{ ...inputStyle, flex: 1, minWidth: 90 }}
              value={rota}
              onChange={(e) => setRota(e.target.value)}
              placeholder="Rota (ex: JFA.11)"
            />
            <input
              className="theme-input"
              style={{ ...inputStyle, width: 90 }}
              value={slotPon}
              onChange={(e) => setSlotPon(e.target.value)}
              placeholder="Slot/PON"
            />
            <select
              className="select-status"
              style={{ ...getStatusStyle(status) }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <select
              className="theme-select"
              style={inputStyle}
              value={modo}
              onChange={(e) => setModo(e.target.value)}
            >
              <option value="auto">Auto</option>
              <option value="8">8</option>
              <option value="16">16</option>
            </select>
            <button onClick={copiar} style={btnStyle} className="btn-gradient">
              {copiado ? "Copiado!" : "Copiar Cabeçalho"}
            </button>
            <button onClick={limpar} style={btnStyle} className="btn-gradient">
              Limpar Tudo
            </button>
          </div>
        </div>

        {/* Textareas */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
          <div style={cardStyle}>
            <h3 style={h3Style}>📥 Lacres</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={lacresText}
              onChange={(e) => setLacresText(e.target.value)}
            />
          </div>
          <div style={cardStyle}>
            <h3 style={h3Style}>📄 Texto do Sistema</h3>
            <textarea
              className="theme-textarea"
              style={textareaStyle}
              value={textoSistema}
              onChange={(e) => setTextoSistema(e.target.value)}
            />
          </div>
        </div>

        {/* Table card */}
        <div style={tableCardStyle}>
          <div style={{ marginBottom: 10, fontSize: 13, fontWeight: "bold", color: erros > 0 ? "#f87171" : "#4ade80" }}>
            {erros > 0 ? "🚨" : "✅"} {erros} porta{erros !== 1 ? "s" : ""} com erro
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>PORTA</th>
                <th style={thStyle}>CÓDIGO</th>
                <th style={thStyle}>LACRE</th>
                <th style={thStyle}>SN</th>
              </tr>
            </thead>
            <tbody>
              {portas.map((p) => (
                <tr
                  key={p.porta}
                  style={{
                    background: p.erro ? "var(--row-error-bg)" : "transparent",
                    borderTop: "1px solid var(--card-border)",
                  }}
                >
                  <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--text-secondary)" }}>
                    {p.porta}
                  </td>
                  <td style={tdStyle}>
                    <input
                      className="cell-input"
                      style={cellInputStyle}
                      value={p.codigo}
                      onChange={(e) => editarPorta(p.porta, "codigo", e.target.value)}
                    />
                  </td>
                  <td style={tdStyle}>
                    <input
                      className="cell-input"
                      style={{
                        ...cellInputStyle,
                        color: p.lacre === "Sem lacre" ? "#f87171" : "var(--input-color)",
                        borderColor: p.lacre === "Sem lacre" ? "#7f1d1d" : "var(--cell-border)",
                      }}
                      value={p.lacre}
                      onChange={(e) => editarPorta(p.porta, "lacre", e.target.value)}
                    />
                  </td>
                  <td style={tdStyle}>
                    <input
                      className="cell-input"
                      style={{
                        ...cellInputStyle,
                        color: !p.sn && p.lacre !== "Sem lacre" ? "#f87171" : "var(--input-color)",
                        borderColor: !p.sn && p.lacre !== "Sem lacre" ? "#7f1d1d" : "var(--cell-border)",
                      }}
                      value={p.sn}
                      onChange={(e) => editarPorta(p.porta, "sn", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
              {portas.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "24px 0", color: "var(--text-muted)", fontSize: 12 }}>
                    Cole os lacres para começar
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  backdropFilter: "blur(12px)",
  border: "1px solid var(--card-border)",
  borderRadius: 20,
  padding: 20,
  marginBottom: 15,
  boxShadow: "0 0 40px var(--header-shadow)",
};

const inputStyle: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 10,
  border: "1px solid var(--input-border)",
  background: "var(--input-bg)",
  color: "var(--input-color)",
  fontSize: 13,
  outline: "none",
  transition: "border-color 0.18s, box-shadow 0.18s",
};

const btnStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
  border: "none",
  padding: "8px 14px",
  borderRadius: 10,
  color: "white",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 500,
  transition: "0.2s",
};

const cardStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  borderRadius: 14,
  padding: 12,
  backdropFilter: "blur(10px)",
  border: "1px solid var(--card-border)",
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  height: 110,
  background: "var(--textarea-bg)",
  border: "1px solid var(--card-border)",
  borderRadius: 10,
  padding: 8,
  color: "var(--input-color)",
  fontSize: 13,
  resize: "none",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.18s, box-shadow 0.18s",
};

const tableCardStyle: React.CSSProperties = {
  marginTop: 15,
  background: "var(--card-bg)",
  borderRadius: 16,
  padding: 15,
  border: "1px solid var(--card-border)",
};

const h3Style: React.CSSProperties = {
  margin: "0 0 8px 0",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--text-primary)",
};

const thStyle: React.CSSProperties = {
  padding: "8px",
  textAlign: "center",
  fontSize: 11,
  color: "var(--table-header-color)",
  letterSpacing: "0.05em",
};

const tdStyle: React.CSSProperties = {
  padding: "6px",
  textAlign: "center",
};

const cellInputStyle: React.CSSProperties = {
  width: "90%",
  background: "var(--cell-bg)",
  border: "1px solid var(--cell-border)",
  borderRadius: 8,
  color: "var(--input-color)",
  padding: 5,
  fontSize: 12,
  textAlign: "center",
  outline: "none",
  transition: "0.2s",
};
