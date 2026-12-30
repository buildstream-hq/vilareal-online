// Negócios: diretório, fichas, fotografia do diretório (neg_cache) e formulário para donos.
import {
  CATEGORIAS_NEGOCIOS,
  EMAIL_CONTACTO,
  FREGUESIAS,
  SITE,
  dataLisboa,
  dbPrimeira,
  dbTodas,
  escHtml,
  estadoAberto,
  filtroPublicado,
  horarioTexto,
  lerHorario,
  norm,
  numDiaSemana,
  porSlug,
  safeUrl,
  slugify,
} from "./base.js";
import { icone } from "./icones.js";
import {
  ICONE_CATEGORIA,
  caixaFonte,
  etiquetaAberto,
  linkDirecoes,
  mapaMini,
  caixaNewsletter,
  pagina,
  shareBlock,
  tagExemplo,
  telLinks,
} from "./layout.js";
import { temToken } from "./pesquisa.js";

var NEG_CACHE = {
  t: 0,
  rows: null,
  p: null,
};

var NEG_COLS =
  "id,slug,nome,categoria,freguesia,morada,telefone,site,horario,descricao,novidade,destaque,exemplo,lat,lng,verificado";

var NEG_SNAP = {
  rows: null,
  v: null,
  t: 0,
  bt: 0,
};

var NS_O =
  "json_object('id',id,'slug',slug,'nome',nome,'categoria',categoria,'freguesia',freguesia,'morada',morada,'telefone',telefone,'site',site,'horario',horario,'descricao',descricao,'novidade',novidade,'destaque',destaque,'exemplo',exemplo,'lat',lat,'lng',lng,'verificado',verificado,'verificado_em',verificado_em,'fonte_url',fonte_url,'confirmado_dono_em',confirmado_dono_em)";

async function negSnapLoad(env) {
  let r = await env.DB.prepare("SELECT parte, json FROM neg_cache ORDER BY parte").all(),
    L = [];
  for (let x of r.results || []) for (let b of JSON.parse(x.json)) L.push(b);
  L.sort(
    (a, b) =>
      (b.destaque || 0) - (a.destaque || 0) ||
      (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0) ||
      a.id - b.id,
  );
  return L;
}

async function negSnap(env) {
  let now = Date.now();
  if (NEG_SNAP.rows && now - NEG_SNAP.t < 6e4) return NEG_SNAP.rows;
  let st = await env.DB.prepare(
      "SELECT (SELECT v FROM config WHERE k='neg_versao') AS v, (SELECT MIN(versao) FROM neg_cache) AS sv, (SELECT MAX(versao) FROM neg_cache) AS mv",
    ).first(),
    v = st && st.v != null ? String(st.v) : "t" + Math.floor(now / 3e5);
  if (NEG_SNAP.rows && NEG_SNAP.v === v) {
    NEG_SNAP.t = now;
    return NEG_SNAP.rows;
  }
  let ok = st && st.sv != null && String(st.sv) === v && String(st.mv) === v;
  if (!ok) {
    if (NEG_SNAP.rows && now - NEG_SNAP.bt < 6e4) {
      NEG_SNAP.t = now;
      return NEG_SNAP.rows;
    }
    NEG_SNAP.bt = now;
    await env.DB.batch([
      env.DB.prepare("DELETE FROM neg_cache"),
      env.DB.prepare(
        "INSERT INTO neg_cache (parte, versao, json) SELECT id/400, ?1, json_group_array(json(" +
          NS_O +
          ")) FROM negocios WHERE publicado=1 AND exemplo=0 GROUP BY id/400",
      ).bind(v),
    ]);
    console.log("neg_cache refeita", v);
  }
  let rows = await negSnapLoad(env);
  NEG_SNAP = {
    rows,
    v,
    t: Date.now(),
    bt: NEG_SNAP.bt,
  };
  return rows;
}

