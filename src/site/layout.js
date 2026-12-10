// Moldura das páginas (cabeçalho, rodapé, separadores) e peças reutilizadas: caixa da newsletter,
// caixa da fonte, mapas pequenos, partilha, respostas HTTP e página 404.
import { DIAS_CURTOS, MESES_CURTOS, SITE, dataComAno, escHtml, hostOf, safeUrl } from "./base.js";
import { LOGO_MARCA, icone } from "./icones.js";

var SEPARADORES = [
  ["/", "house", "Início", "inicio"],
  ["/agenda", "calendar-days", "Agenda", "agenda"],
  ["/util", "info", "Guia útil", "util"],
  ["/negocios", "store", "Negócios", "negocios"],
  ["/mapa", "map", "Mapa", "mapa"],
];

var TOPNAV = [
  ["/agenda", "Agenda", "agenda"],
  ["/util", "Guia útil", "util"],
  ["/negocios", "Negócios", "negocios"],
  ["/mapa", "Mapa", "mapa"],
  ["/estudantes", "Estudantes", "estudantes"],
];

function pagina({
  title: e,
  desc: o,
  path: a = "/",
  tab: t = "",
  body: s,
  og: r = {},
  head: n = "",
  noindex: i = false,
  bare: c = false,
  close: h = false,
  beacon: d = "",
}) {
  let p = e ? `${e} — Vila Real Online` : "Vila Real Online — Vila Real, num só sítio",
    m = o || "Agenda, guia útil, negócios e vida de estudante em Vila Real. Grátis, todas as semanas.",
    f = SITE + a,
    b = r.image || `${SITE}/assets/og.png`;
  return `<!DOCTYPE html><html lang="pt-PT"${turnstileSiteKey ? ` data-ts="${escHtml(turnstileSiteKey)}"` : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escHtml(p)}</title><meta name="description" content="${escHtml(m)}"><link rel="canonical" href="${escHtml(f)}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#161514" media="(prefers-color-scheme: dark)">${i ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:site_name" content="Vila Real Online"><meta property="og:locale" content="pt_PT"><meta property="og:type" content="${r.type || "website"}">
<meta property="og:title" content="${escHtml(r.title || e || "Vila Real Online")}"><meta property="og:description" content="${escHtml(m)}"><meta property="og:url" content="${escHtml(f)}">
<meta property="og:image" content="${escHtml(b)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preload" href="/assets/inter-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/besley-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSAO_ASSETS}">${n}\n</head><body>\n<a class="skip" href="#conteudo">Saltar para o conteúdo</a>\n<header class="top"><div class="wrap"><a class="brand" href="/" aria-label="Vila Real Online, página inicial">${LOGO_MARCA}<span>Vila Real Online</span></a>
${c ? "" : `<nav class="topnav" aria-label="Secções">${TOPNAV.map(([L, ia, $]) => `<a href="${L}"${$ === t ? ' aria-current="page"' : ""}>${ia}</a>`).join("")}</nav><form class="top-search" action="/pesquisa" method="get" role="search">${icone("search", 18)}<input type="search" name="q" placeholder="Pesquisar" aria-label="Pesquisar no site" autocomplete="off" enterkeyhint="search"><kbd aria-hidden="true">/</kbd></form><a class="top-nl" href="/newsletter">Newsletter</a>`}
${c ? "" : h ? `<a class="menu-btn" href="/" data-back>${icone("x", 20)}<span>Fechar</span></a>` : `<div class="top-r"><a class="icon-btn m" href="/pesquisa" aria-label="Pesquisar">${icone("search", 22)}</a><a class="menu-btn" href="/menu">${icone("menu", 20)}<span>Menu</span></a></div>`}</div></header>
<main id="conteudo"><div class="${a === "/mapa" || a === "/" ? "" : "wrap" + (largo(a) ? " wide" : "")}">${s}</div></main>
${a === "/mapa" || c ? "" : rodape()}
${c ? "" : `<nav class="tabs" aria-label="Navegação principal"><div class="wrap">${SEPARADORES.map(([L, j, ia, $]) => `<a href="${L}"${$ === t ? ' aria-current="page"' : ""}>${icone(j)}<span>${ia}</span></a>`).join("")}</div></nav>`}
<script defer src="/assets/app.js?v=${VERSAO_ASSETS}"><\/script>${waToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${waToken}"}'><\/script>` : ""}
</body></html>`;
}

var VERSAO_ASSETS = "18";

var waToken = "";

var turnstileSiteKey = "";

var definirWaToken = (e) => {
  waToken = e || "";
};

function definirTurnstileSiteKey(v) {
  turnstileSiteKey = v;
}

function rodape() {
  return `<footer class="foot"><div class="wrap"><div class="slogan">${LOGO_MARCA}<span>Vila Real, num só sítio.</span></div>\n<div class="grid">${[
    ["/agenda", "Agenda"],
    ["/util", "Guia útil"],
    ["/negocios", "Negócios"],
    ["/mapa", "Mapa"],
    ["/estudantes", "Estudantes"],
    ["/newsletter", "Newsletter"],
    ["/negocios/adicionar", "Adicionar negócio"],
    ["/sobre", "Sobre e contacto"],
    ["/perguntas-frequentes", "Perguntas frequentes"],
    ["/pesquisa", "Pesquisar"],
    ["/util/contactos", "Contactos úteis"],
  ]
    .map(([o, a]) => `<a href="${o}">${a}</a>`)
    .join(
      "",
    )}</div>\n<div class="legal"><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a><a href="/cookies">Cookies</a></div>\n<a href="https://www.google.com/preferences/favorites?q=vilareal.online" rel="noopener">Adicionar o Vila Real Online aos favoritos do Google</a>\n<p>Este site não usa cookies de publicidade.<br>© ${new Date().getFullYear()} Vila Real Online</p></div></footer>`;
}

var tagExemplo = (e) => (e ? '<span class="tag ex">Exemplo</span>' : "");

var tagPreco = (e) =>
  e
    ? /gr[a\u00e1]t|livre|^0\s*\u20ac?$/i.test(e)
      ? '<span class="tag">Grátis</span>'
      : `<span class="tag">${escHtml(e)}</span>`
    : "";

function caixaNewsletter(
  e = "O fim de semana em Vila Real, todas as quintas no seu email",
  o = "nl",
  a = "",
) {
  return `<section class="nl" aria-label="Newsletter"><div class="wrap">
