type Theme = "dark" | "light";

interface Props {
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAuditoria: () => void;
  onNavigateToAnalise: () => void;
}

export default function Ajuda({ theme, toggleTheme, onNavigateToAuditoria, onNavigateToAnalise }: Props) {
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

      <div style={{ maxWidth: 780, margin: "auto", padding: 24, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ fontSize: 17, margin: 0, color: "var(--azul-claro)", flex: 1, fontWeight: 700 }}>
              📘 Ajuda
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento</button>
            <button className="btn-outline" onClick={onNavigateToAnalise}>👥 Desconectados</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Batimento */}
        <Block title="🔎 Batimento de CTO">
          <Steps items={[
            "Colar texto do sistema (UNM) no campo Texto",
            "Preencher lacres por porta",
            "Preencher Ticket, Rota e Slot/PON",
            "Copiar cabeçalho gerado automaticamente",
          ]} />
          <Mono>Verificado Parcial - 05/05/2026 - GB - Ticket: #598123 - JFA.11 - 1/7</Mono>
        </Block>

        {/* Desconectados */}
        <Block title="👥 Clientes Desconectados">
          <Steps items={[
            "Colar texto do sistema no campo",
            "Clicar em Processar",
            "Clicar em Buscar na linha do cliente",
            "Colar o nome copiado no sistema aberto",
          ]} />
          <Note>Regional definida na tela inicial — MG usa Adapter, outras usam NG.</Note>
        </Block>

        {/* Comparador */}
        <Block title="🔀 Comparador de Texto">
          <Steps items={[
            "Colar texto original no campo esquerdo",
            "Colar texto atualizado no campo direito",
            "Clicar em Comparar",
            "Ver linhas REMOVIDAS e ADICIONADAS por número de linha",
          ]} />
        </Block>

        {/* Cabeçalho */}
        <Block title="📋 Campos do cabeçalho">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={thStyle}>Campo</th>
                <th style={thStyle}>Valor</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Status", "Verificado / Verificado Parcial / CTO Cheia"],
                ["Data", "Automática (hoje)"],
                ["Inicial", "Suas letras de login"],
                ["Ticket", "Apenas o número, sem #"],
                ["Rota", "Identificação da CTO (ex: JFA.11)"],
                ["Slot/PON", "Slot e PON da OLT (ex: 1/7)"],
              ].map(([campo, valor], i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--card-border)", background: i % 2 === 0 ? "transparent" : "rgba(0,0,0,0.12)" }}>
                  <td style={{ ...tdStyle, fontWeight: 600, color: "var(--azul-claro)", whiteSpace: "nowrap" }}>{campo}</td>
                  <td style={tdStyle}>{valor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>

      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "var(--card-bg)",
      border: "1px solid var(--card-border)",
      borderRadius: 14,
      padding: "18px 20px",
      marginBottom: 14,
      backdropFilter: "blur(10px)",
    }}>
      <h2 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{title}</h2>
      {children}
    </div>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol style={{ margin: "0 0 10px", paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 7 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{
            minWidth: 22, height: 22, borderRadius: "50%",
            background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
            color: "white", fontSize: 11, fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, marginTop: 1,
          }}>{i + 1}</span>
          <span style={{ color: "var(--text-secondary)", lineHeight: 1.5 }}>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function Mono({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: "var(--cell-bg)",
      border: "1px solid var(--card-border)",
      borderRadius: 8,
      padding: "10px 14px",
      fontFamily: "monospace",
      fontSize: 12,
      color: "var(--azul-claro)",
      marginTop: 4,
    }}>
      {children}
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "7px 12px", borderRadius: 7,
      background: "rgba(37,99,235,0.08)",
      border: "1px solid rgba(37,99,235,0.2)",
      color: "var(--azul-claro)",
      fontSize: 12, marginTop: 4,
    }}>
      ℹ️ {children}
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

const thStyle: React.CSSProperties = {
  padding: "7px 10px", textAlign: "left", fontSize: 11,
  color: "var(--table-header-color)", letterSpacing: "0.05em", fontWeight: 600,
};

const tdStyle: React.CSSProperties = {
  padding: "7px 10px", textAlign: "left", fontSize: 13,
};
