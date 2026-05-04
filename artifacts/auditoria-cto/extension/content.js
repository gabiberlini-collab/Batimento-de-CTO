function clicarAtendimento(callback) {
  const observer = new MutationObserver(() => {
    const btn = [...document.querySelectorAll("button")]
      .find(b => b.innerText.includes("Atendimento"));

    if (btn) {
      btn.click();
      observer.disconnect();

      setTimeout(callback, 2000); // espera carregar
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function buscarContrato(contrato) {
  const observer = new MutationObserver(() => {
    const input = document.querySelector("wing-field input");
    const botao = document.querySelector("button[wing='pesquisaB']");

    if (input && botao) {
      observer.disconnect();

      input.focus();
      input.value = contrato;
      input.dispatchEvent(new Event("input", { bubbles: true }));

      setTimeout(() => {
        botao.click();
      }, 500);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (!data.contrato) return;

    clicarAtendimento(() => {
      buscarContrato(data.contrato);
      chrome.storage.local.remove("contrato");
    });
  });
});
