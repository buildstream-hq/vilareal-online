// Moldura das páginas (cabeçalho, rodapé, separadores) e peças reutilizadas: caixa da newsletter,
// caixa da fonte, mapas pequenos, partilha, respostas HTTP e página 404.
import { DIAS_CURTOS, FACEBOOK, INSTAGRAM, MESES_CURTOS, SITE, dataComAno, escHtml, hostOf, safeUrl } from "./base.js";
import { LOGO_MARCA, icone } from "./icones.js";

// Menu curto (29 dez 2026): só o que serve a newsletter. Negócios, mapa e estudantes ficam em /menu e no rodapé.
var TOPNAV = [
  ["/agenda", "Agenda", "agenda"],
  ["/#edicoes", "Edições", "edicoes"],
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
  let p = e ? `${e} | Vila Real Online` : "Vila Real Online: o que vale a pena fazer em Vila Real",
    m = o || "Todas as quintas, o que vale a pena fazer em Vila Real, com hora, sítio e preço. Grátis, no seu email.",
    f = SITE + a,
    b = r.image || `${SITE}/assets/edicoes/partilha.jpg`,
    escuro = a === "/" || a === "/newsletter";
  return `<!DOCTYPE html><html lang="pt-PT"${turnstileSiteKey ? ` data-ts="${escHtml(turnstileSiteKey)}"` : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escHtml(p)}</title><meta name="description" content="${escHtml(m)}"><link rel="canonical" href="${escHtml(f)}">
<meta name="theme-color" content="${escuro ? "#1a2530" : "#ffffff"}">${i ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:site_name" content="Vila Real Online"><meta property="og:locale" content="pt_PT"><meta property="og:type" content="${r.type || "website"}">
<meta property="og:title" content="${escHtml(r.title || e || "Vila Real Online")}"><meta property="og:description" content="${escHtml(m)}"><meta property="og:url" content="${escHtml(f)}">
<meta property="og:image" content="${escHtml(b)}">${r.image ? "" : `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A Casa de Mateus, em Vila Real, refletida no lago">`}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo.svg?v=${VERSAO_ASSETS}" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png?v=${VERSAO_ASSETS}">
<link rel="preload" href="/assets/inter-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/playfair-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSAO_ASSETS}">${n}\n</head><body>\n<a class="skip" href="#conteudo">Saltar para o conteúdo</a>\n<header class="top"><div class="wrap"><a class="brand" href="/" aria-label="Vila Real Online, página inicial">${LOGO_MARCA}<span>Vila Real Online</span></a>
${c ? "" : `<nav class="topnav" aria-label="Secções">${TOPNAV.map(([L, ia, $]) => `<a href="${L}"${$ === t ? ' aria-current="page"' : ""}>${ia}</a>`).join("")}</nav>`}
${c ? "" : h ? `<a class="menu-btn" href="/" data-back aria-label="Fechar">${icone("x", 20)}<span>Fechar</span></a>` : `<div class="top-r"><a class="icon-btn" href="/menu" aria-label="Menu e pesquisa">${icone("menu", 22)}<span>Menu</span></a>${["/obrigado", "/confirmar", "/sair"].includes(a) ? "" : `<a class="top-nl${a === "/" ? " o" : ""}" href="/newsletter">Newsletter</a>`}</div>`}</div></header>
<main id="conteudo"><div class="${a === "/mapa" || a === "/" ? "" : "wrap" + (largo(a) ? " wide" : c ? "" : " col")}">${s}</div></main>
${a === "/mapa" || c ? "" : rodape()}
<script defer src="/assets/app.js?v=${VERSAO_ASSETS}"><\/script>${waToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${waToken}"}'><\/script>` : ""}
</body></html>`;
}

// O ícone também leva a versão: o navegador guarda-o um ano e mostrava o antigo, em bordô (30 dez 2026).
var VERSAO_ASSETS = "34";

var waToken = "";

var turnstileSiteKey = "";

var definirWaToken = (e) => {
  waToken = e || "";
};

function definirTurnstileSiteKey(v) {
  turnstileSiteKey = v;
}

// Instagram e Facebook, no rodapé de todas as páginas, em /newsletter, no menu e depois de confirmar.
var redes = () =>
  `<div class="redes"><a href="${INSTAGRAM}" rel="noopener me" target="_blank">${icone("instagram", 20)}<span>Instagram</span></a><a href="${FACEBOOK}" rel="noopener me" target="_blank">${icone("facebook", 20)}<span>Facebook</span></a></div>`;

function rodape() {
  return `<footer class="foot"><div class="wrap"><div class="slogan">${LOGO_MARCA}<span>Todas as quintas, o que vale a pena fazer em Vila Real.</span></div>\n<div class="grid">${[
    ["/agenda", "Agenda"],
    ["/newsletter", "Newsletter"],
    ["/util", "Guia útil"],
    ["/negocios", "Negócios"],
    ["/estudantes", "Estudantes"],
    ["/sobre", "Sobre e contacto"],
  ]
    .map(([o, a]) => `<a href="${o}">${a}</a>`)
    .join(
      "",
    )}</div>\n${redes()}<div class="legal"><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a><a href="/cookies">Cookies</a></div>\n<p>Este site não usa cookies de publicidade.<br>© ${new Date().getFullYear()} Vila Real Online</p></div></footer>`;
}

var tagExemplo = (e) => (e ? '<span class="tag ex">Exemplo</span>' : "");

// «Desde 7 € (caminhada grátis até aos 12 anos)» não é um evento grátis: havendo um valor em euros, mostra-se o preço.
var eGratis = (e) => /gr[a\u00e1]t|livre|^0\s*\u20ac?$/i.test(e || "") && !/\u20ac\s*\d|(?:[1-9]\d*(?:[.,]\d+)?|0[.,]\d*[1-9]\d*)\s*(?:\u20ac|eur)/i.test(e);

var tagPreco = (e) =>
  e
    ? eGratis(e)
      ? '<span class="tag g">Grátis</span>'
      : `<span class="tag">${escHtml(String(e).replace(/^(desde [^(]+?)\s*\(.*$/i, "$1"))}</span>`
    : "";

// O único formulário de inscrição do site (29 dez 2026): um campo e um botão. O consentimento é a frase junto ao botão,
// aprovada em /newsletter a 28 dez 2026; o texto guardado em consent_text é o mesmo.
// O botão tem de ser filho direto do formulário: o app.js põe a verificação antirrobô imediatamente antes dele.
function formNewsletter(id, origem, tipo = "") {
  return `<form class="nf${tipo ? " t" : ""}" method="post" action="/subscrever?f=${encodeURIComponent(origem)}" data-sub><label for="${id}-email">O seu email</label><input class="inp" id="${id}-email" type="email" name="email" required autocomplete="email" placeholder="${tipo ? "O seu email" : "nome@exemplo.pt"}" aria-describedby="${id}-msg ${id}-nota"><input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="hidden" name="consent" value="1"><button class="btn" type="submit">Quero receber</button><p class="msg" id="${id}-msg" role="status"></p><p class="nf-s" id="${id}-nota">${tipo ? "Ao carregar, aceita receber os nossos emails. O primeiro é para confirmar. Sai com um clique." : "Grátis. Ao carregar, aceita receber os nossos emails. O primeiro é para confirmar. Sai com um clique."} <a href="/privacidade">Privacidade</a></p></form>`;
}

// O topo com fotografia (30 dez 2026): Casa de Mateus, de Michael Gaylard, licença CC BY 2.0, que obriga a manter o crédito.
// https://commons.wikimedia.org/wiki/File:Entrance_and_Reflecting_Pond_(52648930265).jpg
// Recortada e com a cor acertada; os ficheiros estão em /ilustracoes.
var topoFoto = (texto, form) =>
  `<section class="hr"><picture><source media="(max-width:899px) and (max-aspect-ratio:1/1)" srcset="/assets/edicoes/topo-alto.jpg"><img src="/assets/edicoes/topo-largo.jpg" alt="A Casa de Mateus, em Vila Real, refletida no lago" fetchpriority="high"></picture>
<div class="hr-t"><h1>Todas as quintas, o que vale a pena fazer em Vila Real</h1><p>${texto}</p>
${form}</div><small class="hr-c">Fotografia: <a href="https://commons.wikimedia.org/wiki/File:Entrance_and_Reflecting_Pond_(52648930265).jpg" rel="noopener" target="_blank">Michael Gaylard</a>, <a href="https://creativecommons.org/licenses/by/2.0/" rel="noopener license" target="_blank">CC BY 2.0</a>, editada</small></section>`;

var CSS_TOPO = `.top{position:absolute;left:0;right:0;background:none;border:0;color:#fff}.top .brand,.top .brand:hover,.top .topnav a,.top .icon-btn{color:#fff;border-color:rgba(255,255,255,.5)}.top .mark path{fill:#fff}.top .topnav a:hover,.top .icon-btn:hover{color:#fff;background:rgba(255,255,255,.14)}.top-nl{display:none}@media(min-width:900px){.top .wrap{max-width:1120px}.top .top-r{margin-left:-14px}}
.hr{position:relative;display:flex;align-items:flex-end;min-height:min(780px,100svh);background:#1a2530;color:#fff;overflow:hidden}
.hr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}
.hr::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,24,33,.5) 0,rgba(16,24,33,0) 18%,rgba(16,24,33,0) 34%)}
.hr-t::before{content:"";position:absolute;z-index:-1;inset:-64px 0 0;background:linear-gradient(180deg,rgba(16,24,33,0) 0,rgba(16,24,33,.5) 64px,rgba(16,24,33,.66) 190px,rgba(16,24,33,.92) 100%)}
@media(max-width:899px) and (min-aspect-ratio:1/1){.hr img{object-position:60% 45%}}
.hr-c{position:absolute;z-index:1;right:12px;bottom:6px;font-size:11px;line-height:1.4;color:rgba(255,255,255,.86);text-shadow:0 0 6px rgba(16,24,33,.9)}.hr-c a{color:inherit}
.hr-t{position:relative;z-index:1;width:100%;padding:76px 20px 40px}
.hr h1{font-size:clamp(2.25rem,1.6rem + 3vw,4.25rem);line-height:1.04;letter-spacing:-.025em;text-wrap:balance}
.hr-t>p{margin-top:12px;font-size:18px;line-height:1.45;max-width:32em}
.nf.t{margin-top:20px}.nf.t label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.nf.t .inp,.nf.t .btn{height:56px;border-radius:8px;font-size:17px}.nf.t .inp{border:0;background:#fff;padding:0 18px}.nf.t .btn{background:#b24a2d}.nf.t .btn:hover{background:#96391f}
.nf.t .inp:focus{outline:0;box-shadow:0 0 0 4px rgba(255,255,255,.45)}.nf.t .inp:-webkit-autofill{-webkit-text-fill-color:#1f2d3d;box-shadow:inset 0 0 0 99px #fff}.nf.t .inp:-webkit-autofill:focus{box-shadow:inset 0 0 0 99px #fff,0 0 0 4px rgba(255,255,255,.45)}
.nf.t .nf-s{grid-row:5;color:rgba(255,255,255,.82);font-size:14px}.nf.t .nf-s a{color:#fff}.nf.t .msg{grid-row:4}.nf.t .msg.err{color:#ffc9b8}
@media(min-width:900px){.hr{align-items:center;min-height:min(820px,92svh)}.hr img{object-position:50% 40%}
.hr::after{background:linear-gradient(180deg,rgba(16,24,33,.55) 0,rgba(16,24,33,0) 20%),linear-gradient(90deg,rgba(16,24,33,.88) 0,rgba(16,24,33,.78) 42%,rgba(16,24,33,0) 62%)}
.nf.t{position:relative}.nf.t::before{content:"";grid-column:1/-1;grid-row:2;background:#fff;border-radius:10px;box-shadow:0 12px 32px rgba(10,16,24,.28)}.nf.t .inp{position:relative;height:64px;background:none}@supports selector(:has(*)){.nf.t .inp:focus{box-shadow:none}.nf.t .inp:-webkit-autofill:focus{box-shadow:inset 0 0 0 99px #fff}.nf.t:has(.inp:focus)::before{box-shadow:0 0 0 4px rgba(255,255,255,.45),0 12px 32px rgba(10,16,24,.28)}}.nf.t .btn{position:relative;height:52px;min-height:52px;align-self:center;margin-right:6px}.hr-t::before{content:none}.hr-t{max-width:1120px;margin:0 auto;padding:64px 24px 0}.hr-t>*{max-width:560px}.hr-t>p{font-size:20px;max-width:26em}
}
@media(min-width:900px) and (max-width:1199px){.hr::after{background:linear-gradient(180deg,rgba(16,24,33,.55) 0,rgba(16,24,33,0) 20%),linear-gradient(90deg,rgba(16,24,33,.88) 0,rgba(16,24,33,.8) 540px,rgba(16,24,33,0) 760px)}}
`;

function caixaNewsletter(e = "Todas as quintas, o que vale a pena fazer em Vila Real", o = "nl", a = "", ultima = true) {
  return `<section class="nl" aria-label="Newsletter"><div class="wrap"><div><h2>${escHtml(e)}</h2><p>Três escolhas para a semana e uma história da terra, sem política nem polémicas.${ultima ? ' <a href="/newsletter/ultima">Leia a última edição</a>.' : ""}</p></div>${formNewsletter(o, a || o)}</div></section>`;
}

// Para depois de confirmar, quando o inscrito já não tem mais nada para fazer.
var LIGACAO_PARTILHA = "https://wa.me/?text=" + encodeURIComponent(
  "Todas as quintas, o que vale a pena fazer em Vila Real, com hora, sítio e preço. É grátis: https://vilareal.online/newsletter?utm_source=whatsapp&utm_medium=social&utm_campaign=confirmado",
);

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

// Sítios que o Google Maps conhece pelo nome: as coordenadas levavam à estrada do lado, e não à entrada (30 dez 2026).
var SITIOS = /^(casa de mateus|teatro de vila real)/i;
var linkDirecoes = (e, o, a) =>
  SITIOS.test(a || "")
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITIOS.exec(a)[0] + ", Vila Real")}`
    : e && o
    ? `https://www.google.com/maps/dir/?api=1&destination=${+e},${+o}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(/\bvila real\b/i.test(a || "") ? a : [a, "Vila Real"].filter(Boolean).join(", "))}`;

var MAPLIBRE_HEAD =
  '<link rel="stylesheet" href="/assets/maplibre-gl.css"><script defer src="/assets/maplibre-gl.js"><\/script>';

var mapaMini = (e, o, a) =>
  e && o
    ? `<div class="mapa-mini"><div class="mm" data-minimap data-lat="${+e}" data-lng="${+o}" role="img" aria-label="Mapa com a localização de ${escHtml(a)}"></div></div><p class="mapa-attr">Mapa: <a href="https://openfreemap.org" rel="noopener" target="_blank">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" rel="noopener" target="_blank">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">© OpenStreetMap</a></p>`
    : "";

// Recebe texto já escapado: telefones e emails passam a ligações.
var telLinks = (e) =>
  String(e || "").replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => `<a href="mailto:${m}">${m}</a>`).replace(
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
      body: '<section class="sec t stack"><h1 class="h1">Esta página não existe</h1><p>Pode ter mudado de endereço ou já não estar disponível.</p><form action="/pesquisa" method="get" role="search"><label class="sr" for="q404">Pesquisar no site</label><div class="search-form"><input class="inp" id="q404" type="search" name="q" placeholder="O que procura?" enterkeyhint="search" autocomplete="off"><button class="btn" style="width:auto;min-width:52px" type="submit" aria-label="Pesquisar">' + icone("search", 22) + '</button></div></form><a class="btn o" href="/agenda">Ver a agenda</a></section>' + caixaNewsletter(void 0, "404"),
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
  CSS_TOPO,
  topoFoto,
  ICONE_CATEGORIA,
  eGratis,
  MAPLIBRE_HEAD,
  VERSAO_ASSETS,
  caixaFonte,
  caixaNewsletter,
  definirTurnstileSiteKey,
  definirWaToken,
  etiquetaAberto,
  formNewsletter,
  linkDirecoes,
  mapaMini,
  miniData,
  LIGACAO_PARTILHA,
  largo,
  pagina,
  pagina404,
  redes,
  respostaAsset,
  respostaHtml,
  respostaJson,
  shareBlock,
  tagExemplo,
  tagPreco,
  telLinks,
};