async function negTodos(e) {
  try {
    return await negSnap(e);
  } catch (x) {
    console.error("negSnap", x && x.message);
    return negTodos_v1(e);
  }
}

async function negTodos_v1(env) {
  let now = Date.now();
  if (NEG_CACHE.rows && now - NEG_CACHE.t < 12e4) return NEG_CACHE.rows;
  return (async () => {
    let k = "https://vilareal.online/__cache/negocios-v3",
      c = typeof caches < "u" ? caches.default : null,
      r = null;
    if (c) {
      try {
        let h = await c.match(k);
        h && (r = await h.json());
      } catch {}
    }
    if (!Array.isArray(r)) {
      r = await dbTodas(
        env,
        `SELECT ${NEG_COLS} FROM negocios WHERE ${filtroPublicado("negocios")} ORDER BY destaque DESC, nome LIMIT 10000`,
      );
      if (c)
        try {
          await c.put(
            k,
            new Response(JSON.stringify(r), {
              headers: {
                "content-type": "application/json",
                "cache-control": "public, max-age=300",
              },
            }),
          );
        } catch {}
    }
    NEG_CACHE = {
      t: Date.now(),
      rows: r,
      p: null,
    };
    return r;
  })().catch((x) => {
    if (NEG_CACHE.rows) return NEG_CACHE.rows;
    throw x;
  });
}

var tipoDe = (b) =>
  String(b.descricao || "")
    .split(/[.\u00B7]/)[0]
    .trim();

// «A mostrar 40 de 354» + «Mostrar mais 40», e a página seguinte abre já no primeiro cartão novo (#mais) em vez de voltar ao topo (auditoria P09, 10 dez 2026).
var maisLink = (url, pg, rest, total) => {
  let q = new URLSearchParams(url.searchParams);
  q.set("p", String(pg + 1));
  return `<p class="s15 sub mt14">A mostrar ${pg * 40} de ${total}.</p><a class="btn o mais" href="?${escHtml(q.toString())}#mais" rel="nofollow">Mostrar mais ${Math.min(40, rest)}</a>`;
};

var tipoChips = (todos, t, tp, d, r) => {
  let k = {},
    tot = 0;
  for (let b of todos)
    if (b.categoria === t && (!r || b.freguesia === r)) {
      tot++;
      let x = tipoDe(b);
      if (x) k[x] = (k[x] || 0) + 1;
    }
  let L = Object.entries(k).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt"));
  if (L.length < 2) return "";
  let lk = (x) => {
    let q = new URLSearchParams();
    if (x) q.set("tipo", x);
    if (r) q.set("freguesia", r);
    let s = q.toString();
    return d + (s ? "?" + s : "");
  };
  let ch = ([x, c]) =>
      `<a class="chip" data-fi style="text-decoration:none"${(x || "") === (tp || "") ? ' aria-current="true"' : ""} href="${escHtml(lk(x))}">${x ? escHtml(x) : "Todos"} <span style="opacity:.7">${c}</span></a>`,
    top = L.slice(0, 5),
    more = L.slice(5),
    sel = more.find((z) => z[0] === tp);
  if (sel) {
    top.push(sel);
    more = more.filter((z) => z !== sel);
  }
  return `<section class="sec" style="padding-top:14px" aria-label="Tipo" id="tp-lista"><div style="display:flex;flex-wrap:wrap;gap:8px">${[["", tot], ...top].map(ch).join("")}</div>${more.length ? `<details class="mt10"><summary class="more" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Mais tipos (${more.length})</summary><div class="f mt6" hidden><label class="lbl" for="tp-q">Procurar um tipo</label><input class="inp" id="tp-q" type="search" data-filtro="tp-lista" data-fun="tipo" placeholder="Ex.: advogado, veterinário" autocomplete="off" enterkeyhint="search"><p class="s15 sub" aria-live="polite" data-fconta></p></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">${more.map(ch).join("")}</div></details>` : ""}</section>`;
};

