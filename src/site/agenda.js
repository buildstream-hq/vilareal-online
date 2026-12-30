// Agenda: listas, fichas de evento, calendário .ics, dados estruturados e a página de Natal.
import {
  CATEGORIAS_EVENTOS,
  DIAS_SEMANA,
  EMAIL_CONTACTO,
  MESES,
  SITE,
  agoraLisboa,
  anoDif,
  dataComAno,
  dataCurta,
  dataLisboa,
  dataLonga,
  dbPrimeira,
  dbTodas,
  diaDaSemana,
  diasAbertos,
  escHtml,
  evLongo,
  filtroPublicado,
  fimDeSemana,
  fmtHora,
  horEv,
  horaDia,
  hostOf,
  maiuscula,
  numDiaSemana,
  paraMinutos,
  porSlug,
  resumoHor,
  safeUrl,
  slugify,
  somarDias,
} from "./base.js";
import { icone } from "./icones.js";
import {
  caixaFonte,
  caixaNewsletter,
  eGratis,
  linkDirecoes,
  mapaMini,
  miniData,
  pagina,
  shareBlock,
  tagExemplo,
  tagPreco,
  telLinks,
} from "./layout.js";
import { nlForm } from "./newsletter.js";

// Página do Teatro (30 dez 2026): a programação que está na agenda, numa página só. Enche-se sozinha.
const TEATRO = "teatro-de-vila-real",
  noTeatro = (x) => /teatro (municipal )?de vila real/i.test(x.local || "");

