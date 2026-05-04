function esperarCampo(callback) {
  const observer = new MutationObserver(() => {
    const input = document.querySelector("wing-field input");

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

function digitarAngular(input, texto) {
  input.focus();

  // limpa primeiro
  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));

  let i = 0;

  function escrever() {
    if (i < texto.length) {
      input.value += texto[i];

      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));

      i++;
      setTimeout(escrever, 40);
    } else {
      setTimeout(() => {
        input.dispatchEvent(new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          bubbles: true
        }));
      }, 400);
    }
  }

  escrever();
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (!data.contrato) return;

    esperarCampo((input) => {
      digitarAngular(input, data.contrato);
      chrome.storage.local.remove("contrato");
    });
  });
});