// Filtros ativos por cima da lista, cada um com × para o tirar (auditoria P09, 10 dez 2026).
var filtrosAtivos = (url, t, tp, r, s) => {
  let L = [];
  let lk = (sem) => {
    let q = new URLSearchParams(url.searchParams);
    q.delete("p");
    if (sem === "categoria") q.delete("tipo");
    else q.delete(sem);
    let base = t && sem !== "categoria" ? `/negocios/categoria/${slugify(t)}` : "/negocios",
      x = q.toString();
    return base + (x ? "?" + x : "");
  };
  if (s) L.push(["q", "«" + s + "»"]);
  if (t) L.push(["categoria", t]);
  if (tp) L.push(["tipo", tp]);
  if (r) L.push(["freguesia", r]);
  if (!L.length) return "";
  return `<section class="sec" style="padding-top:12px" aria-label="Filtros ativos"><div class="chips">${L.map(([k, v]) => `<a class="chip" style="text-decoration:none;gap:6px" href="${escHtml(lk(k))}" rel="nofollow">${icone("x", 18)}<span class="sr">Tirar o filtro </span>${escHtml(v)}</a>`).join("")}</div></section>`;
};

var negMatch = (b, q, exato) => {
  if (!q.length) return true;
  var h = norm([b.nome, b.categoria, b.descricao, b.morada, b.freguesia, b.novidade].join(" "));
  return q.every((t) => temToken(h, t, exato));
};

