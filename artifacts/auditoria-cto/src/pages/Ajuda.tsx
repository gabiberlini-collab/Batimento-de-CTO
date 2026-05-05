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

      <div style={{ maxWidth: 860, margin: "auto", padding: 24, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h1 style={{ fontSize: 18, margin: 0, color: "var(--rosa-claro)", flex: 1, fontWeight: 700 }}>
              📘 Como usar o sistema
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento de CTO</button>
            <button className="btn-outline" onClick={onNavigateToAnalise}>📊 Clientes Desconectados</button>
            <button className="theme-toggle" onClick={toggleTheme} title="Alternar tema">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Section 1 */}
        <Section title="🔎 1. Batimento de CTO">
          <Steps steps={[
            { n: 1, text: "Cole o texto exportado do sistema UNM no campo \"Texto do Sistema\"." },
            { n: 2, text: "Cole a lista de lacres no campo \"Lacres\" (formato: Porta 1: 12345)." },
            { n: 3, text: "O sistema cruza automaticamente os SNs com os lacres de cada porta." },
            { n: 4, text: "Portas sem lacre ou sem SN ficam destacadas em vermelho — confira manualmente." },
            { n: 5, text: "Preencha Rota, Ticket e Slot/PON, depois clique em \"Copiar Cabeçalho\"." },
            { n: 6, text: "Cole o cabeçalho copiado no sistema de registro." },
          ]} />
          <Tip>Sempre confira se o SN extraído corresponde ao equipamento físico da porta antes de registrar.</Tip>
        </Section>

        {/* Section 2 */}
        <Section title="👥 2. Clientes Desconectados">
          <Steps steps={[
            { n: 1, text: "Cole o output do sistema com os eventos de desconexão no campo de texto." },
            { n: 2, text: "Clique em \"Processar\" — o sistema filtra OFF LINE, LINK LOSS e DYINGGASP." },
            { n: 3, text: "Para cada cliente, clique em \"Adapter\" ou \"NG\":" },
            { n: 4, text: "Adapter: abre a tela de clientes e já copia o nome para o clipboard. Cole no campo de busca." },
            { n: 5, text: "NG: abre a tela de atendimento e copia o nome. Cole no campo de busca." },
            { n: 6, text: "Use \"Abrir todos\" para processar a lista inteira de uma vez." },
          ]} />
          <Tip>O botão Adapter é o preferencial. Use NG apenas quando o Adapter não localizar o cliente.</Tip>
        </Section>

        {/* Section 3 */}
        <Section title="💡 3. Dicas gerais">
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
            <li>Sempre confira o SN extraído antes de registrar o batimento.</li>
            <li>Portas sem lacre devem ser registradas como "Sem lacre" e sinalizadas no ticket.</li>
            <li>Verifique se o número do ticket está correto antes de copiar o cabeçalho.</li>
            <li>Use o modo escuro para reduzir cansaço visual em turnos longos.</li>
            <li>O nome copiado pelo sistema já vem limpo (sem números, sem dados técnicos).</li>
            <li>Em caso de dúvida, compare o SN da tabela com o etiquetado na CTO física.</li>
          </ul>
        </Section>

        {/* Cabeçalho format */}
        <Section title="📋 4. Formato do cabeçalho">
          <div style={{
            background: "var(--cell-bg)",
            border: "1px solid var(--card-border)",
            borderRadius: 10,
            padding: "12px 16px",
            fontFamily: "monospace",
            fontSize: 13,
            color: "var(--rosa-claro)",
            marginBottom: 10,
          }}>
            Verificado Parcial - 05/05/2026 - GB - Ticket: #598123 - JFA.11 - 1/7
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={thStyle}>Campo</th>
                <th style={thStyle}>Descrição</th>
                <th style={thStyle}>Exemplo</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Status", "Resultado da verificação", "Verificado Parcial"],
                ["Data", "Data atual (automática)", "05/05/2026"],
                ["Inicial", "Suas iniciais de login", "GB"],
                ["Ticket", "Número do chamado (só o número)", "598123"],
                ["Rota", "Identificação da rota/CTO", "JFA.11"],
                ["Slot/PON", "Slot e PON da OLT", "1/7"],
              ].map(([campo, desc, ex], i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--card-border)", background: i % 2 === 0 ? "transparent" : "var(--input-bg)" }}>
                  <td style={tdStyle}><strong style={{ color: "var(--rosa-claro)" }}>{campo}</strong></td>
                  <td style={tdStyle}>{desc}</td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", color: "var(--amarelo)" }}>{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "var(--card-bg)",
      border: "1px solid var(--card-border)",
      borderRadius: 14,
      padding: 20,
      marginBottom: 14,
      backdropFilter: "blur(10px)",
    }}>
      <h2 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{title}</h2>
      {children}
    </div>
  );
}

function Steps({ steps }: { steps: { n: number; text: string }[] }) {
  return (
    <ol style={{ margin: "0 0 12px", paddingLeft: 0, listStyle: "none" }}>
      {steps.map((s) => (
        <li key={s.n} style={{ display: "flex", gap: 12, marginBottom: 8, alignItems: "flex-start" }}>
          <span style={{
            minWidth: 24, height: 24, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--rosa-vero), var(--bordo))",
            color: "white", fontSize: 11, fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, marginTop: 1,
          }}>{s.n}</span>
          <span style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      padding: "8px 14px",
      borderRadius: 8,
      background: "rgba(229,0,110,0.08)",
      border: "1px solid rgba(229,0,110,0.2)",
      color: "var(--rosa-claro)",
      fontSize: 12,
      marginTop: 4,
    }}>
      💡 {children}
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  background: "var(--card-bg)",
  borderRadius: 20,
  padding: 20,
  marginBottom: 16,
  boxShadow: "0 0 40px var(--header-shadow)",
  backdropFilter: "blur(12px)",
  border: "1px solid var(--card-border)",
};

const thStyle: React.CSSProperties = {
  padding: "8px 10px", textAlign: "left", fontSize: 11,
  color: "var(--table-header-color)", letterSpacing: "0.05em", fontWeight: 600,
};

const tdStyle: React.CSSProperties = {
  padding: "8px 10px", textAlign: "left", fontSize: 13,
};
