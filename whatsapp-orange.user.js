// ==UserScript==
// @name         WhatsApp - Orange Técnicos
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Adiciona botão de WhatsApp aos dados do cliente
// @match        https://polar-tecnicos.orange.es/DetalleOrden*
// @updateURL    https://raw.githubusercontent.com/murilocarvalhodev/polar/main/whatsapp-orange.user.js
// @downloadURL  https://raw.githubusercontent.com/murilocarvalhodev/polar/main/whatsapp-orange.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==

alert("Script carregado pelo GitHub!");

(function () {
  "use strict";
  // ========================================
  // CONFIGURAÇÕES
  // ========================================

  function carregarFontAwesome() {
    // Verifica se já foi carregado
    if (document.querySelector("#tm-font-awesome")) {
      return;
    }

    const link = document.createElement("link");

    link.id = "tm-font-awesome";
    link.rel = "stylesheet";
    link.href =
      "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css";

    document.head.appendChild(link);
  }

  const mensagem =
    "Hola, buenas! Soy el técnico de fibra, tengo una cita para hoy. Me puedes enviar su ubicación aquí por el WhatsApp para ponerla en GPS, porfa?";

  // ========================================
  // WHATSAPP
  // ========================================
  function adicionarWhatsApp(elemento = document) {
    // Encontra os telefones dentro do elemento recebido
    const telefones = [];

    if (elemento.matches?.("a.telefono")) {
      telefones.push(elemento);
    }

    telefones.push(...elemento.querySelectorAll("a.telefono"));

    telefones.forEach((telefone) => {
      // Captura o número original
      const href = telefone.getAttribute("href") || "";

      if (!href.startsWith("tel:")) return;

      let numero = href.replace(/^tel:/i, "").replace(/\D/g, "");

      if (!numero) return;

      // Adiciona o código internacional da Espanha
      if (numero.length === 9) {
        numero = "34" + numero;
      }

      // Monta a URL do WhatsApp
      const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

      // Verifica se o botão já existe
      let botao = telefone.nextElementSibling;

      if (!botao?.classList.contains("tm-whatsapp-link")) {
        botao = document.createElement("a");

        botao.className = "btn btn-whatsapp btn-sm tm-whatsapp-link";
        botao.target = "_blank";
        botao.rel = "noopener noreferrer";
        botao.style.marginLeft = "8px";
        botao.style.display = "inline-block";
        botao.style.verticalAlign = "middle";

        // Cria o ícone
        const icone = document.createElement("i");

        icone.className = "fa-brands fa-whatsapp";
        icone.setAttribute("aria-hidden", "true");

        // Insere o ícone e o texto no botão
        botao.append(icone, document.createTextNode(" WhatsApp"));

        telefone.insertAdjacentElement("afterend", botao);
      }

      botao.href = url;
    });
  }

  // ========================================
  // SUBSTITUIÇÃO DE CLASSES
  // ========================================

  function substituirClasses(elemento, seletor, remover, adicionar) {
    const elementos = [];

    // Verifica se o próprio elemento corresponde ao seletor
    if (elemento.matches?.(seletor)) {
      elementos.push(elemento);
    }

    // Procura elementos descendentes
    elementos.push(...elemento.querySelectorAll(seletor));

    // Substitui as classes
    elementos.forEach((item) => {
      item.classList.remove(...remover);
      item.classList.add(...adicionar);
    });
  }

  // ========================================
  // PERSONALIZAÇÕES DA INTERFACE
  // ========================================

  function personalizarInterface(elemento = document) {
    substituirClasses(
      elemento,
      "#partes-subsection button",
      ["btn-default", "btn-success"],
      ["btn-primary"],
    );
  }

  // ========================================
  // EXECUÇÃO INICIAL
  // ========================================

  carregarFontAwesome();
  personalizarInterface();
  adicionarWhatsApp();

  // Monitora alterações no HTML
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      // Elementos adicionados ao DOM
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          personalizarInterface(node);
          adicionarWhatsApp(node);
        }
      });

      // Elementos cujo href ou class foi alterado
      if (mutation.type === "attributes") {
        adicionarWhatsApp(mutation.target);
      }
    });
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href"],
  });
})();
