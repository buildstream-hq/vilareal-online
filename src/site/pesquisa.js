// Pesquisa no site, com tolerância a gralhas.
import { cartaoEvento } from "./agenda.js";
import {
  EMAIL_CONTACTO,
  dataLisboa,
  dbPrimeira,
  dbTodas,
  escHtml,
  escalaData,
  filtroPublicado,
  fmtTel,
  metrica,
  norm,
  somarDias,
} from "./base.js";
import { icone } from "./icones.js";
import { ICONE_CATEGORIA, caixaNewsletter, pagina } from "./layout.js";
import { negMatch, negTodos, tipoDe } from "./negocios.js";

var STOP = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "a",
  "o",
  "as",
  "os",
  "e",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "para",
  "por",
  "um",
  "uma",
  "com",
  "ao",
  "que",
  "onde",
  "fica",
  "qual",
  "quando",
  "como",
  "vila",
  "real",
]);

var qTokens = (q) =>
  norm(q)
    .split(/[^a-z0-9]+/)
    .filter((x2) => x2.length > 1 && !STOP.has(x2));

var hasAll = (h, q, exato) => q.length && q.every((t) => temToken(h, t, exato));

var SITE_IDX = [
  [
    "/util/farmacias",
    "pill",
    "Farmácia de serviço",
    "Qual está aberta agora, com telefone e mapa",
    "farmacia farmacias servico turno noite aberta medicamentos 1400",
  ],
  [
    "/util/saude",
    "hospital",
    "Saúde e urgências",
    "Hospital de São Pedro, SNS 24 e 112",
    "saude urgencia urgencias hospital sao pedro doente medico emergencia sns centro",
  ],
  [
    "tel:112",
    "phone",
    "112 — Número de emergência",
    "Ambulância, bombeiros e polícia",
    "emergencia 112 ambulancia bombeiros policia incendio acidente socorro inem",
  ],
  [
    "tel:808242424",
    "phone",
    "SNS 24 — 808 24 24 24",
    "Linha de saúde, 24 horas por dia",
    "sns 24 saude linha medico doente enfermeiro conselho",
  ],
  [
    "/util/autocarros",
    "bus",
    "Autocarros urbanos",
    "App UrbVR, horários em PDF e bilhetes",
    "autocarro autocarros bus urbanos transportes transporte horario horarios linha linhas paragem paragens urbvr bilhete passe",
  ],
  [
    "/util/loja-do-cidadao",
    "landmark",
    "Loja do Cidadão",
    "Morada, horário e telefone",
    "loja cidadao financas registos notariado documentos servicos publicos",
  ],
  [
    "/util/avisos",
    "triangle-alert",
    "Cortes e avisos",
    "Água, obras e estradas",
    "corte cortes agua obras estrada estradas transito aviso avisos",
  ],
  [
    "/util/contactos",
    "phone",
    "Contactos úteis",
    "Câmara Municipal, turismo e serviços",
    "contactos contacto telefones telefone camara municipal municipio turismo",
  ],
  [
    "/agenda/hoje",
    "calendar-days",
    "O que fazer hoje",
    "Eventos de hoje em Vila Real",
    "hoje agenda eventos fazer",
  ],
  [
    "/agenda/fim-de-semana",
    "calendar-days",
    "Agenda do fim de semana",
    "Concertos, teatro e atividades",
    "fim semana sabado domingo agenda eventos",
  ],
  [
    "/agenda/teatro-de-vila-real",
    "calendar-days",
    "Teatro de Vila Real",
    "Programação, bilhetes e bilheteira",
    "teatro municipal programacao espetaculos bilhetes bilheteira auditorio",
  ],
  [
    "/agenda",
    "calendar-days",
    "Agenda completa",
    "Concertos, teatro, cinema e festas",
    "agenda eventos concerto concertos teatro cinema espetaculo festa festas natal bila musica danca exposicao",
  ],
  [
    "/estudantes",
    "graduation-cap",
    "Estudantes",
    "Guia de chegada à UTAD",
    "estudante estudantes utad universidade academica",
  ],
  [
    "/estudantes/guia",
    "graduation-cap",
    "Guia de chegada à UTAD",
    "Alojamento, transportes, saúde e papelada",
    "utad chegada residencia residencias nif morada papelada caloiro quarto quartos alojamento arrendar arrendamento casa senhorio renda",
  ],
  [
    "/negocios",
    "store",
    "Negócios",
    "Diretório de comércio e serviços",
    "negocios negocio lojas loja comercio servicos diretorio restaurantes cafes",
  ],
  [
    "/negocios/adicionar",
    "plus",
    "Adicionar um negócio",
    "Grátis, revisto antes de publicar",
    "adicionar negocio registar empresa anunciar",
  ],
  ["/mapa", "map", "Mapa de Vila Real", "Eventos, farmácias e negócios no mapa", "mapa mapas localizacao"],
  [
    "/newsletter",
    "mail",
    "Newsletter",
    "O que vale a pena fazer em Vila Real, às quintas, no seu email",
    "newsletter email subscrever receber",
  ],
  [
    "/perguntas-frequentes",
    "info",
    "Perguntas frequentes",
    "Sobre a newsletter e o site",
    "perguntas frequentes duvidas ajuda faq cancelar",
  ],
  ["/sobre", "users", "Sobre e contacto", "Quem faz o Vila Real Online", "sobre quem contacto email responsavel"],
];

