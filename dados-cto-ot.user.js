// ==UserScript==
// @name         Polar - Datos CTO OT
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Exibe os dados da CTO diretamente no painel Service data
// @match        https://polar-tecnicos.orange.es/DetalleOrden*
// @updateURL    https://raw.githubusercontent.com/murilocarvalhodev/polar/main/datos-cto-ot.user.js
// @downloadURL  https://raw.githubusercontent.com/murilocarvalhodev/polar/main/datos-cto-ot.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  "use strict";

  const PREFIX = "[Polar CTO]";
  const PANEL_ID = "tm-datos-cto";
  const STYLE_ID = "tm-datos-cto-style";

  let dadosOrdem = null;

  const CAMPOS_CTO = {
    codigo: "DATOSINSTALACION.CTO.CODIGO",
    direccion: "DATOSINSTALACION.CTO.DIRECCION",
    tipo: "DATOSINSTALACION.CTO.TIPO",
    ubicacion: "DATOSINSTALACION.CTO.UBICACION",
    puerto: "DATOSINSTALACION.CTO.PUERTO",
  };

  // ==================================================
  // 1. IDENTIFICA A REQUISIÇÃO GETORDEN
  // ==================================================

  function isGetOrden(url) {
    if (!url) return false;

    try {
      const parsedUrl = new URL(url, location.href);

      return parsedUrl.pathname
        .toLowerCase()
        .endsWith("/detalleorden/getorden");
    } catch (error) {
      return false;
    }
  }

  // ==================================================
  // 2. EXTRAI OS CAMPOS PADRÃO
  // ==================================================

  function extrairCamposPadrao(data) {
    const resultado = {
      codigo: "",
      direccion: "",
      tipo: "",
      ubicacion: "",
      puerto: "",
    };

    const campos = data?.CamposExtra;

    if (!Array.isArray(campos)) {
      return resultado;
    }

    campos.forEach((campo) => {
      const chave = Object.keys(CAMPOS_CTO).find(
        (key) => CAMPOS_CTO[key] === campo.Campo,
      );

      if (!chave) return;

      if (campo.Valor !== null && campo.Valor !== undefined) {
        resultado[chave] = String(campo.Valor).trim();
      }
    });

    return resultado;
  }

  // ==================================================
  // 3. CONVERTE OS COMENTÁRIOS EM TEXTO
  // ==================================================

  function coletarTextos(valor, textos = []) {
    if (typeof valor === "string") {
      textos.push(valor);
    } else if (Array.isArray(valor)) {
      valor.forEach((item) => coletarTextos(item, textos));
    } else if (valor && typeof valor === "object") {
      Object.values(valor).forEach((item) => {
        coletarTextos(item, textos);
      });
    }

    return textos;
  }

  function extrairTextoComentarios(comentarios) {
    return coletarTextos(comentarios)
      .join("\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|li)>/gi, "\n")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\r/g, "");
  }

  // ==================================================
  // 4. PROCURA OS DADOS NOS COMENTÁRIOS
  // ==================================================

  function procurarComentario(texto, padroes) {
    for (const padrao of padroes) {
      const resultado = texto.match(padrao);

      if (resultado?.[1]) {
        const valor = resultado[1]
          .split("\n")[0]
          .trim()
          .replace(/[;,]+$/, "");

        if (valor) return valor;
      }
    }

    return "";
  }

  function extrairCamposComentarios(comentarios) {
    const texto = extrairTextoComentarios(comentarios);

    return {
      codigo: procurarComentario(texto, [
        /(?:CTO\s*(?:C[oó]digo|C[oó]d\.?|N[uú]mero)|C[oó]digo\s*CTO)\s*[:\-]\s*([^\r\n]+)/i,
      ]),

      direccion: procurarComentario(texto, [
        /(?:CTO\s*Direcci[oó]n|Direcci[oó]n\s*CTO)\s*[:\-]\s*([^\r\n]+)/i,
      ]),

      tipo: procurarComentario(texto, [
        /(?:CTO\s*Tipo|Tipo\s*CTO)\s*[:\-]\s*([^\r\n]+)/i,
      ]),

      ubicacion: procurarComentario(texto, [
        /(?:CTO\s*Ubicaci[oó]n|Ubicaci[oó]n\s*CTO)\s*[:\-]\s*([^\r\n]+)/i,
      ]),

      puerto: procurarComentario(texto, [
        /(?:Splitter\s*\/\s*Puerto|Splitter\s*Puerto|Puerto\s*CTO)\s*[:\-]\s*([^\r\n]+)/i,
      ]),
    };
  }

  // ==================================================
  // 5. COMBINA AS DUAS FONTES
  // ==================================================

  function processarOrdem(data) {
    if (!data || typeof data !== "object") return;

    const camposPadrao = extrairCamposPadrao(data);
    const camposComentarios = extrairCamposComentarios(data.Comentarios);

    const resultado = {};

    Object.keys(CAMPOS_CTO).forEach((chave) => {
      resultado[chave] =
        camposPadrao[chave] || camposComentarios[chave] || "Não encontrado";
    });

    dadosOrdem = resultado;

    atualizarPainel();

    console.info(PREFIX, "Dados da ordem processados.");
  }

  // ==================================================
  // 6. INTERCEPTA FETCH
  // ==================================================

  const fetchOriginal = window.fetch;

  window.fetch = function (...args) {
    const requisicao = args[0];

    const url = typeof requisicao === "string" ? requisicao : requisicao?.url;

    const respostaPromise = fetchOriginal.apply(this, args);

    if (!isGetOrden(url)) {
      return respostaPromise;
    }

    return respostaPromise.then((response) => {
      response
        .clone()
        .json()
        .then(processarOrdem)
        .catch((error) => {
          console.warn(
            PREFIX,
            "Não foi possível interpretar a resposta fetch:",
            error,
          );
        });

      return response;
    });
  };

  // ==================================================
  // 7. INTERCEPTA XMLHTTPREQUEST
  // ==================================================

  const xhrOpenOriginal = XMLHttpRequest.prototype.open;

  XMLHttpRequest.prototype.open = function (method, url, ...args) {
    if (isGetOrden(url)) {
      this.addEventListener("load", function () {
        try {
          let data;

          if (this.responseType === "json") {
            data = this.response;
          } else {
            data = JSON.parse(this.responseText);
          }

          processarOrdem(data);
        } catch (error) {
          console.warn(
            PREFIX,
            "Não foi possível interpretar a resposta XHR:",
            error,
          );
        }
      });
    }

    return xhrOpenOriginal.call(this, method, url, ...args);
  };

  // ==================================================
  // 8. LOCALIZA O BLOCO SERVICE DATA
  // ==================================================

  function encontrarBlocoServiceData() {
    const blocos = document.querySelectorAll(".list-group-item-text");

    for (const bloco of blocos) {
      const titulo = bloco.querySelector("p.title");

      if (!titulo) continue;

      const texto = titulo.textContent.trim().toLowerCase();

      if (texto.startsWith("service data")) {
        return { bloco, titulo };
      }
    }

    return null;
  }

  // ==================================================
  // 9. CRIA O PAINEL
  // ==================================================

  function criarPainel() {
    const painel = document.createElement("div");

    painel.id = PANEL_ID;

    painel.innerHTML = `
            <div class="tm-cto-header">
                <span class="tm-cto-icon">
                    <i class="fa fa-sitemap" aria-hidden="true"></i>
                </span>

                <span>Datos CTO</span>
            </div>

            <div class="tm-cto-content">

                <div class="tm-cto-row">
                    <span>CTO:</span>
                    <strong data-campo="codigo">Não encontrado</strong>
                </div>

                <div class="tm-cto-row">
                    <span>Dirección:</span>
                    <strong data-campo="direccion">Não encontrado</strong>
                </div>

                <div class="tm-cto-row">
                    <span>Tipo:</span>
                    <strong data-campo="tipo">Não encontrado</strong>
                </div>

                <div class="tm-cto-row">
                    <span>Ubicación:</span>
                    <strong data-campo="ubicacion">Não encontrado</strong>
                </div>

                <div class="tm-cto-row">
                    <span>Puerto:</span>
                    <strong data-campo="puerto">Não encontrado</strong>
                </div>

            </div>
        `;

    return painel;
  }

  // ==================================================
  // 10. INSERE O PAINEL UMA ÚNICA VEZ
  // ==================================================

  function inserirPainel() {
    // Se já existe, não modifica o DOM.
    if (document.getElementById(PANEL_ID)) {
      return true;
    }

    const serviceData = encontrarBlocoServiceData();

    if (!serviceData) {
      return false;
    }

    const painel = criarPainel();

    serviceData.titulo.insertAdjacentElement("afterend", painel);

    atualizarPainel();

    console.info(PREFIX, "Painel inserido.");

    return true;
  }

  // ==================================================
  // 11. ATUALIZA SOMENTE QUANDO O VALOR MUDA
  // ==================================================

  function atualizarPainel() {
    if (!dadosOrdem) return;

    const painel = document.getElementById(PANEL_ID);

    if (!painel) return;

    Object.entries(dadosOrdem).forEach(([chave, valor]) => {
      const elemento = painel.querySelector(`[data-campo="${chave}"]`);

      if (!elemento) return;

      // Evita modificações desnecessárias no DOM.
      if (elemento.textContent !== valor) {
        elemento.textContent = valor;
      }
    });
  }

  // ==================================================
  // 12. ESTILOS
  // ==================================================

  function adicionarEstilos() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");

    style.id = STYLE_ID;

    style.textContent = `
            #${PANEL_ID} {
                margin: 12px 0 16px;
                padding: 12px 14px;
                background: #252a32;
                border: 1px solid #3b424d;
                border-radius: 6px;
                color: #e6e9ef;
            }

            #${PANEL_ID} .tm-cto-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 10px;
                padding-bottom: 9px;
                border-bottom: 1px solid #414955;
                font-size: 14px;
                font-weight: 600;
            }

            #${PANEL_ID} .tm-cto-icon {
                color: #55aaff;
            }

            #${PANEL_ID} .tm-cto-content {
                display: flex;
                flex-direction: column;
                gap: 7px;
            }

            #${PANEL_ID} .tm-cto-row {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 12px;
                font-size: 13px;
            }

            #${PANEL_ID} .tm-cto-row > span {
                color: #aeb7c4;
                flex-shrink: 0;
            }

            #${PANEL_ID} .tm-cto-row strong {
                color: #ffffff;
                font-weight: 600;
                text-align: right;
                overflow-wrap: anywhere;
            }

            #${PANEL_ID} .tm-cto-row strong[data-campo="codigo"],
            #${PANEL_ID} .tm-cto-row strong[data-campo="puerto"] {
                color: #65b5ff;
                font-size: 14px;
            }
        `;

    document.head.appendChild(style);
  }

  // ==================================================
  // 13. INICIALIZAÇÃO
  // ==================================================

  function iniciar() {
    adicionarEstilos();

    // Tenta inserir imediatamente.
    inserirPainel();

    // O observer só procura o bloco.
    // Nunca atualiza os valores nem modifica o painel.
    const observer = new MutationObserver(() => {
      if (document.getElementById(PANEL_ID)) {
        return;
      }

      inserirPainel();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();
