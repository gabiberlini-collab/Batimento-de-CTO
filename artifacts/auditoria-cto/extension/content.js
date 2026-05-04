function esperarCampoBusca(callback) {
  const observer = new MutationObserver(() => {
    const input = document.querySelector("input[placeholder*='Buscar']");
    if (input) {
      observer.disconnect();
      callback(input);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function preencherEBuscar(input, contrato) {
  input.focus();
  input.value = contrato;

  // dispara eventos do Angular
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));

  setTimeout(() => {
    input.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      bubbles: true
    }));
  }, 500);
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (!data.contrato) return;

    esperarCampoBusca((input) => {
      preencherEBuscar(input, data.contrato);
      chrome.storage.local.remove("contrato");
    });
  });
});