<h2>${escHtml(e)}</h2><p style="font-size:16px">Grátis. Pode sair quando quiser.</p>\n<form method="post" action="/subscrever${a || o ? "?f=" + encodeURIComponent(a || o) : ""}" data-sub class="stack" style="gap:14px">
<div class="f"><label for="${o}-email">O seu email</label><input class="inp" id="${o}-email" type="email" name="email" required autocomplete="email" placeholder="nome@exemplo.pt"></div>
<input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="check" for="${o}-ok"><input id="${o}-ok" type="checkbox" name="consent" value="1" required><span>Aceito receber emails do Vila Real Online (agenda, avisos e novidades). <a href="/privacidade">Política de privacidade</a></span></label>\n<button class="btn p" type="submit">Quero receber</button><p class="msg" role="status"></p><p class="s15"><a href="/newsletter/ultima">Veja a última edição</a></p></form></div></section>`;
}

var newsletterCurta = (e = "A agenda de Vila Real, às quintas no seu email") =>
  `<div class="nl-curta"><span class="grow" style="font-weight:700;line-height:1.35">${escHtml(e)}</span><a class="btn" href="/newsletter">Receber</a></div>`;

function miniData(e) {
  let o = new Date(e + "T12:00:00Z");
  return `<div class="mini" aria-hidden="true"><div class="d">${DIAS_CURTOS[o.getUTCDay()]}</div><div class="n">${o.getUTCDate()}</div><div class="m">${MESES_CURTOS[o.getUTCMonth()]}</div></div>`;
}

var ICONE_CATEGORIA = {
  "Restaurantes e cafés": "utensils",
  "Lojas e comércio": "shopping-bag",
  "Saúde e bem-estar": "cross",
  Beleza: "scissors",
  "Casa e obras": "hammer",
  Automóvel: "car",
  Serviços: "briefcase",
  Alojamento: "bed",
  "Cultura e lazer": "landmark",
};

var caixaFonte = (e, o, a = "Confirmado a") => {
  if (!e || e === "exemplo")
    return '<div class="fonte-box"><span><strong>Fonte:</strong> dados de exemplo, só para mostrar o formato.</span></div>';
  let t = hostOf(e) || e,
    su = safeUrl(e);
  return `<div class="fonte-box"><span><strong>Fonte:</strong> ${su ? `<a href="${escHtml(su)}" rel="noopener" target="_blank">${escHtml(t)}</a>` : escHtml(e)}</span>${o ? `<span class="sub">${a} ${escHtml(dataComAno(o))}</span>` : ""}</div>`;
};

var linkDirecoes = (e, o, a) =>
  e && o
    ? `https://www.google.com/maps/dir/?api=1&destination=${+e},${+o}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((a || "") + ", Vila Real")}`;