async function paginaNegocios(e, url, a = "") {
  let t = null;
  if (a.startsWith("categoria/")) {
    if (((t = porSlug(CATEGORIAS_NEGOCIOS, a.slice(10))), !t)) return null;
  } else if (a) return null;
  let s = (url.searchParams.get("q") || "").trim().slice(0, 60),
    r = url.searchParams.get("freguesia") || "",
    tp = (url.searchParams.get("tipo") || "").slice(0, 60),
    pg = Math.max(1, Math.min(250, parseInt(url.searchParams.get("p")) || 1)),
    todos = await negTodos(e),
    temHorario = todos.some((b) => lerHorario(b.horario)),
    n = temHorario && url.searchParams.get("aberto") === "1",
    i = s || r || n || t || tp,
    qn = norm(s)
      .split(/[^a-z0-9]+/)
      .filter((x2) => x2.length > 1),
    c = [];
  i &&
    (c = todos.filter(
      (b) =>
        negMatch(b, qn) &&
        (!r || b.freguesia === r) &&
        (!t || b.categoria === t) &&
        (!tp || tipoDe(b) === tp) &&
        (!n || estadoAberto(b.horario)?.aberto),
    ));
  c.sort(ordemNeg);
  let cont = {};
  for (let b of todos) cont[b.categoria] = (cont[b.categoria] || 0) + 1;
  let cats = CATEGORIAS_NEGOCIOS.filter((m) => m !== "Outra" && cont[m]),
    h = i
      ? []
      : todos
          .slice()
          .sort((x2, z2) => z2.id - x2.id)
          .slice(0, 3),
    d = t ? `/negocios/categoria/${slugify(t)}` : "/negocios",
    p = `
<section class="sec t"><h1 class="h1">${t ? escHtml(t) : "Negócios"}</h1><p class="lead">${t ? "Em todo o concelho de Vila Real." : `Comércio e serviços de todo o concelho. ${todos.length} ${todos.length === 1 ? "negócio" : "negócios"} no diretório.`}</p></section>
<form method="get" action="${d}" role="search"><section class="sec" style="padding-top:18px"><div class="f"><label for="q">Procurar um negócio ou serviço</label>\n<div class="search-form">${tp ? `<input type="hidden" name="tipo" value="${escHtml(tp)}">` : ""}<input class="inp" id="q" type="search" name="q" value="${escHtml(s)}" placeholder="Nome, rua ou serviço" enterkeyhint="search"><button class="btn" style="width:auto;min-width:52px" type="submit" aria-label="Procurar">${icone("search", 22)}</button></div></div>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:flex-end">${temHorario ? `<label class="chip"${n ? ' aria-pressed="true"' : ""}><input type="checkbox" name="aberto" value="1"${n ? " checked" : ""} data-autosubmit style="accent-color:#fff;width:18px;height:18px;margin:0">Aberto agora</label>` : ""}
<select class="inp" style="height:44px;border-radius:999px;font-weight:600;width:auto;flex:1 1 200px;min-width:200px" name="freguesia" aria-label="Freguesia" data-autosubmit><option value="">Todas as freguesias</option>${FREGUESIAS.map((m) => `<option${m === r ? " selected" : ""}>${escHtml(m)}</option>`).join("")}</select></div></section></form>
${filtrosAtivos(url, t, tp, r, s)}
${t ? tipoChips(todos, t, tp, d, r) : ""}
${
  i
    ? `<section class="sec"><h2 class="h2">${c.length} ${c.length === 1 ? "resultado" : "resultados"}</h2><div class="stack mt14">${
        c.length
          ? c
              .slice(0, pg * 40)
              .map((b, k) => {
                let h = cartaoNegocio(b);
                return k && k === (pg - 1) * 40 ? h.replace('<div class="biz-w', '<div id="mais" style="scroll-margin-top:84px" class="biz-w') : h;
              })
              .join("") + (c.length > pg * 40 ? maisLink(url, pg, c.length - pg * 40, c.length) : "")
          : `<p class="empty">Não encontrámos negócios com estes filtros.${s ? ` <a href="/pesquisa?q=${encodeURIComponent(s)}">Procurar «${escHtml(s)}» em todo o site</a>.` : ""} Conhece um que devia estar aqui? <a href="/negocios/adicionar">Sugira-o</a>.</p>`
      }</div></section>`
    : ""
}
${t || !cats.length ? "" : `<section class="sec"><h2 class="h2">Categorias</h2><div class="mt6">${cats.map((m) => `<a class="list-row" href="/negocios/categoria/${slugify(m)}" style="min-height:56px"><span class="ibox v">${icone(ICONE_CATEGORIA[m] || "store", 22)}</span><span class="grow b17">${m}<span class="sr">: </span></span><span class="cnt">${cont[m]}<span class="sr"> negócios</span></span>${icone("chevron-right", 20, "chev")}</a>`).join("")}</div><p class="mt10 s15 sub">Dados de fontes públicas e do OpenStreetMap. Encontrou um erro? Use «Sugerir uma correção» na ficha do negócio.</p></section>`}
${h.length ? `<section class="sec"><h2 class="h2">Novos no diretório</h2><div class="stack mt14">${h.map(cartaoNegocio).join("")}</div></section>` : ""}\n<section class="sec"><div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><h2 class="h2">Tem um negócio em Vila Real?</h2><p>Adicione-o gratuitamente. Aparece no diretório e no mapa.</p><a class="btn" href="/negocios/adicionar">Adicionar o meu negócio</a></div></section>\n${caixaNewsletter(void 0, "negocios")}`;
  return pagina({
    title: tituloNeg(t, tp),
    desc: descNeg(t, tp, cont, c),
    path: t && tp ? d + "?tipo=" + encodeURIComponent(tp) : d,
    tab: "negocios",
    body: p,
    noindex: !!t && !cont[t],
  });
}

