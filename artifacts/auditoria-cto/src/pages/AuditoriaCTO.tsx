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

    lista.push({
      porta: String(p[1]).padStart(2, "0"),
      lacre,
      codigo: "",
      sn: "",
      erro: false,
    });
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
    lista.push(
      mapa[k] || { porta: k, lacre: "Sem lacre", codigo: "", sn: "", erro: false }
    );
  }
  return lista;
}

function cruzar(portas: PortaData[], texto: string): PortaData[] {
  const result = portas.map((p) => ({ ...p }));
  const linhas = texto.split("\n");

  linhas.forEach((linha) => {
    const partes = linha.trim().split(/\s+/);

    if (partes.length < 5) return;

    const numeros = linha.match(/\d+/g) || [];
    if (numeros.length === 0) return;

    let lacreLinha = numeros.find((n) => n.length <= 8);
    if (!lacreLinha) return;

    lacreLinha = String(Number(lacreLinha));

    const portaObj = result.find((p) => {
      if (p.lacre === "Sem lacre") return false;
      return String(Number(p.lacre)) === lacreLinha;
    });

    if (!portaObj) return;

    let sn = "";
    for (let i = 0; i < partes.length; i++) {
      const atual = partes[i];
      const proximo = partes[i + 1];

      if (atual.match(/^\d{1,3}$/) && proximo) {
        if (
          proximo.match(/^[A-Z]{4}[a-z0-9]+$/i) &&
          !proximo.includes("_") &&
          !proximo.includes("-")
        ) {
          sn = proximo;
          break;
        }
      }
    }

    const contrato = numeros.find((n) => n.length >= 6);

    portaObj.codigo = contrato || "";
    portaObj.sn = sn;
  });

  return result;
}

function validar(portas: PortaData[]): PortaData[] {
  return portas.map((p) => ({
    ...p,
    erro: p.lacre === "Sem lacre" || !p.sn,
  }));
}

