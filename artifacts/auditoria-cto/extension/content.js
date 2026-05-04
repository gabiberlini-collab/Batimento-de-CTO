function esperarTudo(callback) {
  const observer = new MutationObserver(() => {
    const input = document.querySelector("wing-field input");
    const botao = document.querySelector("button[wing='pesquisaB']");

    if (input && botao) {
      observer.disconnect();
      callback(input, botao);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function executarBusca(input, botao, contrato) {
  input.focus();

  // limpar
  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));

  let i = 0;

  function digitar() {
    if (i < contrato.length) {
      input.value += contrato[i];

      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));

      i++;
      setTimeout(digitar, 30);
    } else {
      setTimeout(() => {
        botao.click();
      }, 400);
    }
  }

  digitar();
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (!data.contrato) return;

    esperarTudo((input, botao) => {
      executarBusca(input, botao, data.contrato);
      chrome.storage.local.remove("contrato");
    });
  });
});