var MAPLIBRE_HEAD =
  '<link rel="stylesheet" href="/assets/maplibre-gl.css"><script defer src="/assets/maplibre-gl.js"><\/script>';

var mapaMini = (e, o, a) =>
  e && o
    ? `<div class="mapa-mini"><div class="mm" data-minimap data-lat="${+e}" data-lng="${+o}" role="img" aria-label="Mapa com a localização de ${escHtml(a)}"></div></div><p class="mapa-attr">Mapa: <a href="https://openfreemap.org" rel="noopener" target="_blank">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" rel="noopener" target="_blank">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">© OpenStreetMap</a></p>`
    : "";

var telLinks = (e) =>
  String(e || "").replace(
    /(?<![\d+])((?:\+351\s?)?[29]\d(?:\s?\d){7}|(?:808|800|707|300)(?:\s?\d){6})(?!\d)/g,
    (m) => `<a href="tel:${m.replace(/\s/g, "")}">${m}</a>`,
  );

var shareBlock = (id, title, text, url, label = "Partilhar") => {
  let wa2 = `https://wa.me/?text=${encodeURIComponent(text + " " + url + (url.includes("?") ? "&" : "?") + "utm_source=whatsapp")}`,
    fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url + (url.includes("?") ? "&" : "?") + "utm_source=facebook")}`;
  return {
    btn: `<a class="btn sm o" href="${wa2}" rel="noopener" target="_blank" data-share data-title="${escHtml(title)}" data-text="${escHtml(text)}" data-url="${escHtml(url)}" aria-controls="${id}" aria-expanded="false">${icone("share-2", 20)}<span>${label}</span></a>`,
    menu: `<div class="share-menu" id="${id}" hidden><a class="btn sm o" href="${wa2}" rel="noopener" target="_blank">WhatsApp</a><a class="btn sm o" href="${fb}" rel="noopener" target="_blank">Facebook</a><button class="btn sm o" type="button" data-copy="${escHtml(url)}">Copiar</button></div>`,
  };
};

var etiquetaAberto = (e) =>
  `<span class="aberto"><span class="dot${e.aberto ? "" : " f"}"></span><b class="${e.aberto ? "" : "f"}">${e.aberto ? "Aberto" : "Fechado"}</b><span class="sub">${escHtml(e.txt)}</span></span>`;

var CABECALHOS_SEGURANCA = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "geolocation=(), camera=(), microphone=()",
};

var respostaHtml = (e, o = 200) =>
  new Response(e, {
    status: o,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      ...CABECALHOS_SEGURANCA,
    },
  });

var respostaJson = (e, o = 200) =>
  new Response(JSON.stringify(e), {
    status: o,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

var respostaAsset = (e, o, a = true) =>
  new Response(e, {
    headers: {
      "content-type": o,
      "cache-control": a ? "public, max-age=31536000, immutable" : "public, max-age=86400",
      "access-control-allow-origin": "*",
    },
  });

var pagina404 = () =>
  respostaHtml(
    pagina({
      title: "Página não encontrada",
      path: "/404",
      noindex: true,
      body: '<section class="sec t stack"><h1 class="h1">Esta página não existe</h1><p>Pode ter mudado de endereço ou já não estar disponível.</p><a class="btn" href="/">Ir para o início</a><a class="btn o" href="/agenda">Ver a agenda</a></section>',
    }),
    404,
  );

function largo(p) {
  p = String(p || "").split("?")[0];
  return /^\/(agenda(\/(hoje|amanha|fim-de-semana|categoria\/[a-z0-9-]+))?|negocios(\/categoria\/[a-z0-9-]+)?|natal|pesquisa|util\/contactos)$/.test(
    p,
  );
}

export {
  ICONE_CATEGORIA,
  MAPLIBRE_HEAD,
  VERSAO_ASSETS,
  caixaFonte,
  caixaNewsletter,
  definirTurnstileSiteKey,
  definirWaToken,
  etiquetaAberto,
  linkDirecoes,
  mapaMini,
  miniData,
  newsletterCurta,
  pagina,
  pagina404,
  respostaAsset,
  respostaHtml,
  respostaJson,
  shareBlock,
  tagExemplo,
  tagPreco,
  telLinks,
};