async function paginaNegocio(env, o) {
  let a = await dbPrimeira(
    env,
    "SELECT id, slug, nome, categoria, freguesia, morada, lat, lng, telefone, site, horario, descricao, novidade, fonte_url, verificado, verificado_em, destaque, publicado, exemplo, confirmado_dono_em FROM negocios WHERE slug=?1 AND publicado=1",
    o,
  );
  if (!a) return null;
  let t = estadoAberto(a.horario),
    s = lerHorario(a.horario),
    r = (numDiaSemana(dataLisboa()) + 6) % 7,
    n = ["segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado", "domingo"],
    i = `${SITE}/negocios/${a.slug}`,
    sh = shareBlock("partilhar-negocio", a.nome, `${a.nome} — ${a.categoria || "Vila Real"}.`, i),
    c = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: a.nome,
      address: {
        "@type": "PostalAddress",
        streetAddress: a.morada || void 0,
        addressLocality: "Vila Real",
        addressCountry: "PT",
      },
      telephone: a.telefone || void 0,
      url: safeUrl(a.site) || i,
      geo: a.lat
        ? {
            "@type": "GeoCoordinates",
            latitude: a.lat,
            longitude: a.lng,
          }
        : void 0,
    },
    h = `
<div class="back"><a href="${a.categoria ? "/negocios/categoria/" + slugify(a.categoria) : "/negocios"}">${icone("chevron-left", 20)}<span>${escHtml(a.categoria || "Negócios")}</span></a></div>
<section class="sec" style="padding-top:12px;display:flex;flex-direction:column;gap:6px"><h1 class="h1">${escHtml(a.nome)}</h1><span class="s15 sub">${escHtml([a.categoria, a.freguesia ? "freguesia de " + a.freguesia : ""].filter(Boolean).join(", "))}</span>${
      t
        ? etiquetaAberto({
            ...t,
            txt: t.txt,
          })
        : ""
    }<div class="tags">${tagExemplo(a.exemplo)}</div></section>
<section class="sec btns" style="padding-top:16px">
${a.telefone ? `<a class="btn sm" href="tel:${escHtml(a.telefone.replace(/\s/g, ""))}">${icone("phone", 20)}${escHtml(a.telefone)}</a>` : ""}
<a class="btn sm${a.telefone ? " o" : ""}" href="${linkDirecoes(a.lat, a.lng, (a.nome || "") + " " + (a.morada || ""))}" rel="noopener" target="_blank">${icone("navigation", 20)}Como chegar</a>
${safeUrl(a.site) ? `<a class="btn sm o" href="${escHtml(safeUrl(a.site))}" rel="noopener" target="_blank">${icone("globe", 20)}Site</a>` : ""}
${sh.btn}</section><div class="sec" style="padding-top:0">${sh.menu}</div>
${s ? `<section class="sec"><h2 class="h2">Horário</h2><table class="horario mt10"><tbody>${s.map((d, p) => `<tr${p === r ? ' class="hoje"' : ""}><td>${n[p]}${p === r ? " (hoje)" : ""}</td><td>${horarioTexto(d)}</td></tr>`).join("")}</tbody></table></section>` : a.horario ? `<section class="sec"><h2 class="h2">Horário</h2><p class="mt10">${escHtml(a.horario)}</p></section>` : ""}
${a.descricao || a.novidade ? `<section class="sec stack"><h2 class="h2">Sobre</h2>${a.descricao ? `<p>${telLinks(escHtml(a.descricao))}</p>` : ""}${a.novidade ? `<div class="alert-box"><strong>Novidade</strong><br>${escHtml(a.novidade)}</div>` : ""}</section>` : ""}
${a.morada || a.lat ? `<section class="sec" style="padding-bottom:0"><h2 class="h2">Onde fica</h2></section>${mapaMini(a.lat, a.lng, a.nome)}<section class="sec" style="padding-top:12px"><span style="font-weight:700">${escHtml(a.morada || "")}</span><br><span class="s15 sub">${a.freguesia ? "Freguesia de " + escHtml(a.freguesia) : ""}</span></section>` : ""}
<section class="sec stack"><a class="link-card" href="/negocios/adicionar?atualizar=${encodeURIComponent(a.slug)}"><span class="ibox v lg">${icone("pencil")}</span><span class="grow"><span class="b17">É o dono deste negócio?<span class="sr">. </span></span><span class="s15 sub">Confirme ou corrija a sua ficha (grátis)</span></span>${icone("chevron-right", 20, "chev")}</a>
<a class="more" href="mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Correção: " + a.nome)}">Sugerir uma correção</a></section>\n${caixaFonte(a.fonte_url, a.verificado_em, "Verificado a")}
${caixaNewsletter(void 0, "negocio")}
<script type="application/ld+json">${JSON.stringify(c).replace(/</g, "\\u003c")}<\/script>`;
  return pagina({
    noindex: fichaFina(a),
    title: tituloNegFicha(a),
    desc: `${a.categoria || "Negócio"} em Vila Real${a.morada ? " · " + a.morada : ""}. Horário, contactos e como chegar.`,
    path: `/negocios/${a.slug}`,
    tab: "negocios",
    body: h,
  });
}

