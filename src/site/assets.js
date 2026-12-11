// Ficheiros estáticos (CSS, JS, imagens) e tipos de letra.
import { CSS } from "./estilos.js";
import { LOGO_SVG } from "./icones.js";
import { APP_JS, MAPA_JS } from "./scripts-cliente.js";

import OG_PNG from "../og.png";

import ICONE_PNG from "../icon-180.png";

var ASSETS = {
  "/assets/site.css": [CSS, "text/css; charset=utf-8"],
  "/assets/app.js": [APP_JS, "application/javascript; charset=utf-8"],
  "/assets/mapa.js": [MAPA_JS, "application/javascript; charset=utf-8"],
  "/assets/logo.svg": [LOGO_SVG, "image/svg+xml"],
  "/assets/og.png": [OG_PNG, "image/png", false],
  "/assets/icon-180.png": [ICONE_PNG, "image/png", false],
};

var FONTSOURCE = "https://cdn.jsdelivr.net/npm/@fontsource";

var FONTES_WOFF2 = {
  "/assets/inter-400.woff2": [
    "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.0/files/inter-latin-400-normal.woff2",
    "font/woff2",
  ],
  "/assets/inter-600.woff2": [
    "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.0/files/inter-latin-600-normal.woff2",
    "font/woff2",
  ],
  "/assets/inter-700.woff2": [
    "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.0/files/inter-latin-700-normal.woff2",
    "font/woff2",
  ],
  "/assets/besley-700.woff2": [
    `${FONTSOURCE}/besley@5.3.0/files/besley-latin-700-normal.woff2`,
    "font/woff2",
  ],
  "/assets/besley-800.woff2": [
    `${FONTSOURCE}/besley@5.3.0/files/besley-latin-800-normal.woff2`,
    "font/woff2",
  ],
  "/assets/atkinson-400.woff2": [
    `${FONTSOURCE}/atkinson-hyperlegible-next@5.3.0/files/atkinson-hyperlegible-next-latin-400-normal.woff2`,
    "font/woff2",
  ],
  "/assets/atkinson-600.woff2": [
    `${FONTSOURCE}/atkinson-hyperlegible-next@5.3.0/files/atkinson-hyperlegible-next-latin-600-normal.woff2`,
    "font/woff2",
  ],
  "/assets/atkinson-700.woff2": [
    `${FONTSOURCE}/atkinson-hyperlegible-next@5.3.0/files/atkinson-hyperlegible-next-latin-700-normal.woff2`,
    "font/woff2",
  ],
  "/assets/playfair-700.woff2": [
    `${FONTSOURCE}/playfair-display@5.3.1/files/playfair-display-latin-700-normal.woff2`,
    "font/woff2",
  ],
  "/assets/lora-400.woff2": [
    `${FONTSOURCE}/lora@5.3.1/files/lora-latin-400-normal.woff2`,
    "font/woff2",
  ],
  "/assets/lora-600.woff2": [
    `${FONTSOURCE}/lora@5.3.1/files/lora-latin-600-normal.woff2`,
    "font/woff2",
  ],
  "/assets/lora-700.woff2": [
    `${FONTSOURCE}/lora@5.3.1/files/lora-latin-700-normal.woff2`,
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

export { ASSETS, FONTES_WOFF2, servirFonte };
