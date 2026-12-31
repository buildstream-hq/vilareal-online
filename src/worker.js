// Vila Real Online: o site (rotas). Este módulo recebe cada pedido e encaminha-o para a página certa.
// O módulo principal do Worker é ../seo.js, que envolve este com segurança, cache e SEO.
import { rotasAdmin } from "./site/admin.js";
import { ficheiroIcs, natal, paginaAgenda, paginaEvento } from "./site/agenda.js";
import { ASSETS, FONTES_WOFF2, servirFonte, servirIlustracao } from "./site/assets.js";
import { CATEGORIAS_NEGOCIOS, SITE, dbTodas, slugify } from "./site/base.js";
import { paginaEstudantes } from "./site/estudantes.js";
import {
  adicionarNegocio,
  confGet,
  confPost,
  cspReport,
  eMetrica,
  legado,
  subscrever,
} from "./site/formularios.js";
import { paginaInicio } from "./site/inicio.js";
import {
  definirTurnstileSiteKey,
  definirWaToken,
  pagina,
  pagina404,
  respostaAsset,
  respostaHtml,
} from "./site/layout.js";
import { dadosMapa, paginaMapa } from "./site/mapa.js";
import { negTodos, paginaAdicionarNegocio, paginaNegocio, paginaNegocios, pfNeg } from "./site/negocios.js";
import { anuncioDe, paginaNewsletter, paginaObrigado, perfilGet, perfilPost, sairGet, sairPost } from "./site/newsletter.js";
import { pesquisa } from "./site/pesquisa.js";
import { paginaCookies, paginaMenu, paginaPrivacidade, paginaSobre, paginaTermos } from "./site/textos.js";
import { paginaUtil } from "./site/util.js";