function ordemNeg(a, b) {
  var s = (x) =>
    (x.verificado == 1 ? 8 : 0) +
    (x.telefone ? 4 : 0) +
    (x.morada ? 2 : 0) +
    (x.horario ? 2 : 0) +
    (x.site ? 1 : 0);
  return (
    s(b) - s(a) || (b.destaque || 0) - (a.destaque || 0) || String(a.nome).localeCompare(String(b.nome), "pt")
  );
}

function fichaFina(a) {
  return !a.morada && !a.telefone && !a.site && !a.horario && a.verificado != 1 && !a.novidade;
}

function tituloNeg(t, tp) {
  return tp && t ? tp + " em Vila Real" : t ? t + " em Vila Real" : "Negócios";
}

function descNeg(t, tp, cont, c) {
  if (tp && t)
    return (
      c.length +
      " " +
      (c.length === 1 ? "resultado" : "resultados") +
      " de " +
      tp.toLowerCase() +
      " em Vila Real, com morada, telefone, horário e mapa quando disponíveis."
    );
  if (t)
    return (
      (cont[t] || 0) +
      " fichas de " +
      t.toLowerCase() +
      " no concelho de Vila Real, por freguesia e tipo, com morada, telefone, horário e mapa quando disponíveis."
    );
  return "Diretório de negócios de Vila Real: restaurantes, lojas, saúde, serviços e muito mais, com horário, contactos e mapa.";
}

function tituloNegFicha(a) {
  var t = tipoDe(a);
  return a.nome + (t && t.length < 40 && norm(t) !== norm(a.nome) ? " · " + t : "") + " em Vila Real";
}

function cartaoNegocio(e) {
  var o = estadoAberto(e.horario),
    tp = tipoDe(e) || e.categoria;
  // Botões «Ligar» e «Como chegar» por baixo do cartão (auditoria P10, 10 dez 2026).
  // O cartão continua a ser a ligação a.biz; os botões ficam fora dela, dentro de div.biz-w.
  return (
    '<div class="biz-w' +
    (e.destaque ? " dest" : "") +
    '"><a class="biz" href="/negocios/' +
    escHtml(e.slug) +
    '"><div class="foto" aria-hidden="true">' +
    icone(ICONE_CATEGORIA[e.categoria] || "store", 28) +
    '</div>\n<div class="grow"><span class="b17">' +
    escHtml(e.nome) +
    // Separadores escondidos para leitores de ecrã (10 dez 2026).
    '<span class="sr">. </span></span><span class="s15 sub">' +
    escHtml([tp, e.freguesia && e.freguesia !== "Vila Real" ? e.freguesia : ""].filter(Boolean).join(" · ")) +
    '<span class="sr">. </span></span>' +
    (e.morada ? '<span class="s15 sub">' + escHtml(e.morada) + '<span class="sr">. </span></span>' : "") +
    (e.novidade ? '<span class="s15">' + escHtml(e.novidade) + "</span>" : o ? etiquetaAberto(o) : "") +
    '\n<div class="tags mt6">' +
    tagExemplo(e.exemplo) +
    '</div></div></a><div class="biz-ac">' +
    (e.telefone
      ? '<a class="chip tel-biz" href="tel:' +
        escHtml(e.telefone.replace(/\s/g, "")) +
        '">' +
        icone("phone", 18) +
        '<span class="sr">Ligar para </span>' +
        escHtml(e.telefone) +
        "</a>"
      : "") +
    '<a class="chip" href="' +
    linkDirecoes(e.lat, e.lng, (e.nome || "") + " " + (e.morada || "")) +
    '" rel="noopener" target="_blank">' +
    icone("navigation", 18) +
    "Como chegar</a></div></div>"
  );
}