var SUGEST = ["Farmácia", "Hospital", "Autocarros", "Loja do Cidadão", "Concertos", "Restaurantes"];

var rowLink = (href, ic, titulo, sub, tel = "", nome = "") => {
  let ext = /^https?:/.test(href);
  return `<div class="res-row"><a href="${escHtml(href)}"${ext ? ' rel="noopener" target="_blank"' : ""}><span class="ibox v">${icone(ic, 22)}</span><span class="grow"><span class="b17">${escHtml(titulo)}${sub ? '<span class="sr">. </span>' : ""}</span>${sub ? `<span class="s15 sub">${escHtml(sub)}</span>` : ""}</span></a>${tel ? `<a class="call" href="tel:${escHtml(tel)}" aria-label="Ligar para ${escHtml(nome || titulo)}, ${escHtml(fmtTel(tel))}">${icone("phone", 18)}<span>${escHtml(fmtTel(tel))}</span></a>` : ""}</div>`;
};

var grupo = (ic, t, n, html) =>
  n
    ? `<h2 class="res-h">${icone(ic, 22)}<span class="grow">${t}</span><span class="cnt">${n}</span></h2>${html}`
    : "";

async function pesquisa_v1(env, url, cx) {
  let q = (url.searchParams.get("q") || "").trim().slice(0, 80),
    tk = qTokens(q),
    res = "",
    total = 0;
  if (q && tk.length) {
    let hoje = dataLisboa(),
      [ev, ng, ct, fs] = await Promise.all([
        dbTodas(
          env,
          `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 600`,
          hoje,
          somarDias(hoje, 730),
        ),
        negTodos(env),
        dbTodas(env, "SELECT * FROM contactos WHERE publicado=1 ORDER BY ordem, nome"),
        dbPrimeira(
          env,
          "SELECT * FROM farmacias_servico WHERE data=?1 ORDER BY id DESC LIMIT 1",
          escalaData(),
        ),
      ]),
      procura = (exato) => ({
        si: SITE_IDX.filter(([h, i, t, s, kw]) => hasAll(norm(t + " " + s + " " + kw), tk, exato)),
        cs: ct.filter((c) => hasAll(norm([c.nome, c.descricao, c.morada, c.grupo, c.telefone].join(" ")), tk, exato)),
        es: ev.filter((x2) =>
          hasAll(norm([x2.titulo, x2.local, x2.categoria, x2.descricao, x2.preco].join(" ")), tk, exato),
        ),
        ns: ng.filter((b) => negMatch(b, tk, exato)),
      }),
      certos = procura(true),
      { si, cs, es, ns } = certos.si.length + certos.cs.length + certos.es.length + certos.ns.length ? certos : procura(false),
      farmHit = hasAll("farmacia farmacias servico turno 1400", tk),
      urlCt = (c) =>
        ({
          saude: "/util/saude",
          loja: "/util/loja-do-cidadao",
          transportes: "/util/autocarros",
        })[c.grupo] || "/util/contactos";
    total = si.length + cs.length + es.length + ns.length + (farmHit && fs ? 1 : 0);
    let top =
      farmHit && fs
        ? rowLink(
            "/util/farmacias",
            "cross",
            `Farmácia de serviço agora: ${fs.nome}`,
            fs.ate || fs.morada || "",
            fs.telefone ? fs.telefone.replace(/\s/g, "") : "",
            fs.nome,
          )
        : farmHit
          ? rowLink(
              "tel:1400",
              "phone",
              "Farmácia de serviço agora: ligue 1400",
              "A linha das farmácias diz-lhe qual está aberta",
            )
          : "";
    ((res =
      grupo(
        "info",
        "Páginas do site",
        si.length + (top ? 1 : 0),
        top + si.map(([h, i, t, s]) => rowLink(h, i, t, s)).join(""),
      ) +
      grupo(
        "calendar-days",
        "Agenda",
        es.length,
        es
          .slice(0, 15)
          .map((x2) => cartaoEvento(x2))
          .join("") + (es.length > 15 ? '<a class="more" href="/agenda">Ver a agenda completa</a>' : ""),
      ) +
      grupo(
        "phone",
        "Contactos",
        cs.length,
        cs
          .map((c) =>
            rowLink(
              urlCt(c),
              "phone",
              c.nome,
              c.descricao || c.morada || "",
              c.telefone ? c.telefone.replace(/\s/g, "") : "",
              c.nome,
            ),
          )
          .join(""),
      ) +
      grupo(
        "store",
        "Negócios",
        ns.length,
        ns
          .slice(0, 30)
          .map((b) =>
            rowLink(
              `/negocios/${b.slug}`,
              ICONE_CATEGORIA[b.categoria] || "store",
              b.nome,
              [tipoDe(b) || b.categoria, b.morada].filter(Boolean).join(" · "),
              b.telefone ? b.telefone.replace(/\s/g, "") : "",
              b.nome,
            ),
          )
          .join("") +
          (ns.length > 30
            ? `<a class="more" href="/negocios?q=${encodeURIComponent(q)}">Ver os ${ns.length} negócios</a>`
            : ""),
      )),
      url.__nomet || (await metrica(env, total ? "pesquisa" : "pesquisa_vazia", norm(q), cx)));
  }
  let sug = `<div class="sug">${SUGEST.map((x2) => `<a class="chip" href="/pesquisa?q=${encodeURIComponent(x2)}">${x2}</a>`).join("")}</div>`,
    body = `<section class="sec t"><h1 class="h1">Pesquisar</h1><p class="lead">Farmácias, saúde, agenda, negócios e serviços de Vila Real.</p>\n<form class="mt14" action="/pesquisa" method="get" role="search"><label class="sr" for="pq">Pesquisar no site</label><div class="search-form"><input class="inp" id="pq" type="search" name="q" value="${escHtml(q)}" placeholder="Farmácia, hospital, concerto"${q ? "" : " autofocus"} enterkeyhint="search" autocomplete="off"><button class="btn" style="width:auto;min-width:52px" type="submit" aria-label="Pesquisar">${icone("search", 22)}</button></div></form>
${q ? `<p class="mt14" role="status"><strong>${total}</strong> ${total === 1 ? "resultado" : "resultados"} para «${escHtml(q)}»</p>` : `<p class="mt16 s15 sub">Procuras frequentes</p>${sug}`}
</section>
<section class="sec" style="padding-top:0">${q ? (total ? res : `<p class="empty mt16">Não encontrámos «${escHtml(q)}». Experimente outra palavra ou uma destas:</p>${sug}<p class="mt16 s15 sub">Não encontra o que procura? <a href="mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Procurei no site: " + q)}">Diga-nos</a> e acrescentamos.</p>`) : ""}</section>${caixaNewsletter(void 0, "pesquisa")}`;
  return pagina({
    title: q ? `«${q}» — Pesquisa` : "Pesquisar",
    desc: "Pesquise farmácias, saúde, agenda, negócios e serviços de Vila Real.",
    path: "/pesquisa",
    tab: "",
    body,
    noindex: !!q,
  });
}