async function sitemap(env) {
  let o = [
      "/",
      "/agenda",
      "/agenda/hoje",
      "/agenda/fim-de-semana",
      "/agenda/teatro-de-vila-real",
      "/natal",
      "/util",
      "/util/farmacias",
      "/util/saude",
      "/util/autocarros",
      "/util/loja-do-cidadao",
      "/util/avisos",
      "/util/contactos",
      "/negocios",
      "/negocios/adicionar",
      "/mapa",
      "/estudantes",
      "/estudantes/guia",
      "/newsletter",
      "/sobre",
      "/perguntas-frequentes",
      "/privacidade",
      "/termos",
      "/cookies",
      "/pesquisa",
    ],
    [a, t, s] = await Promise.all([
      dbTodas(env, "SELECT slug FROM eventos WHERE publicado=1 AND exemplo=0 AND slug IS NOT NULL"),
      negTodos(env).then((L) =>
        L.map((b) => ({
          slug: b.slug,
          categoria: b.categoria,
        })),
      ),
      dbTodas(env, "SELECT data FROM edicoes WHERE publicado=1"),
    ]),
    cc = Object.entries(t.reduce((m2, x3) => ((m2[x3.categoria] = (m2[x3.categoria] || 0) + 1), m2), {})).map(
      ([categoria, n2]) => ({
        categoria,
        n: n2,
      }),
    ),
    r = [
      ...o,
      ...CATEGORIAS_NEGOCIOS.filter(
        (n) => n !== "Outra" && cc.some((x2) => x2.categoria === n && x2.n > 0),
      ).map((n) => "/negocios/categoria/" + slugify(n)),
      ...a.map((n) => "/agenda/" + n.slug),
      ...t.filter((n) => n.slug).map((n) => "/negocios/" + n.slug),
      ...s.map((n) => "/newsletter/" + n.data),
    ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${r.map((n) => `<url><loc>${SITE}${String(n).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</loc></url>`).join("")}</urlset>`,
    {
      headers: {
        "content-type": "application/xml",
      },
    },
  );
}

var site = {
  async fetch(req, env, cx) {
    let a = new URL(req.url);
    if (a.hostname.startsWith("www."))
      return ((a.hostname = a.hostname.slice(4)), Response.redirect(a.toString(), 301));
    definirWaToken(env.WA_TOKEN);
    definirTurnstileSiteKey(env.TURNSTILE_SITEKEY || "");
    let t = a.pathname;
    if (t.length > 1 && (t.endsWith("/") || t.includes("//"))) {
      let n2 = new URL(a.toString());
      n2.pathname = t.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1");
      return Response.redirect(n2.toString(), 301);
    }
    if (req.method === "GET" && /^\/[a-z-]*[A-Z][A-Za-z-]*$/.test(t)) return Response.redirect(SITE + t.toLowerCase() + a.search, 301);
    try {
      if (t === "/admin" || t.startsWith("/admin/")) return await rotasAdmin(req, env, a);
      // Quartos retirados a 10 dez 2026: as ligações antigas vão para o alojamento no guia.
      if (t === "/estudantes/quartos" || t.startsWith("/estudantes/quartos/"))
        return Response.redirect(a.origin + "/estudantes/guia#alojamento", 301);
      if (req.method === "POST")
        return t === "/subscrever"
          ? await subscrever(req, env, cx)
          : t === "/confirmar"
            ? await confPost(req, env, cx)
            : t === "/perfil"
              ? await perfilPost(req, env)
            : t === "/sair"
              ? await sairPost(req, env)
            : t === "/negocios/adicionar"
              ? await adicionarNegocio(req, env)
              : t === "/e"
                  ? await eMetrica(req, env, cx)
                  : t === "/csp-report"
                    ? await cspReport(req, env)
                    : new Response("Método não permitido", {
                        status: 405,
                      });
      if (req.method !== "GET" && req.method !== "HEAD")
        return new Response("Método não permitido", {
          status: 405,
        });
      let s = ASSETS[t];
      if (s) return respostaAsset(s[0], s[1], s[2] !== false);
      if (FONTES_WOFF2[t]) return await servirFonte(t);
      let ilu = /^\/assets\/edicoes\/([a-z0-9-]{1,80})\.jpg$/.exec(t);
      if (ilu) return await servirIlustracao(ilu[1]);
      if (t === "/favicon.ico") return respostaAsset(...ASSETS["/assets/icon-180.png"]);
      if (t === "/index.html") return Response.redirect(SITE + "/", 301);
      if (t === "/robots.txt")
        return new Response(
          `User-agent: *
Allow: /
Disallow: /admin
Sitemap: ${SITE}/sitemap.xml
`,
          {
            headers: {
              "content-type": "text/plain",
            },
          },
        );
      if (t === "/sitemap.xml") return await sitemap(env);
      if (t === "/mapa.json") return await dadosMapa(env);
      let leg = legado(a);
      if (leg) return Response.redirect(leg, 301);
      let r = null;
      if (t === "/") r = await paginaInicio(env);
      else if (t === "/natal") r = await natal(env);
      else if (t === "/pesquisa") r = await pesquisa(env, a, cx);
      else if (t === "/agenda") r = await paginaAgenda(env, a);
      else if (t.startsWith("/agenda/")) {
        let n = t.slice(8);
        if (n.endsWith(".ics")) return (await ficheiroIcs(env, n.slice(0, -4))) || pagina404();
        r =
          ["hoje", "amanha", "fim-de-semana", "teatro-de-vila-real"].includes(n) || n.startsWith("categoria/")
            ? await paginaAgenda(env, a, n)
            : await paginaEvento(env, n);
      } else
        t === "/util" || t.startsWith("/util/")
          ? (r = await paginaUtil(env, t.slice(6)))
          : t === "/negocios" || t.startsWith("/negocios/categoria/")
            ? (r = await paginaNegocios(env, a, t.slice(10)))
            : t === "/negocios/adicionar"
              ? (r = paginaAdicionarNegocio(a, await pfNeg(env, a)))
              : t.startsWith("/negocios/")
                ? (r = await paginaNegocio(env, t.slice(10)))
                : t === "/mapa"
                  ? (r = paginaMapa(a))
                  : t === "/estudantes" || t.startsWith("/estudantes/")
                    ? (r = await paginaEstudantes(env, a, t.slice(12)))
                    : t === "/newsletter" || t.startsWith("/newsletter/")
                      ? (r = await paginaNewsletter(env, t.slice(12), anuncioDe(a)))
                      : t === "/confirmar"
                        ? (r = confGet(a))
                        : t === "/perfil"
                          ? (r = perfilGet(a))
                          : t === "/sair"
                          ? (r = sairGet(a))
                          : t === "/obrigado"
                          ? (r = paginaObrigado(!!env.RESEND_KEY))
                          : t === "/menu"
                            ? (r = paginaMenu())
                            : t === "/sobre"
                              ? (r = paginaSobre())
                              : t === "/privacidade"
                                ? (r = paginaPrivacidade())
                                : t === "/termos"
                                  ? (r = paginaTermos())
                                  : t === "/cookies" && (r = paginaCookies());
      return r ? respostaHtml(r) : pagina404();
    } catch (s) {
      return (
        console.error((s && s.stack) || s),
        respostaHtml(
          pagina({
            title: "Erro",
            path: "/erro",
            noindex: true,
            body: '<section class="sec t stack"><h1 class="h1">Algo correu mal</h1><p>Tente de novo dentro de instantes.</p><a class="btn" href="/">Ir para o início</a></section>',
          }),
          500,
        )
      );
    }
  },
};

export { site as default };

export { lembretes } from "./site/newsletter.js";
export { negSnap } from "./site/negocios.js";