async function paginaAgenda(env, url, a = "") {
  let t = dataLisboa(),
    s = t,
    r = somarDias(t, 400),
    n = "Agenda de Vila Real",
    lead = "O que há para fazer em Vila Real.",
    i = "",
    c = null;
  if (a === "hoje") ((r = t), (i = "hoje"), (n = "O que fazer hoje em Vila Real"));
  else if (a === "amanha") ((s = r = somarDias(t, 1)), (i = "amanha"), (n = "O que fazer amanhã em Vila Real"));
  else if (a === "fim-de-semana") (([s, r] = fimDeSemana(t)), (i = "fds"), (n = "O que fazer em Vila Real este fim de semana"));
  else if (a === TEATRO) ((i = "teatro"), (n = "Teatro de Vila Real: programação"));
  else if (a.startsWith("categoria/")) {
    if (((c = porSlug(CATEGORIAS_EVENTOS, a.slice(10))), !c)) return null;
    n = `Agenda: ${c} em Vila Real`;
  } else if (a) return null;
  let h = url.searchParams.get("categoria");
  !c && h && (c = porSlug(CATEGORIAS_EVENTOS, h) || null);
  // Título com a categoria também quando se filtra pela lista (10 dez 2026).
  c && !a.startsWith("categoria/") && (n = a ? `${n}: ${c}` : `Agenda: ${c} em Vila Real`);
  let d = url.searchParams.get("gratis") === "1",
    p = `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND COALESCE(fim,inicio)>=?1 AND inicio<=?2`,
    m = [s, r];
  // Lê todas as categorias para contar quantos eventos tem cada uma; o filtro da categoria é feito a seguir (10 dez 2026).
  p += " ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 400";
  let f = await dbTodas(env, p, ...m);
  // No fim de semana, uma exposição aberta só de segunda a sexta em horário de expediente não conta;
  // conta se abrir no sábado ou no domingo, ou se na sexta estiver aberta depois das 18h00.
  let sab = i === "fds" && r > s ? somarDias(r, -1) : s,
    sexta = ($) => sab > s && $.inicio <= s && (!$.fim || $.fim >= s) && (!horEv($) || /-(1[89]|2\d):/.test(horEv($)[4]));
  f = f.filter(($) => !evLongo($) || diasAbertos($, sab, r) || sexta($));
  if (i === "teatro") f = f.filter(noTeatro);
  let ag = agoraLisboa().min;
  f = f.filter(
    ($) => !($.inicio === t && (!$.fim || $.fim === $.inicio) && $.hora && paraMinutos($.hora) + 150 < ag),
  );
  d && (f = f.filter(($) => eGratis($.preco)));
  let NC = {};
  for (let $ of f) NC[$.categoria] = (NC[$.categoria] || 0) + 1;
  c && (f = f.filter(($) => $.categoria === c));
  let b = {};
  let LG = f.filter(evLongo);
  for (let $ of f) {
    if (evLongo($)) continue;
    let O = $.inicio < s ? s : $.inicio;
    (b[O] ||= []).push($);
  }
  if (i === "teatro") lead = resumoTeatro(f.filter(($) => !evLongo($))) || "A programação do Teatro Municipal de Vila Real, espetáculo a espetáculo.";
  else if (i && !c && !d) lead = resumoDatas(s, r, f.filter(($) => !evLongo($))) || lead;
  let L = a && !a.startsWith("categoria/") ? `/agenda/${a}` : "/agenda",
    j = ($) => {
      let O = new URLSearchParams();
      ($.cat && O.set("categoria", slugify($.cat)), $.g && O.set("gratis", "1"));
      let q = O.toString();
      return q ? "?" + q : "";
    },
    ia = `
<section class="sec t"><h1 class="h1">${escHtml(n)}</h1><p class="lead">${escHtml(lead)}</p></section>\n
<section class="sec" style="padding-top:18px" aria-label="Filtros"><div class="chips">
<a class="chip" href="/agenda/hoje${j({
      g: d,
    })}"${i === "hoje" ? ' aria-current="true"' : ""}>Hoje</a><a class="chip" href="/agenda/amanha${j({
      g: d,
    })}"${i === "amanha" ? ' aria-current="true"' : ""}>Amanhã</a><a class="chip" href="/agenda/fim-de-semana${j(
      {
        g: d,
      },
    )}"${i === "fds" ? ' aria-current="true"' : ""}>Fim de semana</a><a class="chip" href="/agenda/${TEATRO}${j({
      g: d,
    })}"${i === "teatro" ? ' aria-current="true"' : ""}>No Teatro</a>${i ? '<a class="chip" href="/agenda' + j({ g: d }) + '">Todas as datas</a>' : ""}</div>
<form method="get" action="${L}" style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px;margin-top:14px">${d ? '<input type="hidden" name="gratis" value="1">' : ""}
<div class="f grow" style="min-width:210px"><label for="agenda-categoria">Categoria</label><select class="inp" id="agenda-categoria" name="categoria" data-autosubmit><option value="">Todas as categorias</option>${CATEGORIAS_EVENTOS.map(($) => `<option value="${slugify($)}"${$ === c ? " selected" : NC[$] ? "" : " disabled"}>${$} (${NC[$] || 0})</option>`).join("")}</select></div>
<a class="chip" style="height:48px" href="${L}${j({
      cat: c,
      g: !d,
    })}"${d ? ' aria-current="true"' : ""}>Só grátis</a><noscript><button class="chip" type="submit">Filtrar</button></noscript></form></section>\n<section class="sec row-h" style="padding-top:14px"><span style="font-weight:700">${contagem(f.length - LG.length, LG.length)}</span></section>
${
  Object.keys(b).length || LG.length
    ? ((MIDN = 0), (MIDF = 0), Object.entries(b))
        .map(([$, O], ix) => {
          let q = new Date($ + "T12:00:00Z");
          return `<section class="sec" style="padding-top:12px"><h2 class="dia"><span class="n">${q.getUTCDate()}</span> <span><span>${DIAS_SEMANA[q.getUTCDay()]}</span> <span class="m">${MESES[q.getUTCMonth()]}${anoDif($) ? " de " + q.getUTCFullYear() : ""}</span></span></h2>${O.map(
            (re) =>
              cartaoEvento(re, {
                mini: false,
                semCat: !!c,
              }),
          ).join("")}</section>${i === "fds" ? (ix || (O.length < 2 && Object.keys(b).length < 2) ? "" : fdsNl()) : midNlSec((MIDN += O.length), f.length)}`;
        })
        .join("")
    : `<section class="sec"><p class="empty">${c || d ? `Não há eventos${d ? " grátis" : ""}${c ? ` na categoria ${escHtml(c)}` : ""} nestas datas. <a href="${L}">Tirar os filtros</a> ou ver <a href="/agenda">a agenda completa</a>.` : 'Ainda não há eventos publicados para estas datas. Experimente <a href="/agenda">todas as datas</a>.'}</p></section>`
}
${tambemADecorrer(LG)}${i === "teatro" ? infoTeatro() : ""}
<section class="sec"><p class="s15" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${icone("calendar-plus", 20)} <a href="webcal://vilareal.online/agenda.ics">Subscrever a agenda no seu calendário</a> <span class="sub">(atualiza-se sozinha)</span></p></section>\n<section class="sec"><p class="s15 sub">Falta aqui um evento? <a href="mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Evento para a agenda")}">Envie-nos por email.</a></p></section>
${(i === "fds" && f.length - LG.length > 1) || ((Object.keys(b).length || LG.length) && MIDF) ? "" : caixaNewsletter(void 0, "agenda")}`;
  return pagina({
    title: n,
    desc: "Concertos, feiras, desporto, teatro e festas em Vila Real. A agenda da semana num só sítio.",
    path: url.pathname,
    tab: "agenda",
    body: ia,
  });
}

function resumoTeatro(evs) {
  if (!evs.length) return "";
  let nomes = evs.slice(0, 3).map((x) => `${x.titulo} (${dataCurta(x.inicio)})`),
    lista = nomes.length > 1 ? nomes.slice(0, -1).join("; ") + " e " + nomes.at(-1) : nomes[0];
  return `A seguir no Teatro Municipal de Vila Real: ${lista}.`;
}

