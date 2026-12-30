// Página do mapa e os dados que ela mostra.
import {
  CATEGORIAS_EVENTOS,
  dataLisboa,
  dbPrimeira,
  dbTodas,
  diaDaSemana,
  escalaData,
  filtroPublicado,
  fmtHora,
  maiuscula,
  slugify,
  somarDias,
} from "./base.js";
import { icone } from "./icones.js";
import { ICONE_CATEGORIA, MAPLIBRE_HEAD, VERSAO_ASSETS, miniData, pagina } from "./layout.js";
import { negTodos, tipoDe } from "./negocios.js";

// Lista ↔ mapa (auditoria P11, 10 dez 2026): aceita ?ver=eventos|negocios|util (a agenda ligava com ?ver=eventos e o mapa abria vazio)
// e ?categoria=<slug> vinda da agenda, que filtra os eventos no mapa e volta à mesma lista no botão «Lista».
function paginaMapa(url) {
  let o = url.searchParams.get("ver") || "";
  o = { eventos: "e", negocios: "n", util: "u" }[o] || o;
  let cs = (url.searchParams.get("categoria") || "").slice(0, 60),
    cn = (o === "" || o === "e") && CATEGORIAS_EVENTOS.find((c) => slugify(c) === cs);
  cn || (cs = "");
  let a = (r) => !o || o === r,
    t = (r, n, i) =>
      `<button class="chip" type="button" data-t="${r}" aria-pressed="${a(r)}"><span class="sw" style="background:${i}"></span><span>${n}</span></button>`,
    icons = {};
  for (let k2 of [
    "calendar-days",
    "store",
    "cross",
    "pill",
    "hospital",
    "landmark",
    "bus",
    "phone",
    ...Object.values(ICONE_CATEGORIA),
  ])
    icons[k2] = icone(k2, 20);
  let lista = o === "n" ? "/negocios" : o === "u" ? "/util" : "/agenda" + (cs ? "?categoria=" + cs : ""),
    s = `<div class="mapa-page"><h1 class="sr">Mapa de Vila Real</h1>
<div class="mapa-filtros" role="group" aria-label="O que mostrar no mapa">${t("e", cn ? "Eventos: " + cn : "Eventos", "#1f2d3d")}${t("n", "Negócios", "#7a6d5c")}${t("u", "Útil", "#4f6b3a")}</div>
<div id="map" role="region" aria-label="Mapa interativo"></div>
<span class="tag ex ex-mapa" id="mapa-ex" hidden style="background:#fff;height:28px">Inclui exemplos</span>
<a class="mapa-lista" href="${lista}">${icone("list", 20)}<span>Lista</span></a>\n<div class="sheet" id="sheet" role="dialog" aria-live="polite" aria-label="Detalhes do local"><button class="fechar" type="button" aria-label="Fechar">${icone("x", 20)}</button><div id="sheet-in"></div></div>\n<noscript><p class="sec">O mapa precisa de JavaScript. Veja a <a href="/agenda">agenda</a>, os <a href="/negocios">negócios</a> e o <a href="/util">guia útil</a> em lista.</p></noscript></div>\n<script type="application/json" id="mapa-cfg">${JSON.stringify(
      {
        IC: icons,
        cat: cs,
        on: {
          e: a("e"),
          n: a("n"),
          u: a("u"),
        },
      },
    ).replace(/</g, "\\u003c")}<\/script><script defer src="/assets/mapa.js?v=${VERSAO_ASSETS}"><\/script>`;
  return pagina({
    title: "Mapa",
    desc: "Mapa de Vila Real com eventos, negócios e pontos úteis: farmácias, hospital, Loja do Cidadão.",
    path: "/mapa",
    tab: "mapa",
    body: s,
    head: MAPLIBRE_HEAD,
  });
}

async function dadosMapa(env) {
  let o = dataLisboa(),
    [a, t, s] = await Promise.all([
      dbTodas(
        env,
        `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND lat IS NOT NULL AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY inicio LIMIT 100`,
        o,
        somarDias(o, 30),
      ),
      negTodos(env).then((L) => L.filter((b) => b.lat != null && b.lng != null)),
      dbTodas(env, "SELECT * FROM contactos WHERE publicado=1 AND lat IS NOT NULL"),
    ]),
    r = await dbPrimeira(
      env,
      "SELECT * FROM farmacias_servico WHERE data=?1 AND lat IS NOT NULL ORDER BY id DESC LIMIT 1",
      escalaData(),
    ),
    tel = (x2) => (x2 ? String(x2).replace(/\s/g, "") : void 0),
    n = [
      ...a.map((i) => ({
        t: "e",
        ic: "calendar-days",
        titulo: i.titulo,
        sub: `${maiuscula(diaDaSemana(i.inicio))}${i.hora ? ", " + fmtHora(i.hora) : ""}`,
        local: i.local,
        lat: i.lat,
        lng: i.lng,
        url: `/agenda/${i.slug}`,
        cat: slugify(i.categoria),
        ex: !!i.exemplo,
        mini: miniData(i.inicio),
      })),
      ...t.map((i) => ({
        t: "n",
        ic: ICONE_CATEGORIA[i.categoria] || "store",
        titulo: i.nome,
        sub: tipoDe(i) || i.categoria,
        local: i.morada,
        lat: i.lat,
        lng: i.lng,
        url: `/negocios/${i.slug}`,
        tel: tel(i.telefone),
        ex: !!i.exemplo,
      })),
      ...s.map((i) => ({
        t: "u",
        ic:
          {
            saude: "hospital",
            loja: "landmark",
            transportes: "bus",
            municipio: "landmark",
          }[i.grupo] || "phone",
        titulo: i.nome,
        sub: i.descricao,
        local: i.morada,
        lat: i.lat,
        lng: i.lng,
        tel: tel(i.telefone),
        url:
          {
            saude: "/util/saude",
            loja: "/util/loja-do-cidadao",
            transportes: "/util/autocarros",
          }[i.grupo] || "/util/contactos",
      })),
      ...(r
        ? [
            {
              t: "u",
              ic: "cross",
              titulo: "Farmácia de serviço: " + r.nome,
              sub: r.ate || "",
              local: r.morada,
              lat: r.lat,
              lng: r.lng,
              tel: tel(r.telefone),
              url: "/util/farmacias",
            },
          ]
        : []),
    ];
  n = n
    .map((i) => ((i.lat = +i.lat), (i.lng = +i.lng), i))
    .filter((i) => Number.isFinite(i.lat) && Number.isFinite(i.lng));
  return new Response(
    JSON.stringify({
      pontos: n,
      exemplos: n.some((i) => i.ex),
    }),
    {
      headers: {
        "content-type": "application/json",
        "cache-control": "public, max-age=300",
      },
    },
  );
}

export { dadosMapa, paginaMapa };
