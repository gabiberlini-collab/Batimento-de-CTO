import { useState, useMemo, useRef, useCallback } from "react";

type Theme = "dark" | "light";

interface Props {
  theme: Theme;
  toggleTheme: () => void;
  onNavigateToAuditoria: () => void;
  onNavigateToAnalise: () => void;
  onNavigateToAjuda: () => void;
}

/* ════════════════════════════════════════
   CTO LINE PARSER
   ════════════════════════════════════════ */

interface CTOLine {
  porta?: string;
  onu?: string;
  status?: string;
  sinal?: string;
  cliente?: string;
  raw: string;
}

function parseCTOLine(line: string): CTOLine {
  const t = line.trim();
  // Format: <porta> <ONU_ID> <status> <sinal> <cliente>
  const m = t.match(/^(\d+)\s+([A-Z0-9]{6,16})\s+(\S+)\s+(\S+)\s+(.+)$/);
  if (m) return { porta: m[1], onu: m[2], status: m[3], sinal: m[4], cliente: m[5].trim(), raw: line };
  return { raw: line };
}

/* ════════════════════════════════════════
   LCS-BASED DIFF ENGINE
   ════════════════════════════════════════ */

type DiffType = "equal" | "removed" | "added" | "moved";

interface DiffItem {
  type: DiffType;
  line: string;
  lineA?: number;   // 1-based line number in text A
  lineB?: number;   // 1-based line number in text B
  parsed: CTOLine;
}

function computeLCS(a: string[], b: string[]): number[][] {
  const m = a.length, n = b.length;
  // For very large inputs cap to avoid O(m*n) freeze
  if (m > 3000 || n > 3000) return [];
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
  return dp;
}

function backtrack(dp: number[][], a: string[], b: string[]): Array<{ type: "equal" | "removed" | "added"; text: string; ia: number; ib: number }> {
  const result: Array<{ type: "equal" | "removed" | "added"; text: string; ia: number; ib: number }> = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      result.push({ type: "equal", text: a[i], ia: i, ib: j });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "removed", text: a[i], ia: i, ib: -1 });
      i++;
    } else {
      result.push({ type: "added", text: b[j], ia: -1, ib: j });
      j++;
    }
  }
  while (i < a.length) { result.push({ type: "removed", text: a[i], ia: i, ib: -1 }); i++; }
  while (j < b.length) { result.push({ type: "added", text: b[j], ia: -1, ib: j }); j++; }
  return result;
}

function diffTexts(textA: string, textB: string): DiffItem[] {
  const linesA = textA.split("\n").map(l => l.trimEnd());
  const linesB = textB.split("\n").map(l => l.trimEnd());

  if (linesA.length === 0 && linesB.length === 0) return [];

  const dp = computeLCS(linesA, linesB);
  const raw = dp.length > 0
    ? backtrack(dp, linesA, linesB)
    : linesA.map((t, i) => ({ type: "removed" as const, text: t, ia: i, ib: -1 }))
        .concat(linesB.map((t, i) => ({ type: "added" as const, text: t, ia: -1, ib: i })));

  // Detect moved lines: same trimmed content appears as both removed+added
  const removedSet = new Map<string, number[]>();
  const addedSet   = new Map<string, number[]>();
  raw.forEach((r, idx) => {
    const key = r.text.trim();
    if (!key) return;
    if (r.type === "removed") { if (!removedSet.has(key)) removedSet.set(key, []); removedSet.get(key)!.push(idx); }
    if (r.type === "added")   { if (!addedSet.has(key)) addedSet.set(key, []);   addedSet.get(key)!.push(idx); }
  });

  const movedIdx = new Set<number>();
  removedSet.forEach((rIdxs, key) => {
    if (addedSet.has(key)) {
      const aIdxs = addedSet.get(key)!;
      const count = Math.min(rIdxs.length, aIdxs.length);
      for (let k = 0; k < count; k++) {
        movedIdx.add(rIdxs[k]);
        movedIdx.add(aIdxs[k]);
      }
    }
  });

  // Build line counters
  let lineA = 0, lineB = 0;
  return raw.map((r, idx) => {
    let la: number | undefined, lb: number | undefined;
    if (r.type === "equal" || r.type === "removed") { la = ++lineA; }
    if (r.type === "equal" || r.type === "added")   { lb = ++lineB; }

    const type: DiffType = movedIdx.has(idx)
      ? "moved"
      : r.type === "equal" ? "equal" : r.type;

    return { type, line: r.text, lineA: la, lineB: lb, parsed: parseCTOLine(r.text) };
  });
}