// Bilheteira: dados da página do Teatro, conferidos a 30 dez 2026.
function infoTeatro() {
  return `<section class="sec"><h2 class="h2">Bilhetes e bilheteira</h2><p class="mt6">Teatro Municipal de Vila Real, Alameda de Grasse, 5000-703 Vila Real. Bilheteira: <a href="tel:259320000">259 320 000</a>. Segunda das 14h00 às 20h00, terça a sábado das 14h00 às 22h00; fecha aos domingos e feriados. Os bilhetes também se compram na <a href="https://www.ticketline.pt/salas/sala/113" rel="noopener" target="_blank">Ticketline</a>.</p><p class="mt6 s14 sub">Fonte: <a href="https://www.teatrodevilareal.com" rel="noopener" target="_blank">Teatro de Vila Real</a>, conferido a 30 de dezembro de 2026. O Vila Real Online não pertence ao Teatro. As sessões só para escolas não entram nesta lista.</p></section>`;
}

// Uma frase com datas e nomes, tirada da agenda, para quem lê e para quem cita (30 dez 2026).
function resumoDatas(de, ate, evs) {
  if (!evs.length) return "";
  let dia = (x) => new Date(x + "T12:00:00Z"),
    dm = (x) => `${dia(x).getUTCDate()} de ${MESES[dia(x).getUTCMonth()]}`,
    mesmoMes = de.slice(0, 7) === ate.slice(0, 7),
    quando =
      de === ate ? dm(de) : `${mesmoMes ? dia(de).getUTCDate() : dm(de)} a ${dm(ate)}`,
    nomes = evs.slice(0, 3).map((x) => {
      let q = x.inicio < de ? de : x.inicio;
      let det = [de === ate ? "" : DIAS_SEMANA[dia(q).getUTCDay()], x.hora ? fmtHora(x.hora) : ""].filter(Boolean).join(", ");
      return x.titulo + (det ? ` (${det})` : "");
    }),
    lista = nomes.length > 1 ? nomes.slice(0, -1).join("; ") + " e " + nomes.at(-1) : nomes[0];
  return `${de === ate ? "Dia" : "De"} ${quando}: ${evs.length > 3 ? "entre outros, " : ""}${lista}.`;
}

function contagem(n, dec) {
  var e = n === 1 ? "1 evento" : n + " eventos";
  return dec ? (n ? e + " e mais " + dec + " a decorrer" : dec + " a decorrer") : e;
}

async function paginaEvento(env, o) {
  let a = await dbPrimeira(env, "SELECT * FROM eventos WHERE slug=?1 AND publicado=1", o);
  if (!a) return null;
  let pas = (a.fim || a.inicio) < dataLisboa(),
    gz = !pas && (await evGoogle(env, a.slug)),
    esg = !pas && /esgotad/i.test(a.preco || ""),
    ref = a.inicio < dataLisboa() ? dataLisboa() : a.inicio,
    dw = numDiaSemana(ref),
    fds = dw === 5 || dw === 6 || dw === 0,
    [t, s] = fds ? fimDeSemana(ref) : [ref, somarDias(ref, (7 - dw) % 7)],
    r = await dbTodas(
      env,
      `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND id<>?1 AND inicio BETWEEN ?2 AND ?3 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 3`,
      a.id,
      t,
      s,
    ),
    px = pas ? await proximosCat(env, a) : [],
    n = `${SITE}/agenda/${a.slug}`,
    i = shareBlock(
      "partilhar-evento",
      a.titulo,
      `${a.titulo} — ${dataLonga(a.inicio)}${a.hora ? ", " + fmtHora(a.hora) : ""}.`,
      n,
    ),
    c = {
      "@context": "https://schema.org",
      "@type": "Event",
      name: a.titulo,
      ...jsonLdEvento(a, n),
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: a.local || "Vila Real",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Vila Real",
          addressCountry: "PT",
        },
      },
      description: a.descricao || void 0,
      url: n,
    },
    h = `
<div class="back"><a href="/agenda">${icone("chevron-left", 20)}<span>Agenda</span></a></div>
<section class="sec" style="padding-top:14px;gap:10px;display:flex;flex-direction:column"><div class="tags">${a.categoria ? `<span class="tag">${escHtml(a.categoria)}</span>` : ""}${tagExemplo(a.exemplo)}</div><h1 class="h1">${escHtml(a.titulo)}</h1></section>${pas ? passadoBanner(a, px.length) + pxHtml(px) + ctaEvento2(a, "evento-passado") : ""}\n<section class="info-card" aria-label="Quando, onde e preço">\n<div>${icone("calendar-days")}<div class="grow"><span style="font-weight:700;line-height:1.3">${escHtml(dataLonga(a.inicio))}${a.fim && a.fim !== a.inicio ? ` a ${escHtml(dataLonga(a.fim).toLowerCase())}` : ""}</span>${horaFicha(a)}</div></div>
${a.local ? `<div>${icone("map-pin")}<div class="grow"><span style="font-weight:700;line-height:1.3">${escHtml(a.local)}</span><a class="s15 link44" style="font-weight:600" href="${linkDirecoes(a.lat, a.lng, a.local)}" rel="noopener" target="_blank">Como chegar</a>${noTeatro(a) ? `<a class="s15 link44" style="font-weight:600" href="/agenda/${TEATRO}">Programação do Teatro</a>` : ""}</div></div>` : ""}
${a.preco ? `<div>${icone("ticket")}<div class="grow"><span style="font-weight:700;line-height:1.3">${escHtml(a.preco)}</span></div></div>` : ""}\n</section>\n${esg ? ctaEvento2(a, "evento-esgotado") : ""}<section class="sec stack acoes" style="padding-top:16px" aria-label="Ações"${pas ? " hidden" : ""}>
${safeUrl(a.bilhetes) && !/esgotad/i.test(a.preco || "") ? `<a class="btn" href="${escHtml(safeUrl(a.bilhetes))}" rel="noopener" target="_blank">${icone("ticket", 20)}<span>${a.categoria === "Desporto e ar livre" || eGratis(a.preco) ? "Inscrever-se" : "Comprar bilhetes"}</span></a>` : ""}${esg ? "" : `<a class="btn${safeUrl(a.bilhetes) ? " o" : ""}" href="/agenda/${escHtml(a.slug)}.ics">${icone("calendar-plus", 20)}<span>Guardar no calendário</span></a>`}<div>${i.btn}${i.menu}</div></section>
${gz && !esg ? ctaEvento2(a, "evento-google") : ""}${a.descricao ? `<section class="sec stack" style="padding-top:24px"><h2 class="h2">Sobre o evento</h2><p style="line-height:1.55">${telLinks(escHtml(a.descricao))}</p></section>` : ""}
${pas || gz || esg ? "" : ctaEvento2(a)}${pas ? "" : mapaMini(a.lat, a.lng, a.local)}
${OaEv(a)}
${!pas && r.length ? `<section class="sec"><h2 class="h2" style="margin-bottom:6px">${fds ? "No mesmo fim de semana" : "Também esta semana"}</h2>${r.map((d) => cartaoEvento(d)).join("")}</section>` : ""}
<script type="application/ld+json">${JSON.stringify(c).replace(/</g, "\\u003c")}<\/script>`;
  return pagina({
    title: tituloEv(a),
    desc: `${dataLonga(a.inicio)}${a.hora ? ", " + fmtHora(a.hora) : ""}${a.local ? " · " + a.local : ""}. Agenda de Vila Real.`,
    path: `/agenda/${a.slug}`,
    tab: "agenda",
    body: h,
    og: {
      type: "article",
    },
  });
}

