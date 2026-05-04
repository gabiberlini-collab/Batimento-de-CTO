chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "BUSCAR_CONTRATO") {
    chrome.storage.local.set({ contrato: message.contrato });
  }
});