// Objetivo 3 «Destaques e parcerias», fase de dezembro (1 dez 2026). P7: formulário do dono preenchido a partir da ficha publicada (Pa nova; a antiga ficou como Pa_v1). P4: «Enviado por» na ficha do evento quando eventos.via = 'email_parceiro' (OaEv nova; a antiga ficou como OaEv_v1).
function horTxt(h) {
  if (!h) return "";
  try {
    var j = JSON.parse(h);
    if (Array.isArray(j) && j.length === 7) {
      var d = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
      return j
        .map(function (x, i) {
          return d[i] + ": " + (x || "fechado");
        })
        .join("\n");
    }
  } catch (e) {}
  return String(h);
}

async function pfNeg(env, url) {
  var s = (url.searchParams.get("atualizar") || "").slice(0, 100);
  if (!s || !/^[a-z0-9-]+$/.test(s)) return null;
  try {
    return await env.DB.prepare(
      "SELECT nome, categoria, morada, freguesia, telefone, site, horario, descricao FROM negocios WHERE slug=?1 AND publicado=1 AND exemplo=0",
    )
      .bind(s)
      .first();
  } catch (e) {
    console.error("pfNeg", e && e.message);
    return null;
  }
}

function paginaAdicionarNegocio(url, pf) {
  let o = url.searchParams.get("ok") === "1",
    a = url.searchParams.get("atualizar") || "";
  if (o)
    return pagina({
      title: "Pedido recebido",
      path: "/negocios/adicionar",
      tab: "negocios",
      noindex: true,
      body: '<section class="sec t stack"><h1 class="h1">Obrigado!</h1><p>Recebemos o pedido. Vamos rever os dados e respondemos por email quando a ficha estiver publicada.</p><a class="btn o" href="/negocios">Voltar aos negócios</a></section>',
    });
  let t = `
<section class="sec t"><h1 class="h1">${pf ? "Confirme ou corrija a sua ficha" : a ? "Atualizar a ficha" : "Adicione o seu negócio"}</h1><p class="lead">${pf ? "Estes são os dados que temos de «" + escHtml(pf.nome) + "». Corrija o que estiver errado e envie. Se estiver tudo certo, envie como está: também nos ajuda. É grátis." : "É grátis. Revemos cada pedido antes de publicar."}</p>
<ul class="mt14" style="padding-left:0;list-style:none;display:flex;flex-direction:column;gap:8px">${(pf ? ["Ficha correta no diretório e no mapa, sem custos", "Selo «Confirmada pelo negócio» depois de confirmarmos o pedido", "Pode corrigir os dados quando quiser"] : ["Aparece no diretório e no mapa de Vila Real", "Horário e contactos numa só ficha", "Pode corrigir os dados quando quiser"]).map((s) => `<li style="display:flex;gap:10px">${icone("check", 22, "")}<span>${s}</span></li>`).join("")}</ul></section>\n<section class="sec"><form class="form-card" method="post" action="/negocios/adicionar" data-sub>\n<h2 class="h2">Dados do negócio</h2><input type="hidden" name="atualizar" value="${escHtml(a)}">\n<div class="f"><label for="n-nome">Nome do negócio</label><input class="inp" id="n-nome" name="nome" required maxlength="120" value="${pf ? escHtml(pf.nome || "") : ""}"></div>
<div class="f"><label for="n-cat">Categoria</label><select class="inp" id="n-cat" name="categoria" required><option value="">Escolha a categoria</option>${CATEGORIAS_NEGOCIOS.map((s) => `<option${pf && pf.categoria === s ? " selected" : ""}>${s}</option>`).join("")}</select></div>
<div class="f"><label for="n-mor">Morada</label><input class="inp" id="n-mor" name="morada" required maxlength="200" autocomplete="street-address" value="${pf ? escHtml(pf.morada || "") : ""}"></div>
<div class="f"><label for="n-fr">Freguesia</label><select class="inp" id="n-fr" name="freguesia" required><option value="">Escolha a freguesia</option>${FREGUESIAS.map((s) => `<option${pf && pf.freguesia === s ? " selected" : ""}>${escHtml(s)}</option>`).join("")}</select></div>
<div class="f"><label for="n-tel">Telefone (opcional)</label><input class="inp" id="n-tel" name="telefone" type="tel" maxlength="30" autocomplete="tel" value="${pf ? escHtml(pf.telefone || "") : ""}"></div>\n<div class="f"><label for="n-mail">Email de contacto</label><input class="inp" id="n-mail" name="email" type="email" required maxlength="254" autocomplete="email"><span class="hint">Não aparece no site. Serve para lhe respondermos.</span></div>\n<div class="f"><label for="n-site">Site ou página de Facebook (opcional)</label><input class="inp" id="n-site" name="site" type="url" maxlength="300" placeholder="https://" value="${pf ? escHtml(pf.site || "") : ""}"></div>\n<div class="f"><label for="n-hor">Horário (opcional)</label><div class="chips" hidden><span class="hint" style="width:100%">Comece por um modelo e acerte depois:</span><button class="chip" type="button" data-alvo="n-hor" data-hor="Segunda a sexta: 9h00–18h00\nSábado e domingo: fechado">Seg. a sex., 9h–18h</button><button class="chip" type="button" data-alvo="n-hor" data-hor="Segunda a sexta: 9h00–13h00 e 14h30–19h00\nSábado: 9h00–13h00\nDomingo: fechado">Com pausa para almoço</button><button class="chip" type="button" data-alvo="n-hor" data-hor="Todos os dias: 9h00–19h00">Todos os dias, 9h–19h</button></div><textarea class="inp" id="n-hor" name="horario" maxlength="400" placeholder="Por exemplo: segunda a sexta, das 9h às 19h">${pf ? escHtml(horTxt(pf.horario)) : ""}</textarea></div>\n<div class="f"><label for="n-desc">Descrição curta (opcional)</label><textarea class="inp" id="n-desc" name="descricao" maxlength="600">${pf ? escHtml(pf.descricao || "") : ""}</textarea></div>
${pf ? '<p class="hint">Para o selo «Confirmada pelo negócio», confirmamos os dados numa fonte pública ou enviamos uma ligação para o email publicado no site do negócio. O selo é grátis.</p>' : ""}<p class="hint">Fotografias: depois de publicarmos a ficha, pode enviá-las por email.</p>\n<input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true">\n<label class="check"><input type="checkbox" name="destaque" value="1"><span>Quero ser avisado quando houver fichas em destaque</span></label>\n<label class="check"><input type="checkbox" name="consent" value="1" required><span>Sou responsável por este negócio e aceito a <a href="/privacidade">política de privacidade</a></span></label>\n<button class="btn" type="submit">Enviar para revisão</button><p class="msg" role="status"></p><p class="hint">Respondemos por email quando a ficha estiver publicada.</p></form></section>`;
  return pagina({
    title: "Adicione o seu negócio",
    desc: "Adicione gratuitamente o seu negócio ao diretório e ao mapa de Vila Real.",
    path: "/negocios/adicionar",
    tab: "negocios",
    body: t,
  });
}

export {
  cartaoNegocio,
  negMatch,
  negSnap,
  negTodos,
  paginaAdicionarNegocio,
  paginaNegocio,
  paginaNegocios,
  pfNeg,
  tipoDe,
};
