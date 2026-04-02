import { useState, useEffect, useCallback, useRef } from "react";

interface PortaData {
  porta: string;
  lacre: string;
  codigo: string;
  sn: string;
  erro: boolean;
  duplicado: boolean;
}

function parseLacres(text: string): PortaData[] {
  const mapa = new Map<number, PortaData>();
  const linhas = text.split(/\n|\r/);

  linhas.forEach((l) => {
    const porta = l.match(/Porta\s*(\d+)/i);
    if (!porta) return;

    const num = Number(porta[1]);
    const nums = l.match(/\d+/g) || [];

    let lacre = "Sem lacre";
    if (nums.length > 1) {
      lacre = nums.find((n) => n !== String(num)) || "Sem lacre";
    }

    mapa.set(num, {
      porta: String(num).padStart(2, "0"),
      lacre,
      codigo: "",
      sn: "",
      erro: false,
      duplicado: false,
    });
  });

  return Array.from(mapa.values());
}

function completarPortas(portas: PortaData[], modo: string): PortaData[] {
  let total = 8;
  if (modo === "16") total = 16;
  else if (modo === "auto") total = portas.length > 8 ? 16 : 8;

  const mapa: Record<string, PortaData> = {};
  portas.forEach((p) => (mapa[p.porta] = p));

  const lista: PortaData[] = [];
  for (let i = 1; i <= total; i++) {
    const key = String(i).padStart(2, "0");
    if (mapa[key]) lista.push(mapa[key]);
    else
      lista.push({
        porta: key,
        lacre: "Sem lacre",
        codigo: "",
        sn: "",
        erro: false,
        duplicado: false,
      });
  }
  return lista;
}

function cruzarTexto(portas: PortaData[], texto: string): PortaData[] {
  const normal = texto.replace(/\s+/g, " ");
  const contratos = normal.match(/\d{6,}/g) || [];
  const sns = normal.match(/[A-Z]{4}[a-z0-9]+/g) || [];
  const nums = normal.match(/\d+/g) || [];

  return portas.map((p) => {
    if (p.lacre === "Sem lacre") return p;

    const match = nums.find(
      (n) => n.includes(p.lacre) || p.lacre.includes(n)
    );

    if (match) {
      return {
        ...p,
        codigo: contratos.find((c) => c !== match) || "",
        sn: sns[0] || "",
      };
    }
    return p;
  });
}

