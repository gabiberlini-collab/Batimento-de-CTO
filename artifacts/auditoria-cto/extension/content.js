function esperarElemento(callback) {
  const observer = new MutationObserver(() => {
    const inputs = document.querySelectorAll("input");

    for (let input of inputs) {
      const placeholder = input.getAttribute("placeholder") || "";

      if (
        placeholder.toLowerCase().includes("buscar") ||
        input.type === "text"
      ) {
        observer.disconnect();
        callback(input);
        break;
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function simularDigitacao(input, texto) {
  input.focus();
  input.value = "";

  let i = 0;

  function digitar() {
    if (i < texto.length) {
      input.value += texto[i];

      input.dispatchEvent(new Event("input", { bubbles: true }));

      i++;
      setTimeout(digitar, 50);
    } else {
      setTimeout(() => {
        input.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Enter",
            code: "Enter",
            bubbles: true
          })
        );
      }, 300);
    }
  }

  digitar();
}

window.addEventListener("load", () => {
  chrome.storage.local.get("contrato", (data) => {
    if (!data.contrato) return;

    esperarElemento((input) => {
      simularDigitacao(input, data.contrato);
      chrome.storage.local.remove("contrato");
    });
  });
});