export default function AuditoriaCTO() {
  const today = new Date().toLocaleDateString("pt-BR");
  const [data, setData] = useState(today);
  const [inicial, setInicial] = useState("");
  const [ticket, setTicket] = useState("");
  const [rota, setRota] = useState("");
  const [modo, setModo] = useState("auto");
  const [lacresText, setLacresText] = useState("");
  const [textoSistema, setTextoSistema] = useState("");
  const [portas, setPortas] = useState<PortaData[]>([]);
  const [copiado, setCopiado] = useState(false);

  const processar = useCallback(
    (lacres: string, texto: string, modoVal: string) => {
      let p = parseLacres(lacres);
      p = completar(p, modoVal);
      p = cruzar(p, texto);
      p = validar(p);
      setPortas(p);
    },
    []
  );

  useEffect(() => {
    processar(lacresText, textoSistema, modo);
  }, [lacresText, textoSistema, modo, processar]);

  const erros = portas.filter((p) => p.erro).length;

  function editarPorta(portaNum: string, campo: keyof PortaData, valor: string) {
    setPortas((prev) =>
      prev.map((p) => (p.porta === portaNum ? { ...p, [campo]: valor } : p))
    );
  }

  async function copiar() {
    const txt = `Verificada - ${data} - ${inicial} - Ticket: #${ticket} - ${rota}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // fallback
    }
  }

  function limpar() {
    setLacresText("");
    setTextoSistema("");
  }

  return (
    <div
      className="min-h-screen text-gray-200"
      style={{
        fontFamily: "'Segoe UI', sans-serif",
        background: "linear-gradient(135deg, #0f0f1a, #1a1a2e)",
      }}
    >
      <div style={{ maxWidth: 1400, margin: "auto", padding: 20 }}>

        {/* Header controls */}
        <div className="flex flex-wrap gap-2 items-center mb-4">
          <input
            style={inputStyle}
            value={data}
            onChange={(e) => setData(e.target.value)}
            placeholder="Data"
          />
          <input
            style={inputStyle}
            value={inicial}
            onChange={(e) => setInicial(e.target.value)}
            placeholder="Inicial"
          />
          <input
            style={inputStyle}
            value={ticket}
            onChange={(e) => setTicket(e.target.value)}
            placeholder="Ticket"
          />
          <input
            style={{ ...inputStyle, flex: 1, minWidth: 100 }}
            value={rota}
            onChange={(e) => setRota(e.target.value)}
            placeholder="Rota"
          />
          <select
            style={inputStyle}
            value={modo}
            onChange={(e) => setModo(e.target.value)}
          >
            <option value="auto">Auto</option>
            <option value="8">8</option>
            <option value="16">16</option>
          </select>
          <button onClick={copiar} style={btnStyle}>
            {copiado ? "Copiado!" : "Copiar"}
          </button>
          <button onClick={limpar} style={btnStyle}>
            Limpar
          </button>
        </div>

        {/* Lacres section */}
        <div style={{ marginBottom: 15 }}>
          <h3 style={h3Style}>📥 Lacres</h3>
          <textarea
            style={textareaStyle}
            value={lacresText}
            onChange={(e) => setLacresText(e.target.value)}
          />
        </div>

        {/* Texto sistema section */}
        <div style={{ marginBottom: 15 }}>
          <h3 style={h3Style}>📄 Texto do Sistema</h3>
          <textarea
            style={textareaStyle}
            value={textoSistema}
            onChange={(e) => setTextoSistema(e.target.value)}
          />
        </div>

        {/* Table card */}
        <div style={tableCardStyle}>
          <h3 style={{ ...h3Style, color: erros > 0 ? "#f87171" : "#4ade80" }}>
            {erros > 0 ? "🚨" : "✅"} {erros} porta{erros !== 1 ? "s" : ""} com erro
          </h3>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ color: "#9ca3af", fontSize: 12 }}>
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
                    background: p.erro ? "rgba(255,0,0,0.15)" : "transparent",
                    borderTop: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <td style={{ ...tdStyle, fontFamily: "monospace", color: "#d1d5db" }}>
                    {p.porta}
                  </td>
                  <td style={tdStyle}>
                    <input
                      style={cellInputStyle}
                      value={p.codigo}
                      onChange={(e) => editarPorta(p.porta, "codigo", e.target.value)}
                    />
                  </td>
                  <td style={tdStyle}>
                    <input
                      style={{
                        ...cellInputStyle,
                        color: p.lacre === "Sem lacre" ? "#f87171" : "white",
                        borderColor: p.lacre === "Sem lacre" ? "#7f1d1d" : "#333",
                      }}
                      value={p.lacre}
                      onChange={(e) => editarPorta(p.porta, "lacre", e.target.value)}
                    />
                  </td>
                  <td style={tdStyle}>
                    <input
                      style={{
                        ...cellInputStyle,
                        color: !p.sn && p.lacre !== "Sem lacre" ? "#f87171" : "white",
                        borderColor:
                          !p.sn && p.lacre !== "Sem lacre" ? "#7f1d1d" : "#333",
                      }}
                      value={p.sn}
                      onChange={(e) => editarPorta(p.porta, "sn", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
              {portas.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: "center", padding: "24px 0", color: "#6b7280", fontSize: 12 }}
                  >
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

const inputStyle: React.CSSProperties = {
  padding: "10px",
  borderRadius: 10,
  border: "1px solid #333",
  background: "#111827",
  color: "white",
  fontSize: 14,
  outline: "none",
};

const btnStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
  border: "none",
  padding: "10px 15px",
  borderRadius: 10,
  color: "white",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 500,
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  height: 120,
  background: "#0b0f1a",
  border: "1px solid #333",
  borderRadius: 12,
  padding: 10,
  color: "white",
  fontSize: 13,
  resize: "none",
  outline: "none",
  boxSizing: "border-box",
};

const tableCardStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)",
  borderRadius: 16,
  padding: 10,
};

const h3Style: React.CSSProperties = {
  margin: "5px 0",
  fontSize: 15,
  fontWeight: 600,
};

const thStyle: React.CSSProperties = {
  padding: "8px",
  textAlign: "center",
  letterSpacing: "0.05em",
};

const tdStyle: React.CSSProperties = {
  padding: "6px",
  textAlign: "center",
};

const cellInputStyle: React.CSSProperties = {
  width: "90%",
  background: "#020617",
  border: "1px solid #333",
  borderRadius: 8,
  color: "white",
  padding: 5,
  fontSize: 12,
  textAlign: "center",
  outline: "none",
};
