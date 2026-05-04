/**
 * Auditoria CTO – Content Script
 *
 * Responsabilidades:
 *  1. Responder ao ping da página web (detecção de extensão)
 *  2. Quando estiver no ngbilling, ouvir contratos enviados e executar a busca
 */

const NGBILLING_HOST = "ng.vero.objective.com.br";
const isNgBilling = location.hostname === NGBILLING_HOST;

// ─── Ouvir mensagens da página ───────────────────────────────────────────────
window.addEventListener("message", (event) => {
  // Aceitar apenas mensagens da mesma janela
  if (event.source !== window) return;
  const { type, contrato } = event.data || {};

  // 1. Responder ao ping de detecção
  if (type === "EXTENSAO_PING") {
    window.postMessage({ type: "EXTENSAO_PONG" }, "*");
    return;
  }

  // 2. Executar busca no ngbilling
  if (type === "ENVIAR_CONTRATO" && contrato && isNgBilling) {
    executarBusca(contrato);
  }
});

// ─── Busca no ngbilling ───────────────────────────────────────────────────────
function executarBusca(contrato) {
  // Aguardar a página carregar completamente antes de buscar o campo
  const tentativas = 20;
  let tentativa = 0;

  const intervalo = setInterval(() => {
    tentativa++;
    const campo = encontrarCampoBusca();

    if (campo) {
      clearInterval(intervalo);
      preencherCampo(campo, contrato);
    } else if (tentativa >= tentativas) {
      clearInterval(intervalo);
      console.warn("[Auditoria CTO] Campo de busca não encontrado após", tentativas, "tentativas.");
    }
  }, 500);
}

function encontrarCampoBusca() {
  // Seletores mais comuns em sistemas Angular/ng
  const seletores = [
    "input[type='search']",
    "input[placeholder*='busca' i]",
    "input[placeholder*='pesquisa' i]",
    "input[placeholder*='contrato' i]",
    "input[placeholder*='search' i]",
    "input[placeholder*='cliente' i]",
    "input.search",
    "input.ng-untouched",
    "input[name='search']",
    "input[name='query']",
  ];

  for (const sel of seletores) {
    const el = document.querySelector(sel);
    if (el && isVisible(el)) return el;
  }

  // Fallback: primeiro input visível na página
  const inputs = document.querySelectorAll("input:not([type='hidden']):not([type='checkbox']):not([type='radio'])");
  for (const inp of inputs) {
    if (isVisible(inp)) return inp;
  }

  return null;
}

function isVisible(el) {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function preencherCampo(campo, valor) {
  campo.focus();

  // Definir valor via setter nativo (compatível com frameworks como Angular/React)
  const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  nativeInputSetter.call(campo, valor);

  // Disparar eventos para que o framework detecte a mudança
  campo.dispatchEvent(new Event("input",  { bubbles: true }));
  campo.dispatchEvent(new Event("change", { bubbles: true }));

  // Simular digitação tecla a tecla para sistemas que exijam
  for (const char of valor) {
    campo.dispatchEvent(new KeyboardEvent("keydown",  { key: char, bubbles: true }));
    campo.dispatchEvent(new KeyboardEvent("keypress", { key: char, bubbles: true }));
    campo.dispatchEvent(new KeyboardEvent("keyup",    { key: char, bubbles: true }));
  }

  // Pressionar Enter após pequeno delay
  setTimeout(() => {
    campo.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));
    campo.dispatchEvent(new KeyboardEvent("keyup",   { key: "Enter", code: "Enter", keyCode: 13, bubbles: true }));

    // Também tentar clicar no botão de busca próximo
    const btn = encontrarBotaoBusca(campo);
    if (btn) btn.click();
  }, 300);
}

function encontrarBotaoBusca(campoRef) {
  const seletores = [
    "button[type='submit']",
    "button.search-btn",
    "button.btn-search",
    "[class*='search'] button",
    "button[aria-label*='busca' i]",
    "button[aria-label*='search' i]",
  ];
  for (const sel of seletores) {
    const el = document.querySelector(sel);
    if (el && isVisible(el)) return el;
  }
  // Botão mais próximo do campo
  const parent = campoRef.closest("form, .search, [class*='search'], header, nav");
  if (parent) {
    const btn = parent.querySelector("button");
    if (btn) return btn;
  }
  return null;
}
