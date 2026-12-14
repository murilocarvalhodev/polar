// ==UserScript==
// @name         Polar - Custom CSS Login
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Personalização visual da página de login
// @match        https://polar-tecnicos.orange.es/*
// @updateURL    https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-login.user.js
// @downloadURL  https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-login.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // CSS personalizado
  const css = `
        @media (max-width: 991px) {
            .bottom-btns {
                background-color: #262626;
                transition: none;
            }
        }

        /* Personalização geral */
        .full-loader-modal::before, .full-loader::before {
            background-color: #333;
        }

        body {
            background-color: #1a1a1a;
        }

        footer {
            display: none;
        }
     `;

  // Cria a tag style
  const style = document.createElement("style");

  // Adiciona o CSS
  style.textContent = css;

  // Insere no head
  document.body.appendChild(style);
})();
