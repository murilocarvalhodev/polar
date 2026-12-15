// ==UserScript==
// @name         Polar - Custom CSS Dashboard
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Personalização visual da página dashboard
// @match        https://polar-tecnicos.orange.es/Dashboard*
// @updateURL    https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-dashboard.user.js
// @downloadURL  https://raw.githubusercontent.com/murilocarvalhodev/polar/main/custom-css-dashboard.user.js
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

        .tricky-dv {
            background-color: rgba(0,0,0,.75);
            backdrop-filter: blur(1rem);
        }

        hr {
            border-top: 1px solid #333;
        }

        .st-header {
            background: #262626 !important;
            border-bottom: 1px solid #333;
        }

        .st-crumbs, .st-subheader {
            background: #333;
        }

        #section-tabs {
            background: #333;
        }

        #section-tabs, .st-crumbs, .st-header, .st-subheader {
            border-bottom: 1px solid #333;
        }

        .st-panel__title {
            color: #fff !important;
        }

        #ordenes-list .dv-no-ots > img {
            filter: grayscale(1);
        }

        .list-group-item {
            border: 1px solid #333;
        }

        .list-group-item.citada {
            background: #262626 !important;
        }

        .checkbox label::after, .irs-grid-text, .nav-pills > li.active > a:focus, .nav-pills > li.active > a:hover, .nav-tabs > li.active > a:focus, .nav-tabs > li.active > a:hover, .tab-content, a.label-default:focus, a.label-default:hover, a.list-group-item, a.list-group-item:focus, a.list-group-item:hover {
            color: #ccc;
        }
     `;

  // Cria a tag style
  const style = document.createElement("style");

  // Adiciona o CSS
  style.textContent = css;

  // Insere no head
  document.head.appendChild(style);
})();
