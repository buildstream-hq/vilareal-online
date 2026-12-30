// Ficheiros estáticos (CSS, JS, imagens) e tipos de letra.
import { emRem } from "./base.js";
import { CSS } from "./estilos.js";
import { LOGO_SVG } from "./icones.js";
import { APP_JS, MAPA_JS } from "./scripts-cliente.js";

import OG_PNG from "../og.png";

import ICONE_PNG from "../icon-180.png";

var ASSETS = {
  "/assets/site.css": [emRem(CSS), "text/css; charset=utf-8"],
  "/assets/app.js": [APP_JS, "application/javascript; charset=utf-8"],
  "/assets/mapa.js": [MAPA_JS, "application/javascript; charset=utf-8"],
  "/assets/logo.svg": [LOGO_SVG, "image/svg+xml"],
  "/assets/og.png": [OG_PNG, "image/png", false],
  "/assets/icon-180.png": [ICONE_PNG, "image/png", false],
};

var FONTSOURCE = "https://cdn.jsdelivr.net/npm/@fontsource";

var FONTES_WOFF2 = {
  "/assets/playfair-700.woff2": [
    `${FONTSOURCE}/playfair-display@5.3.1/files/playfair-display-latin-700-normal.woff2`,
    "font/woff2",
  ],
  "/assets/inter-400.woff2": [
    `${FONTSOURCE}/inter@5.3.2/files/inter-latin-400-normal.woff2`,
    "font/woff2",
  ],
  "/assets/inter-600.woff2": [
    `${FONTSOURCE}/inter@5.3.2/files/inter-latin-600-normal.woff2`,
    "font/woff2",
  ],
  "/assets/inter-700.woff2": [
    `${FONTSOURCE}/inter@5.3.2/files/inter-latin-700-normal.woff2`,
    "font/woff2",
  ],
  "/assets/plexmono-500.woff2": [
    `${FONTSOURCE}/ibm-plex-mono@5.3.2/files/ibm-plex-mono-latin-500-normal.woff2`,
    "font/woff2",
  ],
  "/assets/maplibre-gl.js": [
    "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js",
    "application/javascript; charset=utf-8",
  ],
  "/assets/maplibre-gl.css": [
    "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css",
    "text/css; charset=utf-8",
  ],
};

async function servirFonte(e) {
  let [o, a] = FONTES_WOFF2[e],
    t = await fetch(o, {
      cf: {
        cacheTtl: 31536e3,
        cacheEverything: true,
      },
    });
  return t.ok
    ? new Response(t.body, {
        headers: {
          "content-type": a,
          "cache-control": "public, max-age=31536000, immutable",
          "access-control-allow-origin": "*",
        },
      })
    : new Response("Indisponível", {
        status: 502,
      });
}

// Ilustrações das edições (28 dez 2026): ficam em /ilustracoes no repositório e entram no ar ao juntar ao main,
// sem publicar o Worker. O email e o site usam /assets/edicoes/<nome>.jpg.
var ILUSTRACOES = "https://cdn.jsdelivr.net/gh/buildstream-hq/vilareal-online@main/ilustracoes";

async function servirIlustracao(nome) {
  let t = await fetch(`${ILUSTRACOES}/${nome}.jpg`, {
    cf: {
      cacheTtlByStatus: { "200-299": 86400, "400-599": 0 },
      cacheEverything: true,
    },
  });
  return t.ok
    ? new Response(t.body, {
        headers: {
          "content-type": "image/jpeg",
          "cache-control": "public, max-age=86400",
          "access-control-allow-origin": "*",
        },
      })
    : new Response("Imagem não encontrada", {
        status: t.status === 404 ? 404 : 502,
        headers: { "cache-control": "no-store" },
      });
}

export { ASSETS, FONTES_WOFF2, servirFonte, servirIlustracao };
