import { useState, useEffect } from "react";
import Login from "@/pages/Login";
import AuditoriaCTO from "@/pages/AuditoriaCTO";
import AnaliseTexto from "@/pages/AnaliseTexto";
import Ajuda from "@/pages/Ajuda";
import Comparador from "@/pages/Comparador";

type Page = "login" | "auditoria" | "analise" | "ajuda" | "comparador";
type Theme = "dark" | "light";

export default function App() {
  const [page, setPage] = useState<Page>("login");
  const [inicial, setInicial] = useState("");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    const savedInicial = localStorage.getItem("inicial") || "";
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedInicial) {
      setInicial(savedInicial);
      setPage("auditoria");
    }
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
  }

  function handleLogin(ini: string, target: Page = "auditoria") {
    setInicial(ini);
    localStorage.setItem("inicial", ini);
    setPage(target);
  }

  function handleLogout() {
    localStorage.removeItem("inicial");
    setInicial("");
    setPage("login");
  }

  const nav = {
    auditoria:  () => setPage("auditoria"),
    analise:    () => setPage("analise"),
    ajuda:      () => setPage("ajuda"),
    comparador: () => setPage("comparador"),
  };

  return (
    <div data-theme={theme} style={{ minHeight: "100vh" }}>
      {page === "login" && (
        <Login onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme} />
      )}
      {page === "auditoria" && (
        <AuditoriaCTO
          inicialProp={inicial}
          theme={theme}
          toggleTheme={toggleTheme}
          onNavigateToAnalise={nav.analise}
          onNavigateToAjuda={nav.ajuda}
          onNavigateToComparador={nav.comparador}
          onLogout={handleLogout}
        />
      )}
      {page === "analise" && (
        <AnaliseTexto
          theme={theme}
          toggleTheme={toggleTheme}
          onNavigateToAuditoria={nav.auditoria}
          onNavigateToAjuda={nav.ajuda}
          onNavigateToComparador={nav.comparador}
        />
      )}
      {page === "ajuda" && (
        <Ajuda
          theme={theme}
          toggleTheme={toggleTheme}
          onNavigateToAuditoria={nav.auditoria}
          onNavigateToAnalise={nav.analise}
        />
      )}
      {page === "comparador" && (
        <Comparador
          theme={theme}
          toggleTheme={toggleTheme}
          onNavigateToAuditoria={nav.auditoria}
          onNavigateToAnalise={nav.analise}
          onNavigateToAjuda={nav.ajuda}
        />
      )}
    </div>
  );
}