[
  "aberto",
  "abertos",
  "aberta",
  "abertas",
  "agora",
  "perto",
  "proximo",
  "proxima",
  "melhor",
  "melhores",
  "bom",
  "boa",
  "barato",
  "barata",
  "hoje",
].forEach((x) => STOP.add(x));

function distanciaMax(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  var p = [],
    i,
    j;
  for (j = 0; j <= b.length; j++) p[j] = j;
  for (i = 1; i <= a.length; i++) {
    var c = [i],
      mn = i;
    for (j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (c[j] < mn) mn = c[j];
    }
    if (mn > max) return false;
    p = c;
  }
  return p[b.length] <= max;
}

function pareceIgual(h, t) {
  if (t.length < 5) return false;
  var max = t.length >= 8 ? 2 : 1,
    ws = h.split(/[^a-z0-9]+/);
  for (var x of ws) {
    if (x.length < 4) continue;
    if (distanciaMax(t, x, max)) return true;
    if (x.length > t.length + 1 && distanciaMax(t, x.slice(0, t.length), max)) return true;
  }
  return false;
}

// «exato» desliga a procura por parecença: «natal» trazia «Catalão» mesmo havendo eventos de Natal.
var temToken = (h, t, exato) =>
  h.includes(t) || (t.length > 3 && t.endsWith("s") && h.includes(t.slice(0, -1))) || (!exato && pareceIgual(h, t));