/* ════════════════════════════════════════
   CONTEXT GROUPING
   ════════════════════════════════════════ */

const CONTEXT = 3;

interface ContextBlock {
  items: (DiffItem & { globalIdx: number })[];
  isCollapsed: boolean;
  count: number;
}

type Block = { kind: "diff"; items: (DiffItem & { globalIdx: number })[] }
           | { kind: "context"; items: (DiffItem & { globalIdx: number })[]; id: string };

function buildBlocks(items: DiffItem[]): Block[] {
  if (!items.length) return [];

  const tagged = items.map((item, i) => ({ ...item, globalIdx: i }));

  // Find diff indices
  const diffIndices = new Set(tagged.filter(x => x.type !== "equal").map(x => x.globalIdx));

  // Expand context
  const show = new Set<number>();
  diffIndices.forEach(idx => {
    for (let k = idx - CONTEXT; k <= idx + CONTEXT; k++) {
      if (k >= 0 && k < tagged.length) show.add(k);
    }
  });

  const blocks: Block[] = [];
  let i = 0;
  while (i < tagged.length) {
    if (show.has(i)) {
      // collect consecutive shown items
      const chunk: typeof tagged = [];
      while (i < tagged.length && show.has(i)) chunk.push(tagged[i++]);
      // split into equal and non-equal sub-blocks
      let j = 0;
      while (j < chunk.length) {
        const item = chunk[j];
        if (item.type !== "equal") {
          const diff: typeof tagged = [];
          while (j < chunk.length && chunk[j].type !== "equal") diff.push(chunk[j++]);
          blocks.push({ kind: "diff", items: diff });
        } else {
          const eq: typeof tagged = [];
          while (j < chunk.length && chunk[j].type === "equal") eq.push(chunk[j++]);
          blocks.push({ kind: "diff", items: eq }); // context equal lines shown as-is
        }
      }
    } else {
      // collapsed
      const collapsed: typeof tagged = [];
      while (i < tagged.length && !show.has(i)) collapsed.push(tagged[i++]);
      blocks.push({ kind: "context", items: collapsed, id: `ctx-${collapsed[0].globalIdx}` });
    }
  }
  return blocks;
}

/* ════════════════════════════════════════
   SUMMARY
   ════════════════════════════════════════ */

interface Summary {
  removed: number;
  added: number;
  moved: number;
  equal: number;
  total: number;
}

function buildSummary(items: DiffItem[]): Summary {
  const removed = items.filter(x => x.type === "removed").length;
  const added   = items.filter(x => x.type === "added").length;
  const moved   = items.filter(x => x.type === "moved").length / 2; // pairs
  const equal   = items.filter(x => x.type === "equal").length;
  return { removed, added, moved: Math.round(moved), equal, total: items.length };
}

/* ════════════════════════════════════════
   COMPONENT
   ════════════════════════════════════════ */

