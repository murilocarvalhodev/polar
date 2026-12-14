// ==UserScript==
// @name         Polar - Custom CSS OT
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Personalização visual da página de detalhes da ordem
// @match        https://polar-tecnicos.orange.es/DetalleOrden*
// @updateURL    https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-ot.user.js
// @downloadURL  https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-ot.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // CSS personalizado
  const css = `
        @media (max-width: 991px) {
        .bottom-btns.bg {
            background-color: #262626;
        }
        }
        
        /* Personalização geral */
        .full-loader-modal::before, .full-loader::before {
            background-color: #333;
        }

        body {
            background-color: #1a1a1a;
        }

        hr {
            border-top: 1px solid #333;
        }

        .st-header {
            background: #262626 !important;
        }

        #section-tabs, .st-crumbs, .st-header, .st-subheader {
            border-bottom: 1px solid #333;
        }

        .st-panel .title {
            color: #fff;
        }

        .st-panel {
            color: #ccc;
        }

        .st-panel__cont {
            border: 1px solid #333;
            background: #262626;
        }

        .btn-whatsapp { 
        background-color: #25d366;
        color: #075e54;
        }

        .btn-whatsapp:hover { 
        background-color: #075e54;
        }

        .list-group-item {
            background-color: #262626;
            border: 1px solid #333;
        }

        /* Modal - Service data */
        .modal-header {
            border-bottom: 1px solid #333;
        }

        .close, .close:focus, .close:hover {
            color: #fff;
            text-shadow: none;
        }

        .modal-content, .modal-body {
            background-color: #1a1a1a;
        }

        .modal-content {
            color: #fff;
        }

        .card, .form-wrap.form-builder .frmb li {
            background-color: #262626;
        }

        .modal-footer {
            border-top: 1px solid #333;
        }
     `;

  // Cria a tag style
  const style = document.createElement("style");

  // Adiciona o CSS
  style.textContent = css;

  // Insere no head
  document.head.appendChild(style);
})();
