/**
 * Auditoria CTO – Background Service Worker (Manifest V3)
 *
 * Gerencia eventos de ciclo de vida da extensão.
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("[Auditoria CTO] Extensão instalada com sucesso.");
});