export default function Comparador({ theme, toggleTheme, onNavigateToAuditoria, onNavigateToAnalise, onNavigateToAjuda }: Props) {
  const [textoA, setTextoA] = useState("");
  const [textoB, setTextoB] = useState("");
  const [diffItems, setDiffItems] = useState<DiffItem[] | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState({ search: "", type: "all" as "all" | "removed" | "added" | "moved" });
  const [diffIdx, setDiffIdx] = useState(0);
  const diffRefs = useRef<(HTMLDivElement | null)[]>([]);

  function handleCompare() {
    const result = diffTexts(textoA, textoB);
    setDiffItems(result);
    setExpanded(new Set());
    setShowAll(false);
    setDiffIdx(0);
    diffRefs.current = [];
  }

  function limpar() {
    setTextoA(""); setTextoB("");
    setDiffItems(null); setExpanded(new Set());
    setShowAll(false); setFilter({ search: "", type: "all" });
  }

  const summary = useMemo(() => diffItems ? buildSummary(diffItems) : null, [diffItems]);

  const filteredItems = useMemo(() => {
    if (!diffItems) return null;
    if (filter.type === "all" && !filter.search) return diffItems;
    return diffItems.map(item => {
      if (filter.type !== "all" && item.type !== filter.type && item.type !== "equal") return null;
      if (filter.search) {
        const q = filter.search.toLowerCase();
        if (!item.line.toLowerCase().includes(q)) return item.type === "equal" ? null : null;
      }
      return item;
    }).filter(Boolean) as DiffItem[];
  }, [diffItems, filter]);

  const blocks = useMemo(() => {
    if (!filteredItems) return [];
    if (showAll) return [{ kind: "diff" as const, items: filteredItems.map((x, i) => ({ ...x, globalIdx: i })) }];
    return buildBlocks(filteredItems);
  }, [filteredItems, showAll]);

  const diffBlocks = useMemo(() =>
    blocks.flatMap(b => b.kind === "diff" ? b.items.filter(x => x.type !== "equal") : []),
  [blocks]);

  const goNext = useCallback(() => {
    if (!diffBlocks.length) return;
    const next = (diffIdx + 1) % diffBlocks.length;
    setDiffIdx(next);
    diffRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [diffIdx, diffBlocks]);

  const goPrev = useCallback(() => {
    if (!diffBlocks.length) return;
    const prev = (diffIdx - 1 + diffBlocks.length) % diffBlocks.length;
    setDiffIdx(prev);
    diffRefs.current[prev]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [diffIdx, diffBlocks]);

  function copyDiff() {
    if (!diffItems) return;
    const lines = diffItems
      .filter(x => x.type !== "equal")
      .map(x => `${x.type === "removed" ? "−" : x.type === "added" ? "+" : "↔"} ${x.line}`);
    navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
  }

  function handleDrop(e: React.DragEvent, which: "a" | "b") {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const text = ev.target?.result as string;
      if (which === "a") setTextoA(text);
      else setTextoB(text);
    };
    reader.readAsText(file);
  }

  const diffCount = (summary?.removed ?? 0) + (summary?.added ?? 0) + (summary?.moved ?? 0);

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

      <div style={{ maxWidth: 1340, margin: "auto", padding: 20, position: "relative", zIndex: 1 }}>

        {/* ── Header ── */}
        <div style={styles.header}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h1 style={{ fontSize: 17, margin: 0, color: "#a78bfa", flex: 1, fontWeight: 700 }}>
              🔀 Comparador de Texto — CTO
            </h1>
            <button className="btn-outline" onClick={onNavigateToAuditoria}>← Batimento</button>
            <button className="btn-outline" onClick={onNavigateToAnalise}>👥 Desconectados</button>
            <button className="btn-outline" onClick={onNavigateToAjuda}>📘 Ajuda</button>
            <button className="theme-toggle" onClick={toggleTheme}>{theme === "dark" ? "☀️" : "🌙"}</button>
          </div>
        </div>

        {/* ── Input panels ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          {(["a", "b"] as const).map(which => (
            <div
              key={which}
              style={styles.card}
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, which)}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={styles.panelLabel}>
                  {which === "a" ? "Texto 1 — original / antes" : "Texto 2 — atualizado / depois"}
                </span>
                <span style={styles.lineCount}>
                  {(which === "a" ? textoA : textoB).split("\n").filter(Boolean).length} linhas
                </span>
              </div>
              <textarea
                className="theme-textarea"
                style={styles.textarea}
                value={which === "a" ? textoA : textoB}
                onChange={e => which === "a" ? setTextoA(e.target.value) : setTextoB(e.target.value)}
                placeholder={`Cole o texto ${which === "a" ? "original" : "atualizado"} aqui\n\nOu arraste um arquivo .txt`}
              />
            </div>
          ))}
        </div>

        {/* ── Actions ── */}
        <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn-gradient" onClick={handleCompare} style={styles.btnPrimary}>
            🔍 Comparar
          </button>
          <button onClick={limpar} style={styles.btnGray}>Limpar</button>
          {diffItems && (
            <>
              <button onClick={copyDiff} style={styles.btnGray}>📋 Copiar diff</button>
              <button onClick={() => setShowAll(v => !v)} style={styles.btnGray}>
                {showAll ? "🔽 Recolher contexto" : "🔼 Mostrar tudo"}
              </button>
            </>
          )}
        </div>

        {/* ── Results ── */}
        {diffItems && summary && (
          <div className="fade-in">

            {/* Smart summary */}
            <div style={{ ...styles.card, marginBottom: 14, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <SummaryBadge count={summary.removed} label="remoção" plural="remoções" color="#f87171" icon="−" />
              <SummaryBadge count={summary.added}   label="adição"  plural="adições"  color="#4ade80" icon="+" />
              <SummaryBadge count={summary.moved}   label="movida"  plural="movidas"  color="#facc15" icon="↔" />
              <div style={{ flex: 1 }} />
              {/* Navigation */}
              {diffCount > 0 && (
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <button onClick={goPrev} style={styles.navBtn}>↑ Anterior</button>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", minWidth: 60, textAlign: "center" }}>
                    {diffBlocks.length > 0 ? `${diffIdx + 1} / ${diffBlocks.length}` : ""}
                  </span>
                  <button onClick={goNext} style={styles.navBtn}>↓ Próximo</button>
                </div>
              )}
            </div>

            {/* Filter bar */}
            <div style={{ ...styles.card, marginBottom: 10, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <input
                style={styles.searchInput}
                placeholder="🔍 Buscar ONU, cliente, porta..."
                value={filter.search}
                onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
              />
              {(["all", "removed", "added", "moved"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setFilter(f => ({ ...f, type: t }))}
                  style={{
                    ...styles.filterBtn,
                    borderColor: filter.type === t ? typeColor(t) : "var(--card-border)",
                    color: filter.type === t ? typeColor(t) : "var(--text-muted)",
                    background: filter.type === t ? `${typeColor(t)}15` : "transparent",
                  }}
                >
                  {t === "all" ? "Tudo" : t === "removed" ? "− Removidas" : t === "added" ? "+ Adicionadas" : "↔ Movidas"}
                </button>
              ))}
              {diffCount === 0 && (
                <span style={{ fontSize: 13, color: "#4ade80", fontWeight: 600, marginLeft: 6 }}>
                  ✓ Textos idênticos
                </span>
              )}
            </div>

            {/* Diff viewer */}
            {diffCount > 0 && (
              <div style={styles.diffViewer}>
                {blocks.map((block, bi) => {
                  if (block.kind === "context") {
                    const isExp = expanded.has(block.id) || showAll;
                    if (isExp) {
                      return block.items.map((item, k) => (
                        <DiffRow key={`${bi}-${k}`} item={item} diffRefs={diffRefs} diffBlocks={diffBlocks} />
                      ));
                    }
                    return (
                      <div
                        key={block.id}
                        onClick={() => setExpanded(e => { const s = new Set(e); s.add(block.id); return s; })}
                        style={styles.collapseRow}
                      >
                        <span style={{ opacity: 0.4, fontFamily: "monospace", fontSize: 11 }}>···</span>
                        <span style={{ color: "#60a5fa", fontSize: 12 }}>
                          Expandir {block.items.length} linha{block.items.length !== 1 ? "s" : ""} idêntica{block.items.length !== 1 ? "s" : ""}
                        </span>
                        <span style={{ opacity: 0.4, fontFamily: "monospace", fontSize: 11 }}>···</span>
                      </div>
                    );
                  }
                  return block.items.map((item, k) => (
                    <DiffRow key={`${bi}-${k}`} item={item} diffRefs={diffRefs} diffBlocks={diffBlocks} />
                  ));
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── DiffRow ── */
function DiffRow({
  item,
  diffRefs,
  diffBlocks,
}: {
  item: DiffItem & { globalIdx: number };
  diffRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  diffBlocks: DiffItem[];
}) {
  const isDiff = item.type !== "equal";
  const refIdx = isDiff ? diffBlocks.findIndex(d => d.lineA === item.lineA && d.lineB === item.lineB && d.type === item.type && d.line === item.line) : -1;

  const bg =
    item.type === "removed" ? "rgba(248,113,113,0.08)" :
    item.type === "added"   ? "rgba(74,222,128,0.08)" :
    item.type === "moved"   ? "rgba(250,204,21,0.06)" :
    "transparent";

  const borderColor =
    item.type === "removed" ? "#f87171" :
    item.type === "added"   ? "#4ade80" :
    item.type === "moved"   ? "#facc15" :
    "transparent";

  const prefix =
    item.type === "removed" ? "−" :
    item.type === "added"   ? "+" :
    item.type === "moved"   ? "↔" :
    " ";

  const prefixColor = typeColor(item.type);

  return (
    <div
      ref={el => { if (refIdx >= 0) diffRefs.current[refIdx] = el; }}
      style={{
        display: "flex",
        background: bg,
        borderLeft: `3px solid ${borderColor}`,
        fontFamily: "monospace",
        fontSize: 12.5,
        lineHeight: "1.55",
        minHeight: 22,
      }}
    >
      {/* Line numbers */}
      <div style={styles.lineNum}>{item.lineA ?? ""}</div>
      <div style={styles.lineNum}>{item.lineB ?? ""}</div>
      {/* Prefix */}
      <div style={{ width: 18, flexShrink: 0, color: prefixColor, fontWeight: 700, textAlign: "center", paddingTop: 2 }}>
        {prefix}
      </div>
      {/* Content */}
      <div style={{ flex: 1, padding: "2px 8px 2px 0", color: item.type === "equal" ? "var(--text-secondary)" : "var(--text-primary)", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>
        {item.line || <span style={{ opacity: 0.3 }}>⠀</span>}
      </div>
      {/* CTO badge */}
      {isDiff && item.parsed.onu && (
        <div style={{ flexShrink: 0, display: "flex", gap: 4, alignItems: "center", paddingRight: 8, opacity: 0.75 }}>
          {item.parsed.porta && <Chip label={`P${item.parsed.porta}`} color="#60a5fa" />}
          {item.parsed.status && <Chip label={item.parsed.status} color={item.parsed.status === "Up" ? "#4ade80" : "#f87171"} />}
        </div>
      )}
    </div>
  );
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: "1px 5px", borderRadius: 4,
      background: `${color}20`, color, border: `1px solid ${color}40`,
      fontFamily: "'Inter', sans-serif", letterSpacing: "0.03em",
    }}>
      {label}
    </span>
  );
}

function SummaryBadge({ count, label, plural, color, icon }: { count: number; label: string; plural: string; color: string; icon: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 15, fontWeight: 700, color, fontFamily: "monospace" }}>{icon}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color }}>{count}</span>
      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{count === 1 ? label : plural} real{count === 1 ? "" : "is"}</span>
    </div>
  );
}

function typeColor(type: DiffType | "all"): string {
  if (type === "removed") return "#f87171";
  if (type === "added")   return "#4ade80";
  if (type === "moved")   return "#facc15";
  return "var(--text-muted)";
}

/* ── Styles ── */
const styles = {
  header: {
    background: "var(--card-bg)",
    borderRadius: 16,
    padding: "14px 18px",
    marginBottom: 14,
    boxShadow: "0 0 30px var(--header-shadow)",
    backdropFilter: "blur(12px)",
    border: "1px solid var(--card-border)",
  } as React.CSSProperties,

  card: {
    background: "var(--card-bg)",
    borderRadius: 14,
    padding: 16,
    backdropFilter: "blur(10px)",
    border: "1px solid var(--card-border)",
  } as React.CSSProperties,

  textarea: {
    width: "100%",
    height: 220,
    background: "var(--textarea-bg)",
    border: "1px solid var(--card-border)",
    borderRadius: 10,
    padding: 10,
    color: "var(--input-color)",
    fontSize: 12.5,
    resize: "vertical" as const,
    outline: "none",
    boxSizing: "border-box" as const,
    fontFamily: "monospace",
    lineHeight: 1.55,
    transition: "border-color 0.16s, box-shadow 0.16s",
  },

  panelLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-muted)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
  } as React.CSSProperties,

  lineCount: {
    fontSize: 11,
    color: "var(--text-muted)",
  } as React.CSSProperties,

  btnPrimary: {
    background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
    border: "none", padding: "9px 20px", borderRadius: 9,
    color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
  } as React.CSSProperties,

  btnGray: {
    background: "rgba(55,65,81,0.6)",
    border: "1px solid var(--card-border)",
    padding: "9px 16px", borderRadius: 9,
    color: "var(--text-secondary)", cursor: "pointer", fontSize: 13,
    transition: "0.16s",
  } as React.CSSProperties,

  navBtn: {
    background: "rgba(37,99,235,0.15)",
    border: "1px solid rgba(37,99,235,0.35)",
    padding: "5px 10px", borderRadius: 7,
    color: "#60a5fa", cursor: "pointer", fontSize: 12, fontWeight: 600,
    transition: "0.16s",
  } as React.CSSProperties,

  searchInput: {
    background: "var(--input-bg)",
    border: "1px solid var(--input-border)",
    borderRadius: 8,
    padding: "6px 12px",
    color: "var(--input-color)",
    fontSize: 12.5,
    outline: "none",
    flex: 1,
    minWidth: 200,
    fontFamily: "'Inter', sans-serif",
  } as React.CSSProperties,

  filterBtn: {
    background: "transparent",
    border: "1px solid",
    padding: "5px 10px", borderRadius: 7,
    cursor: "pointer", fontSize: 12, fontWeight: 500,
    transition: "0.16s",
    whiteSpace: "nowrap" as const,
  } as React.CSSProperties,

  diffViewer: {
    background: "var(--card-bg)",
    border: "1px solid var(--card-border)",
    borderRadius: 14,
    overflow: "hidden",
    fontSize: 12.5,
  } as React.CSSProperties,

  lineNum: {
    width: 40, flexShrink: 0,
    textAlign: "right" as const,
    paddingRight: 8, paddingTop: 2,
    color: "var(--text-muted)",
    fontSize: 11,
    fontFamily: "monospace",
    userSelect: "none" as const,
    borderRight: "1px solid var(--card-border)",
  } as React.CSSProperties,

  collapseRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: "5px 16px",
    background: "rgba(37,99,235,0.04)",
    borderTop: "1px solid var(--card-border)",
    borderBottom: "1px solid var(--card-border)",
    cursor: "pointer",
    transition: "background 0.16s",
    fontSize: 12,
  } as React.CSSProperties,
};