function validar(portas: PortaData[]): PortaData[] {
  const count: Record<string, number> = {};
  portas.forEach((p) => {
    if (p.lacre !== "Sem lacre") {
      count[p.lacre] = (count[p.lacre] || 0) + 1;
    }
  });

  return portas.map((p) => ({
    ...p,
    erro:
      p.lacre === "Sem lacre" ||
      !p.sn ||
      (count[p.lacre] > 1),
    duplicado: count[p.lacre] > 1,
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

  const portasRef = useRef<PortaData[]>([]);
  portasRef.current = portas;

  const processar = useCallback(
    (lacres: string, texto: string, modoVal: string) => {
      let p = parseLacres(lacres);
      p = completarPortas(p, modoVal);
      p = cruzarTexto(p, texto);
      p = validar(p);
      setPortas(p);
    },
    []
  );

  useEffect(() => {
    processar(lacresText, textoSistema, modo);
  }, [lacresText, textoSistema, modo, processar]);

  const erros = portas.filter((p) => p.erro).length;

  function editarPorta(
    portaNum: string,
    campo: keyof PortaData,
    valor: string
  ) {
    setPortas((prev) =>
      prev.map((p) =>
        p.porta === portaNum ? { ...p, [campo]: valor } : p
      )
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
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] to-[#1a1a2e] text-gray-200 font-sans">
      <div className="p-4">
        {/* Header controls */}
        <div className="flex flex-wrap gap-2 items-center mb-4">
          <input
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm w-28"
            value={data}
            onChange={(e) => setData(e.target.value)}
            placeholder="Data"
          />
          <input
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm w-20"
            value={inicial}
            onChange={(e) => setInicial(e.target.value)}
            placeholder="Inicial"
          />
          <input
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm w-24"
            value={ticket}
            onChange={(e) => setTicket(e.target.value)}
            placeholder="Ticket"
          />
          <input
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm flex-1 min-w-[100px]"
            value={rota}
            onChange={(e) => setRota(e.target.value)}
            placeholder="Rota"
          />
          <select
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
            value={modo}
            onChange={(e) => setModo(e.target.value)}
          >
            <option value="auto">Auto</option>
            <option value="8">8 portas</option>
            <option value="16">16 portas</option>
          </select>
          <button
            onClick={copiar}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {copiado ? "Copiado!" : "Copiar"}
          </button>
          <button
            onClick={limpar}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 active:bg-gray-800 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Limpar
          </button>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_2fr] gap-4">
          {/* Lacres textarea */}
          <textarea
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm resize-none h-40"
            placeholder="Lacres"
            value={lacresText}
            onChange={(e) => setLacresText(e.target.value)}
          />

          {/* Texto sistema textarea */}
          <textarea
            className="bg-[#111] text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 text-sm resize-none h-40"
            placeholder="Texto sistema"
            value={textoSistema}
            onChange={(e) => setTextoSistema(e.target.value)}
          />

          {/* Table area */}
          <div>
            {/* Error counter */}
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`text-lg font-bold ${
                  erros > 0 ? "text-red-400" : "text-green-400"
                }`}
              >
                {erros > 0 ? "🚨" : "✅"} {erros} porta{erros !== 1 ? "s" : ""}{" "}
                {erros > 0 ? "com erro" : "sem erros"}
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#111] text-gray-400 text-xs uppercase tracking-wider">
                    <th className="px-3 py-2 text-center">Porta</th>
                    <th className="px-3 py-2 text-center">Código</th>
                    <th className="px-3 py-2 text-center">Lacre</th>
                    <th className="px-3 py-2 text-center">SN</th>
                  </tr>
                </thead>
                <tbody>
                  {portas.map((p) => (
                    <tr
                      key={p.porta}
                      className={[
                        "border-t border-gray-800 transition-colors",
                        p.duplicado
                          ? "border border-orange-500 bg-orange-900/20"
                          : p.erro
                          ? "bg-red-900/25"
                          : "hover:bg-white/5",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <td className="px-3 py-1 text-center font-mono text-gray-300 w-12">
                        {p.porta}
                      </td>
                      <td className="px-2 py-1">
                        <input
                          className="w-full bg-black/40 border border-gray-700 rounded px-2 py-0.5 text-center text-white text-xs focus:outline-none focus:border-blue-500"
                          value={p.codigo}
                          onChange={(e) =>
                            editarPorta(p.porta, "codigo", e.target.value)
                          }
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          className={`w-full bg-black/40 border rounded px-2 py-0.5 text-center text-xs focus:outline-none focus:border-blue-500 ${
                            p.lacre === "Sem lacre"
                              ? "border-red-700 text-red-400"
                              : "border-gray-700 text-white"
                          }`}
                          value={p.lacre}
                          onChange={(e) =>
                            editarPorta(p.porta, "lacre", e.target.value)
                          }
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          className={`w-full bg-black/40 border rounded px-2 py-0.5 text-center text-xs focus:outline-none focus:border-blue-500 ${
                            !p.sn && p.lacre !== "Sem lacre"
                              ? "border-red-700 text-red-400"
                              : "border-gray-700 text-white"
                          }`}
                          value={p.sn}
                          onChange={(e) =>
                            editarPorta(p.porta, "sn", e.target.value)
                          }
                        />
                      </td>
                    </tr>
                  ))}
                  {portas.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-gray-500 text-xs"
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
      </div>
    </div>
  );
}