async function ficheiroIcs_v1(env, o) {
  let a = await dbPrimeira(env, "SELECT * FROM eventos WHERE slug=?1 AND publicado=1", o);
  if (!a) return null;
  let t = a.inicio.replace(/-/g, ""),
    s = a.hora ? a.hora.replace(":", "").slice(0, 4) + "00" : null,
    r = (i) =>
      String(i || "")
        .replace(/[\\;,]/g, (c) => "\\" + c)
        .replace(/\r\n|\r|\n/g, "\\n"),
    n = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vila Real Online//PT",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:evento-${a.id}@vilareal.online`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      s ? `DTSTART;TZID=Europe/Lisbon:${t}T${s}` : `DTSTART;VALUE=DATE:${t}`,
      s
        ? `DTEND;TZID=Europe/Lisbon:${(a.fim || a.inicio).replace(/-/g, "")}T${String(Math.min(23, +s.slice(0, 2) + 2)).padStart(2, "0")}${s.slice(2)}`
        : `DTEND;VALUE=DATE:${somarDias(a.fim || a.inicio, 1).replace(/-/g, "")}`,
      `SUMMARY:${r(a.titulo)}`,
      `LOCATION:${r((a.local || "") + ", Vila Real")}`,
      `DESCRIPTION:${r(
        (a.descricao || "") +
          `
` +
          SITE +
          "/agenda/" +
          a.slug,
      )}`,
      `URL:${SITE}/agenda/${a.slug}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
  return new Response(
    n.join(`\r
`),
    {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "content-disposition": `attachment; filename="${slugify(a.slug) || "evento"}.ics"`,
      },
    },
  );
}

function jsonLdEvento(a, n) {
  var off = function (d) {
    try {
      var s = new Date(d + "T12:00:00Z").toLocaleString("en-US", {
        timeZone: "Europe/Lisbon",
        timeZoneName: "shortOffset",
      });
      var m = s.match(/GMT([+-]\d+)?/);
      var h = m && m[1] ? +m[1] : 0;
      return (h < 0 ? "-" : "+") + String(Math.abs(h)).padStart(2, "0") + ":00";
    } catch (e) {
      return "";
    }
  };
  var o = {
    startDate: a.inicio + (a.hora ? "T" + a.hora + off(a.inicio) : ""),
    endDate: a.fim || a.inicio,
    eventStatus: "https://schema.org/EventScheduled",
  };
  if (a.preco) {
    var p = String(a.preco),
      v = null;
    if (eGratis(p)) v = "0";
    else {
      var m = p.match(/(\d+(?:[.,]\d+)?)\s*€/);
      if (m) v = m[1].replace(",", ".");
    }
    if (v !== null)
      o.offers = {
        "@type": "Offer",
        price: v,
        priceCurrency: "EUR",
        url: a.bilhetes || n,
      };
  }
  var h = "";
  try {
    h = new URL(a.fonte_url).hostname.replace(/^www\./, "");
  } catch (e) {}
  var O = {
    "teatrodevilareal.com": ["Teatro de Vila Real", "https://www.teatrodevilareal.com"],
    "eventos.utad.pt": ["UTAD — Universidade de Trás-os-Montes e Alto Douro", "https://www.utad.pt"],
    "cm-vilareal.pt": ["Câmara Municipal de Vila Real", "https://www.cm-vilareal.pt"],
  }[h];
  if (O)
    o.organizer = {
      "@type": "Organization",
      name: O[0],
      url: O[1],
    };
  return o;
}

var MIDN = 0;

async function natal(env) {
  var hoje = dataLisboa(),
    de = hoje > "2026-12-01" ? hoje : "2026-12-01";
  var prog = await dbTodas(
    env,
    "SELECT * FROM eventos WHERE publicado=1 AND verificado=1 AND exemplo=0 AND programa='bila-natal-2026' AND COALESCE(fim,inicio)>=?1 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 100",
    hoje,
  );
  var ev = await dbTodas(
    env,
    "SELECT * FROM eventos WHERE publicado=1 AND verificado=1 AND exemplo=0 AND COALESCE(programa,'')<>'bila-natal-2026' AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 200",
    de,
    somarDias(de, 10),
  );
  var cards = function (a, op) {
    return a
      .map(function (x) {
        return cartaoEvento(x, op);
      })
      .join("");
  };
  var dd = function (d) {
    return new Date(d + "T12:00:00Z");
  };
  var longo = function (x) {
    return x.fim && x.fim !== x.inicio && dd(x.fim) - dd(x.inicio) > 2 * 864e5;
  };
  var mes = prog.filter(longo),
    dia = prog.filter(function (x) {
      return !longo(x);
    });
  var grp = [],
    last = null;
  dia.forEach(function (x) {
    var d = x.inicio < hoje ? hoje : x.inicio;
    if (d !== last) {
      grp.push([d, []]);
      last = d;
    }
    grp[grp.length - 1][1].push(x);
  });
  var tit = function (d) {
    var a = dd(d);
    return (
      DIAS_SEMANA[a.getUTCDay()] +
      ", " +
      a.getUTCDate() +
      " de " +
      MESES[a.getUTCMonth()] +
      (anoDif(d) ? " de " + a.getUTCFullYear() : "")
    );
  };
  var conf = prog.reduce(function (m, x) {
    var z = String(x.verificado_em || "").slice(0, 10);
    return z > m ? z : m;
  }, "");
  var confT = "";
  if (conf) {
    var ca = dd(conf);
    confT = ca.getUTCDate() + " de " + MESES[ca.getUTCMonth()] + " de " + ca.getUTCFullYear();
  }
  var sh = shareBlock(
    "partilhar-natal",
    "Bila Natal 2026 em Vila Real",
    "O programa completo do Bila Natal 2026 em Vila Real, dia a dia.",
    "https://vilareal.online/natal",
  );
  var b =
    '<section class="sec t"><h1 class="h1">Bila Natal 2026: o programa</h1><p class="lead">O que falta do programa de Natal do Município de Vila Real, que acaba a 9 de janeiro. Só publicamos o que está confirmado na fonte.</p><div class="mt14">' +
    sh.btn +
    sh.menu +
    "</div></section>" +
    (mes.length
      ? '<section class="sec"><h2 class="h2">A decorrer</h2>' + cards(mes, { mini: false }) + "</section>"
      : "") +
    (grp.length
      ? '<section class="sec"><h2 class="h2">Dia a dia</h2>' +
        grp
          .map(function (g) {
            return (
              '<h3 style="font-size:18px;margin:20px 0 4px">' + escHtml(tit(g[0])) + "</h3>" + cards(g[1], { mini: false })
            );
          })
          .join("") +
        "</section>"
      : "") +
    (prog.length
      ? ""
      : '<section class="sec"><p class="empty">O programa do Bila Natal entra aqui assim que for confirmado na fonte.</p></section>') +
    '<section class="sec"><p class="s15 sub">Fonte: <a href="https://www.facebook.com/municipiovilareal/posts/pfbid02ZAXmYtkrzzk18QXfjRKFxizJY2x9CBNN7T1JPU8fiACmxDtbv9t1CFFXr9VyxsJGl" rel="noopener" target="_blank">programa publicado pelo Município de Vila Real</a>' +
    (confT ? "; conferido a " + confT : "") +
    '. Cada evento tem a sua fonte na página do evento. <a href="/corrigir">Viu algo errado?</a></p></section>' +
    caixaNewsletter("Depois do Natal, continuamos todas as quintas", "natal") +
    '<section class="sec"><h2 class="h2">Mais agenda, para os próximos dias</h2>' +
    cards(
      ev.filter(function (x) {
        return !evLongo(x);
      }),
    ) +
    '<div class="chips mt14"><a class="chip" href="/agenda">Toda a agenda</a><a class="chip" href="/agenda/fim-de-semana">Este fim de semana</a></div></section>';
  return pagina({
    title: "Bila Natal 2026: o programa completo",
    desc: "O programa do Bila Natal 2026 em Vila Real, dia a dia: iluminação, presépios, Mercado de Natal, Parada do Pai Natal e Passagem de Ano. Com fonte oficial.",
    path: "/natal",
    tab: "agenda",
    body: b,
  });
}

var MIDF = 0;

function cartaoEvento(e, op) {
  var mini = !(op && op.mini === false),
    lg = evLongo(e),
    hj = dataLisboa(),
    ref = e.inicio < hj ? hj : e.inicio,
    sub,
    col,
    cl = "hora";
  if (lg) {
    var hr = resumoHor(horEv(e));
    sub =
      (e.inicio > hj ? "De " + dataCurta(e.inicio) + " a " + dataCurta(e.fim) : "Até " + dataCurta(e.fim)) +
      (hr ? " · " + hr : "");
    col = horaDia(e, ref);
    if (!col) {
      col = "até " + dataCurta(e.fim);
      cl = "hora sem";
    } else if (col === "Fechado") cl = "hora sem";
  } else {
    sub =
      maiuscula(diaDaSemana(e.inicio)) +
      (anoDif(e.inicio) ? ", " + dataComAno(e.inicio) : "") +
      (e.hora ? ", " + fmtHora(e.hora) : "");
    col = fmtHora(e.hora);
    if (!col) {
      col = "Hora por anunciar";
      cl = "hora sem";
    }
  }
  return (
    '<a class="ev" href="/agenda/' +
    escHtml(e.slug) +
    '">' +
    (mini ? miniData(ref) : '<span class="' + cl + '">' + escHtml(col) + '<span class="sr">, </span></span>') +
    '\n<div class="grow" style="gap:2px">' +
    // Categoria por cima do título (10 dez 2026); não aparece em «Outros» nem nas páginas já filtradas por categoria.
    (e.categoria && e.categoria !== "Outros" && !(op && op.semCat) ? '<span class="ev-cat">' + escHtml(e.categoria) + '<span class="sr">: </span></span>' : "") +
    '<span class="b17">' +
    escHtml(e.titulo) +
    // Separadores escondidos para leitores de ecrã não lerem os textos colados (10 dez 2026).
    '<span class="sr">. </span></span>' +
    // Num programa de vários dias sem horário, a coluna já diz «até 9 jan».
    (mini || (lg && (hr || e.inicio > hj || !/^até /.test(col))) ? '<span class="s15 sub">' + escHtml(sub) + '<span class="sr">. </span></span>' : "") +
    (e.local ? '<span class="s15 sub">' + escHtml(e.local) + '<span class="sr">. </span></span>' : "") +
    '\n<div class="tags mt6">' +
    tagPreco(e.preco) +
    tagExemplo(e.exemplo) +
    "</div></div></a>"
  );
}

async function semanaEv(env, o) {
  return dbTodas(
    env,
    `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 100`,
    o,
    somarDias(o, 7),
  );
}

function semanaHtml(n, parte) {
  var hj = dataLisboa(),
    agora = agoraLisboa().min,
    ref = (x) => (x.inicio < hj ? hj : x.inicio);
  var cur = n
    .filter((x) => !evLongo(x))
    .filter((x) => x.categoria !== "Conferências e formação")
    .filter(
      (x) =>
        !(ref(x) === hj && (!x.fim || x.fim === x.inicio) && x.hora && paraMinutos(x.hora) + 150 < agora),
    );
  cur.sort((a, b) => {
    var ra = ref(a),
      rb = ref(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    var ha2 = a.hora || "99",
      hb = b.hora || "99";
    return ha2 < hb ? -1 : ha2 > hb ? 1 : 0;
  });
  var lg = n.filter(evLongo),
    esc = cur.filter((x) => x.destaque == 1).slice(0, 3),
    rest = cur.filter((x) => esc.indexOf(x) < 0).slice(0, 5),
    h = "";
  // parte: "escolhas" devolve só as escolhas da semana; "resto" devolve tudo menos elas (início, 10 dez 2026).
  var escBloco = esc.length
    ? '<div class="escolhas mt14"><p class="k-esc">As escolhas da semana</p>' +
      esc.map((x) => cartaoEvento(x)).join("") +
      "</div>"
    : "";
  if (parte === "escolhas") return escBloco;
  // «lista» (início, 29 dez 2026): os cinco primeiros, sem escolhas à parte nem exposições.
  if (parte === "lista") rest = cur.slice(0, 5);
  else if (parte !== "resto") h += escBloco;
  h += rest.length
    ? rest.map((x) => cartaoEvento(x)).join("")
    : esc.length && parte !== "lista"
      ? ""
      : '<p class="empty mt14">Ainda não há eventos confirmados para os próximos dias. Veja a <a href="/agenda">agenda completa</a>.</p>';
  if (parte !== "lista" && lg.length)
    h +=
      '<div class="decorrer mt14"><span class="dec-t">A decorrer</span><ul>' +
      lg
        .slice(0, 6)
        .map(
          (x) =>
            '<li><a href="/agenda/' +
            escHtml(x.slug) +
            '">' +
            escHtml(x.titulo) +
            '</a><span class="sub">' +
            (x.inicio > hj ? "de " + dataCurta(x.inicio) + " " : "") +
            "até " +
            dataCurta(x.fim) +
            "</span></li>",
        )
        .join("") +
      "</ul></div>";
  return h;
}

async function proximosCat(env, a) {
  var hj = dataLisboa(),
    r = await dbTodas(
      env,
      `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND id<>?1 AND inicio>=?2 AND categoria=?3 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 3`,
      a.id,
      hj,
      a.categoria || "",
    );
  if (r.length < 3) {
    var m = await dbTodas(
      env,
      `SELECT * FROM eventos WHERE ${filtroPublicado("eventos")} AND id<>?1 AND inicio>=?2 ORDER BY inicio, COALESCE(NULLIF(hora,''),'99') LIMIT 8`,
      a.id,
      hj,
    );
    for (var x of m) {
      if (r.length >= 3) break;
      if (!r.some((z) => z.id === x.id) && !evLongo(x)) r.push(x);
    }
  }
  r.sort((x, y) => (x.inicio + (x.hora || "99")).localeCompare(y.inicio + (y.hora || "99")));
  return r;
}

function passadoBanner(a, prox) {
  return (
    '<section class="sec" style="padding-top:12px"><p class="passado" role="note"><strong>Este evento já aconteceu.</strong> Foi ' +
    (a.fim && a.fim !== a.inicio
      ? "de " + escHtml(dataComAno(a.inicio)) + " a " + escHtml(dataComAno(a.fim))
      : "a " + escHtml(dataComAno(a.inicio))) +
    "." + (prox ? " Estes são os próximos:" : "") + "</p></section>"
  );
}

function pxHtml(px) {
  return px.length
    ? '<section class="sec"><h2 class="h2" style="margin-bottom:6px">Próximos eventos</h2>' +
        px.map((d) => cartaoEvento(d)).join("") +
        '<a class="more" href="/agenda">Ver a agenda completa</a></section>'
    : "";
}

function horaFicha(a) {
  if (evLongo(a)) {
    var hr = resumoHor(horEv(a));
    return hr
      ? '<span class="s15 sub">' + escHtml(maiuscula(hr)) + "</span>"
      : '<span class="s15 sub">Horário na página da fonte</span>';
  }
  // Em eventos com mais de uma sessão, o campo «horario» traz as sessões por extenso («22/1 às 21h00; 23/1 às 17h30»).
  if (/\d\s*h|\d:\d\d/i.test(a.horario || "") && a.horario.trim()[0] !== "[")
    return '<span class="s15 sub">' + escHtml(a.horario) + "</span>";
  return a.hora
    ? '<span class="s15 sub">Às ' + escHtml(fmtHora(a.hora)) + "</span>"
    : (a.fim || a.inicio) < dataLisboa()
      ? ""
      : '<span class="s15 sub">Hora por anunciar</span>';
}

function tituloEv(a) {
  if (/\bvila real\b/i.test(a.titulo)) return evLongo(a) ? a.titulo : a.titulo + " · " + dataCurta(a.inicio);
  if (evLongo(a)) return a.titulo + " em Vila Real";
  var d = dataCurta(a.inicio),
    t = a.titulo + " em Vila Real · " + d;
  return t.length > 72 ? a.titulo + " · " + d : t;
}

var FONTES = {
  "teatrodevilareal.com": "Teatro de Vila Real",
  "eventos.utad.pt": "UTAD",
  "utad.pt": "UTAD",
  "cm-vilareal.pt": "Câmara Municipal de Vila Real",
  "viralagenda.com": "Viral Agenda",
  "canaln.tv": "Canal N",
  "diocese-vilareal.pt": "Diocese de Vila Real",
  "bol.pt": "BOL",
  "freguesiadevilareal.pt": "Junta de Freguesia de Vila Real",
  "adin.pt": "Águas do Interior Norte",
  "ipma.pt": "IPMA",
  "farmaciasdeservico.net": "Farmácias de Serviço",
};

function nomeFonte(su, nome) {
  var h = String(hostOf(su) || "").replace(/^www\./, ""),
    rede = /(^|\.)instagram\.com$/.test(h) ? "Instagram" : /(^|\.)facebook\.com$/.test(h) ? "Facebook" : "";
  if (nome) return rede ? nome + ", no " + rede : nome;
  if (rede) {
    var m = String(su).match(/(?:instagram|facebook)\.com\/([A-Za-z0-9_.]+)\//);
    if (m && !/^(p|reel|reels|photo|photos|events|share|watch|groups|story\.php|permalink\.php)$/.test(m[1]))
      return "@" + m[1] + ", no " + rede;
    return "publicação no " + rede;
  }
  for (var k in FONTES) if (h === k || h.endsWith("." + k)) return FONTES[k] + " (" + h + ")";
  return h;
}

function OaEv_v1(a) {
  var o = a.verificado_em || (a.verificado ? a.criado_em : ""),
    su = safeUrl(a.fonte_url);
  // O Teatro apaga as páginas dos espetáculos que já passaram: fica o nome da fonte, sem uma ligação partida.
  if (su && (a.fim || a.inicio) < dataLisboa() && /(^|\.)teatrodevilareal\.com$/.test(hostOf(su)))
    return `<div class="fonte-box"><span><strong>Fonte:</strong> ${escHtml(nomeFonte(su, a.fonte_nome))}</span>${o ? `<span class="sub">Confirmado a ${escHtml(dataComAno(o))}</span>` : ""}</div>`;
  if (!su) return caixaFonte(a.fonte_url, o);
  return (
    '<div class="fonte-box"><span><strong>Fonte:</strong> <a href="' +
    escHtml(su) +
    '" rel="noopener" target="_blank">' +
    escHtml(nomeFonte(su, a.fonte_nome)) +
    "</a></span>" +
    (o ? '<span class="sub">Confirmado a ' + escHtml(dataComAno(o)) + "</span>" : "") +
    "</div>"
  );
}

async function ficheiroIcs(env, o) {
  var a = await dbPrimeira(env, "SELECT * FROM eventos WHERE slug=?1 AND publicado=1", o);
  if (!a) return null;
  if (!evLongo(a)) return ficheiroIcs_v1(env, o);
  var hj = dataLisboa(),
    d = a.inicio < hj ? hj : a.inicio,
    ab = horEv(a);
  if (ab) {
    var n = 0;
    while (!ab[(numDiaSemana(d) + 6) % 7] && n < 7) {
      d = somarDias(d, 1);
      n++;
    }
  }
  if (d > a.fim) d = a.fim;
  var es = (i) =>
      String(i || "")
        .replace(/[\\;,]/g, (c) => "\\" + c)
        .replace(/\r\n|\r|\n/g, "\\n"),
    hr = resumoHor(ab);
  var L = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vila Real Online//PT",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:evento-" + a.id + "-" + d + "@vilareal.online",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
    "DTSTART;VALUE=DATE:" + d.replace(/-/g, ""),
    "DTEND;VALUE=DATE:" + somarDias(d, 1).replace(/-/g, ""),
    "SUMMARY:" + es(a.titulo),
    "LOCATION:" + es((a.local || "") + ", Vila Real"),
    "DESCRIPTION:" +
      es(
        "Até " +
          dataComAno(a.fim) +
          (hr ? ". Horário: " + hr : "") +
          ".\n" +
          (a.descricao || "") +
          "\n" +
          SITE +
          "/agenda/" +
          a.slug,
      ),
    "URL:" + SITE + "/agenda/" + a.slug,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(L.join("\r\n"), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="' + (slugify(a.slug) || "evento") + '.ics"',
    },
  });
}

// Quem chega do Google quer este evento; o convite é para o próximo.
function ctaEvento2(a, origem = "evento") {
  return (
    '<section class="sec" style="padding-top:20px" aria-label="Newsletter">' +
    nlForm(
      { "evento-esgotado": "Este esgotou. Saiba dos próximos a tempo", "evento-passado": "Este já passou. Receba os próximos à quinta" }[origem] ||
        "Mais programas assim, todas as quintas",
      "ev-topo",
      origem,
    ) +
    "</section>"
  );
}

var EV_GOOGLE = {
  v: null,
  t: 0,
};

async function evGoogle(env, slug) {
  try {
    if (!EV_GOOGLE.v || Date.now() - EV_GOOGLE.t > 6e4) {
      var r = await dbPrimeira(env, "SELECT v FROM config WHERE k='ev_google'");
      EV_GOOGLE = {
        v: String((r && r.v) || "")
          .split(",")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean),
        t: Date.now(),
      };
    }
    return EV_GOOGLE.v.indexOf(slug) >= 0;
  } catch (x) {
    return false;
  }
}

// Quem procura o fim de semana vê primeiro os eventos; o convite vem depois do primeiro dia.
var fdsNl = () =>
  '<section class="sec" style="padding-top:16px" aria-label="Newsletter">' + nlForm("O fim de semana, escolhido por nós", "fds", "fds-meio") + "</section>";

function midNlSec(n, t) {
  if (MIDF || n < 3 || t <= 4) return "";
  MIDF = 1;
  return (
    '<section class="sec" style="padding-top:12px">' +
    nlForm(
      "Prefere só o essencial? Escolhemos três por semana",
      "agm",
      "agenda-meio",
    ) +
    "</section>"
  );
}

function tambemADecorrer(LG) {
  return LG.length
    ? '<section class="sec" style="padding-top:12px"><h2 class="dia"><span>Também a decorrer: exposições e programas de vários dias</span></h2>' +
        LG.map((x) =>
          cartaoEvento(x, {
            mini: false,
          }),
        ).join("") +
        "</section>"
    : "";
}

function OaEv(a) {
  var h = OaEv_v1(a);
  if (a && a.via === "email_parceiro" && h.slice(-6) === "</div>")
    h = h.slice(0, -6) + '<span class="sub">Enviado ao Vila Real Online pela própria entidade</span></div>';
  return h;
}

export { cartaoEvento, ficheiroIcs, natal, paginaAgenda, paginaEvento, semanaEv, semanaHtml };
