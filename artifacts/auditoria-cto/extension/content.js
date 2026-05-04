function esperarElemento(selector, callback) {
  const intervalo = setInterval(() => {
    const el = document.querySelector(selector);
    if (el) {
      clearInterval(intervalo);
      callback(el);
    }
  }, 500);
}

function buscarContrato(contrato) {
  const input = document.querySelector("input[placeholder*='Buscar']");

  if (input) {
    input.focus();

    // Preencher via setter nativo (compatível com Angular)
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    nativeSetter.call(input, contrato);

    input.dispatchEvent(new Event("input", { bubbles: true }));

    setTimeout(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        bubbles: true
      }));
    }, 300);
  }
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (data.contrato) {
      esperarElemento("input[placeholder*='Buscar']", () => {
        buscarContrato(data.contrato);
        // Limpar após uso para não repetir em recargas
        chrome.storage.local.remove("contrato");
      });
    }
  });
});