async function pesquisa(e, url, cx) {
  var r = await pesquisa_v1(e, url, cx),
    q = (url.searchParams.get("q") || "").trim().slice(0, 80),
    tk = qTokens(q);
  if (tk.length < 2 || typeof r !== "string" || r.indexOf('<p class="empty mt16">') < 0) return r;
  var best = null,
    bn = 0;
  for (var t of tk.slice(0, 4)) {
    var r2 = await pesquisa_v1(
        e,
        {
          searchParams: new URLSearchParams({
            q: t,
          }),
          __nomet: 1,
        },
        cx,
      ),
      m = typeof r2 === "string" && r2.match(/<strong>(\d+)<\/strong> resultado/),
      n = m ? +m[1] : 0;
    if (n > bn) {
      bn = n;
      best = [t, r2];
    }
  }
  if (!best) return r;
  return best[1].replace(
    '<p class="mt14" role="status">',
    '<p class="mt14 aviso-pq" role="status">Não encontrámos resultados com todas as palavras de «' +
      escHtml(q) +
      "». Mostramos os resultados para «" +
      escHtml(best[0]) +
      '».</p><p class="mt14" role="status">',
  );
}

var ESTALT =
  '<div class="card mt14" style="padding:16px;display:flex;flex-direction:column;gap:8px"><span class="b17">Residências da UTAD</span><p class="s15">A UTAD tem residências universitárias de caráter social para estudantes deslocados, geridas pelos Serviços de Ação Social (SASUTAD). As candidaturas, os prazos e os preços estão no site dos SASUTAD.</p><div class="btns"><a class="btn sm o" href="https://www.sas.utad.pt" rel="noopener" target="_blank">Site dos SASUTAD</a></div><p class="s14 sub">Fonte: <a href="https://comunicacao.sas.utad.pt/Media/Default/Alojamento/2026_27/Despacho_RT_18_2026_Reg_RU.pdf" rel="noopener" target="_blank">Regulamento das Residências Universitárias da UTAD (despacho RT 18/2026)</a>. Verificado a 30 de novembro de 2026.</p></div>';

export { ESTALT, pesquisa, temToken };
