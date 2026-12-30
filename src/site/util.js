// Guia útil: farmácia de serviço, avisos, contactos e páginas de serviços.
import {
  dataComAno,
  dataLisboa,
  dbPrimeira,
  dbTodas,
  escHtml,
  escalaData,
  filtroPublicado,
  hostOf,
  lerDataVerificacao,
  norm,
  safeUrl,
  somarDias,
} from "./base.js";
import { icone } from "./icones.js";
import { caixaNewsletter, linkDirecoes, miniData, pagina, telLinks } from "./layout.js";
import { negTodos } from "./negocios.js";
import { nlForm } from "./newsletter.js";

var GUIA_SECCOES = [
  ["/util/farmacias", "pill", "Farmácias", "Farmácia de serviço hoje e contactos"],
  ["/util/saude", "hospital", "Saúde e urgências", "Hospital, SNS 24 e emergência"],
  ["/util/autocarros", "bus", "Autocarros", "App UrbVR, horários e bilhetes"],
  ["/util/loja-do-cidadao", "landmark", "Loja do Cidadão", "Morada, horário e serviços"],
  ["/util/avisos", "triangle-alert", "Cortes e avisos", "Água, estradas e obras"],
  ["/util/contactos", "phone", "Contactos úteis", "Câmara, turismo, serviços"],
];

var SOS_HTML =
  '<div class="sos"><a href="tel:112"><span class="s15">Emergência</span><b>112</b></a><a href="tel:808242424"><span class="s15">SNS 24</span><b>808 24 24 24</b></a></div>';

var BUS_HTML = `<p>Os autocarros urbanos de Vila Real são da TUVR II – Urbanos de Vila Real. Para ver as linhas, as paragens e quando passa o próximo autocarro, use a aplicação gratuita <strong>UrbVR</strong>.</p>\n<div class="btns mt16"><a class="btn sm" href="https://apps.apple.com/pt/app/urbvr/id1523273122" rel="noopener" target="_blank">${icone("download", 20)}iPhone</a><a class="btn sm" href="https://play.google.com/store/apps/details?id=pt.eleven.tuvr" rel="noopener" target="_blank">${icone("download", 20)}Android</a></div>
<div class="mt16">
<a class="list-row" href="https://www.urbanosvilareal.pt/pt/horarios-pdf/" rel="noopener" target="_blank"><span class="ibox v lg">${icone("clock")}</span><span class="grow"><span class="b17">Horários em PDF<span class="sr">. </span></span><span class="s15 sub">Todas as linhas, para consultar ou imprimir</span></span>${icone("chevron-right", 20, "chev")}</a>
<a class="list-row" href="https://www.urbanosvilareal.pt/pt/tarifarios/" rel="noopener" target="_blank"><span class="ibox v lg">${icone("ticket")}</span><span class="grow"><span class="b17">Bilhetes e passes<span class="sr">. </span></span><span class="s15 sub">Preços, passes mensais e Multiviagens Estudante e Sénior</span></span>${icone("chevron-right", 20, "chev")}</a>
</div>
<div class="card mt16" style="padding:16px;display:flex;flex-direction:column;gap:6px"><span class="b17">Contacto dos Urbanos de Vila Real<span class="sr">. </span></span><span class="s15 sub">Chamada para a rede fixa nacional</span>
<div class="btns mt6"><a class="btn sm" href="tel:+351259336806">${icone("phone", 20)}259 336 806</a><a class="btn sm o" href="mailto:geral@urbanosvilareal.pt">${icone("mail", 20)}Email</a></div></div>
<p class="mt10 s14 sub">Fonte: <a href="https://www.urbanosvilareal.pt" rel="noopener" target="_blank">urbanosvilareal.pt</a>, App Store e Google Play. Verificado a 24 de novembro de 2026.</p>`;

async function caixaFarmacia(env, o) {
  let a = await dbPrimeira(env, "SELECT * FROM farmacias_servico WHERE data=?1 ORDER BY id DESC LIMIT 1", o);
  return a
    ? `<div class="farm-big"><span class="k" style="font-weight:600">Farmácia de serviço agora</span><h2 class="h2">${escHtml(a.nome)}</h2>${a.morada ? `<span>${escHtml(a.morada)}</span>` : ""}${a.ate ? `<span class="k">De serviço ${escHtml(a.ate)}</span>` : ""}
<div class="btns">${a.telefone ? `<a class="btn sm" href="tel:${escHtml(a.telefone.replace(/\s/g, ""))}">${icone("phone", 20)}${escHtml(a.telefone)}</a>` : ""}<a class="btn sm" href="${linkDirecoes(a.lat, a.lng, a.nome)}" rel="noopener" target="_blank">${icone("navigation", 20)}Como chegar</a></div>
${safeUrl(a.fonte_url) ? `<span class="k s14">Fonte: <a href="${escHtml(safeUrl(a.fonte_url))}" rel="noopener">${escHtml(hostOf(a.fonte_url))}</a>. Atualizado ${escHtml(dataComAno(a.atualizado_em || a.data))}.</span>` : ""}</div>`
    : `<div class="farm-big"><span class="k" style="font-weight:600">Farmácia de serviço agora</span><h2 class="h2">Ligue 1400</h2><span>A linha das farmácias indica-lhe a farmácia de serviço mais próxima, a qualquer hora. A escala de Vila Real vai aparecer aqui todos os dias.</span><div class="btns"><a class="btn sm" href="tel:1400">${icone("phone", 20)}Ligar 1400</a><a class="btn sm" href="/util/farmacias#lista">${icone("list", 20)}Farmácias</a></div></div>`;
}

async function paginaUtil(env, o = "") {
  let a = dataLisboa();
  if (!o) {
    let d = await dbTodas(
        env,
        `SELECT * FROM avisos WHERE ${filtroPublicado("avisos")} AND (fim IS NULL OR fim>=?1) ORDER BY (tipo='agua') DESC, inicio LIMIT 20`,
        a,
      ),
      p = `<section class="sec t"><h1 class="h1">Guia útil</h1><p class="lead">O essencial do dia a dia em Vila Real, sempre atualizado.</p>${await caixaFarmacia(env, escalaData())}</section>
<section class="sec" style="padding-top:16px">${SOS_HTML}</section>\n<section class="sec"><h2 class="h2">Serviços e contactos</h2><div class="mt6">${GUIA_SECCOES.map(([m, f, b, L]) => `<a class="list-row" href="${m}"><span class="ibox v lg">${icone(f)}</span><span class="grow"><span class="b17">${b}<span class="sr">. </span></span><span class="s15 sub">${L}</span></span>${icone("chevron-right", 20, "chev")}</a>`).join("")}</div></section>
${avisosHome(d)}
${caixaNewsletter(void 0, "util")}`;
    return pagina({
      title: "Guia útil",
      desc: "Farmácia de serviço, urgências, autocarros, Loja do Cidadão, cortes e contactos úteis em Vila Real.",
      path: "/util",
      tab: "util",
      body: p,
    });
  }
  let t = `<div class="back"><a href="/util">${icone("chevron-left", 20)}<span>Guia útil</span></a></div>`,
    s = (d) =>
      dbTodas(
        env,
        `SELECT * FROM contactos WHERE publicado=1 ${d ? "AND grupo=?1" : ""} ORDER BY ordem, nome`,
        ...(d ? [d] : []),
      ),
    r = (d) =>
      d
        .map(
          (
            p,
          ) => `<div class="card" data-fi style="padding:16px;display:flex;flex-direction:column;gap:6px"><span class="b17">${escHtml(p.nome)}</span>${p.descricao ? `<span class="s15 sub">${telLinks(escHtml(p.descricao))}</span>` : ""}${p.morada ? `<span class="s15">${escHtml(p.morada)}</span>` : ""}${p.horario ? `<span class="s15"><strong>Horário:</strong> ${escHtml(p.horario)}</span>` : ""}
<div class="btns mt6">${p.telefone ? `<a class="btn sm" href="tel:${escHtml(p.telefone.replace(/\s/g, ""))}">${icone("phone", 20)}${escHtml(p.telefone)}</a>` : ""}${safeUrl(p.site) ? `<a class="btn sm o" href="${escHtml(safeUrl(p.site))}" rel="noopener" target="_blank">${icone("globe", 20)}Site</a>` : p.morada ? `<a class="btn sm o" href="${linkDirecoes(p.lat, p.lng, p.morada)}" rel="noopener" target="_blank">${icone("navigation", 20)}Como chegar</a>` : ""}</div>
${safeUrl(p.fonte_url) ? `<span class="s14 sub">Fonte: <a href="${escHtml(safeUrl(p.fonte_url))}" rel="noopener" target="_blank">${escHtml(hostOf(p.fonte_url))}</a>${p.verificado_em ? `. Verificado a ${escHtml(dataComAno(p.verificado_em))}` : ""}.</span>` : ""}</div>`,
        )
        .join(""),
    n,
    i,
    c;
  if (o === "farmacias") {
    let d = await dbTodas(
        env,
        "SELECT * FROM farmacias_servico WHERE data BETWEEN ?1 AND ?2 ORDER BY data",
        a,
        somarDias(a, 6),
      ),
      fl = await negTodos(env).then((L) =>
        L.filter((b) => !b.exemplo && /^Farm/.test(b.nome)).sort((a, b) =>
          a.nome.localeCompare(b.nome, "pt"),
        ),
      );
    ((n = "Farmácias de serviço"),
      (i = "Farmácia de serviço em Vila Real"),
      (c = `${await caixaFarmacia(env, escalaData())}${d.length > 1 ? `<h2 class="h2 mt20">Escala da semana</h2><div class="mt6">${d.map((p) => `<div class="list-row">${miniData(p.data)}<span class="grow"><span class="b17">${escHtml(p.nome)}<span class="sr">. </span></span><span class="s15 sub">${escHtml(p.morada || "")}</span></span></div>`).join("")}</div>` : ""}<p class="alert-box mt16">Antes de se deslocar a uma farmácia de serviço durante a noite, ligue para confirmar. Em caso de emergência, ligue 112.</p>\n<div class="mt20">${nlForm("Já que está aqui: o que vale a pena fazer em Vila Real", "util-farmacias", "util-farmacias")}</div>${fl.length ? `<h2 class="h2 mt20" id="lista">Todas as farmácias do <span style="white-space:nowrap">concelho <span class="cnt">${fl.length}</span></span></h2><div class="mt6">${fl.map((p) => `<div class="res-row"><a href="/negocios/${escHtml(p.slug)}"><span class="grow"><span class="b17">${escHtml(p.nome)}<span class="sr">. </span></span><span class="s15 sub">${escHtml(p.morada || "")}</span></span></a>${p.telefone ? `<a class="call" href="tel:${escHtml(p.telefone.replace(/\s/g, ""))}" aria-label="Ligar para ${escHtml(p.nome)}, ${escHtml(p.telefone)}">${icone("phone", 18)}<span>${escHtml(p.telefone)}</span></a>` : ""}<a class="call o" href="${linkDirecoes(p.lat, p.lng, p.nome + " " + (p.morada || ""))}" rel="noopener" target="_blank" aria-label="Como chegar a ${escHtml(p.nome)}">${icone("navigation", 18)}</a></div>`).join("")}</div><p class="mt10 s14 sub">Moradas: <a href="https://portalnacional.com.pt/vila-real/vila-real/farmacias/" rel="noopener" target="_blank">portalnacional.com.pt</a>. Os telefones aparecem quando estão confirmados.</p>` : ""}`));
  } else if (o === "saude")
    ((n = "Saúde e urgências"),
      (i = n),
      (c = `${SOS_HTML}<p class="mt16">Se não for uma emergência, ligue primeiro para o SNS 24: a linha avalia a situação e diz-lhe se deve ir às urgências, ao centro de saúde ou se pode tratar-se em casa.</p><div class="stack mt16">${r(await s("saude"))}</div>`));
  else if (o === "autocarros") ((n = "Autocarros"), (i = "Autocarros urbanos"), (c = BUS_HTML));
  else if (o === "loja-do-cidadao")
    ((n = "Loja do Cidadão"),
      (i = "Loja do Cidadão de Vila Real"),
      (c = `<div class="stack">${r(await s("loja"))}</div><p class="mt16 s15 sub">Muitos serviços podem ser tratados online em <a href="https://www.gov.pt" rel="noopener">gov.pt</a>, sem precisar de se deslocar.</p>`));
  else if (o === "avisos") {
    let d = await dbTodas(
      env,
      `SELECT * FROM avisos WHERE ${filtroPublicado("avisos")} AND (fim IS NULL OR fim>=?1) ORDER BY (tipo='agua') DESC, inicio`,
      a,
    );
    ((n = "Cortes e avisos"), (i = n), (c = await avisosPagina(env, d)));
  } else if (o === "contactos")
    ((n = "Contactos úteis"),
      (i = n),
      (c = await (async () => {
        let all = await s(""),
          GR = [
            ["emergencia", "Emergência"],
            ["seguranca", "Polícia e proteção civil"],
            ["avarias", "Avarias: água e luz"],
            ["taxis", "Táxis"],
            ["saude", "Saúde"],
            ["loja", "Loja do Cidadão e Espaços Cidadão"],
            ["servicos", "Serviços públicos"],
            ["municipio", "Município"],
            ["transportes", "Transportes"],
            ["juntas", "Juntas de freguesia"],
          ],
          kn = new Set(GR.map((x) => x[0])),
          rest = all.filter((x) => !kn.has(x.grupo)),
          GG = GR.map(([k, t]) => [k, t, all.filter((x) => x.grupo === k)]).filter((x) => x[2].length);
        rest.length && GG.push(["outros", "Outros", rest]);
        // Caixa para filtrar os contactos enquanto se escreve (auditoria P16, 10 dez 2026). Só aparece com JavaScript (app.js, data-filtro).
        return `${SOS_HTML}<div id="ct-lista"><div class="f mt14" hidden><label class="lbl" for="ct-q">Procurar um contacto</label><input class="inp" id="ct-q" type="search" data-filtro="ct-lista" placeholder="Ex.: GNR, hospital, água, Mateus" autocomplete="off" enterkeyhint="search"><p class="s15 sub" aria-live="polite" data-fconta></p></div><nav class="mt14" aria-label="Secções" style="display:flex;flex-wrap:wrap;gap:8px" data-fnav>${GG.map(([k, t, L]) => `<a class="chip" style="text-decoration:none" href="#${k}">${t} <span style="opacity:.7">${L.length}</span></a>`).join("")}</nav>${GG.map(([k, t, L], i) => `<section data-fg><h2 class="h2 mt20" id="${k}" style="scroll-margin-top:80px">${t}</h2><div class="stack mt14">${r(L)}</div></section>${i === 1 ? `<section class="mt20" data-fg>${nlForm("Já que está aqui: o que vale a pena fazer em Vila Real", "util-contactos", "util-contactos")}</section>` : ""}`).join("")}</div>`;
      })()));
  else return null;
  let h = `${t}<section class="sec" style="padding-top:12px"><h1 class="h1">${escHtml(i)}</h1><div class="mt16">${c}</div></section>${/^(farmacias|contactos)$/.test(o) ? "" : caixaNewsletter(void 0, "util-" + o)}`;
  return pagina({
    title: n,
    path: `/util/${o}`,
    tab: "util",
    body: h,
  });
}

function nivelAviso(x) {
  var tp = norm(x.tipo || ""),
    t = norm((x.titulo || "") + " " + (x.quando || ""));
  if (/^(agua|estrada|obras)/.test(tp)) return "alerta";
  if (/ipma\.pt/.test(String(x.fonte_url || ""))) return "alerta";
  if (
    /corte de agua|sem agua|interrupcao|condicionad|cortad[ao] ao transito|estrada cortada|transito cortado|inundac|aviso (amarelo|laranja|vermelho)|neve|gelo/.test(
      t,
    )
  )
    return "alerta";
  return "info";
}

function cartaoAviso(e, o = "/util/avisos", ext) {
  var inf = nivelAviso(e) === "info",
    a = inf
      ? "info"
      : /água|agua/i.test(e.tipo + e.titulo)
        ? "droplet"
        : /trânsito|estrada|transito|obra/i.test(e.tipo + e.titulo)
          ? "traffic-cone"
          : "triangle-alert",
    vf = "",
    vt = "";
  if (!e.fim) {
    var x = lerDataVerificacao(e.verificado_em);
    if (x && Date.now() - x.t <= 432e5)
      vf = '<span class="s14">Confirmado na fonte ' + escHtml(x.txt) + "</span>";
    else {
      vt = '<span class="tag">Por confirmar</span>';
      if (x) vf = '<span class="s14">Última confirmação na fonte: ' + escHtml(x.txt) + "</span>";
    }
  }
  var fx = ext
    ? '<span class="s14 fonte-ext">Abre a página da fonte (' +
      escHtml(hostOf(String(o).replace(/&amp;/g, "&")) || "") +
      ") ↗</span>"
    : "";
  return (
    '<a class="aviso' +
    (inf ? " info" : "") +
    '" href="' +
    o +
    '"' +
    (ext ? ' rel="noopener" target="_blank"' : "") +
    ">" +
    icone(a) +
    '<span class="grow" style="gap:4px"><span class="b17">' +
    escHtml(e.titulo) +
    '</span><span class="meta"><span>' +
    escHtml(e.quando || e.descricao || "") +
    "</span>" +
    vt +
    (e.exemplo ? '<span class="tag ex">Exemplo</span>' : "") +
    "</span>" +
    vf +
    fx +
    "</span></a>"
  );
}

function avisosHome(r) {
  var al = r.filter((x) => nivelAviso(x) === "alerta").slice(0, 3),
    inf = r.filter((x) => nivelAviso(x) !== "alerta").length,
    txt = inf ? (inf === 1 ? "1 aviso informativo" : inf + " avisos informativos") : "";
  if (al.length)
    return (
      '<section class="sec t stack"><div class="row-h"><h2 class="h2">Avisos</h2><a class="more" href="/util/avisos">Ver todos</a></div>' +
      al.map((x) => cartaoAviso(x)).join("") +
      (txt ? '<a class="more" href="/util/avisos">Mais ' + txt + "</a>" : "") +
      "</section>"
    );
  return (
    '<section class="sec t"><a class="ok-line" href="/util/avisos">' +
    icone("check", 20) +
    '<span class="grow">Sem cortes de água nem de estradas anunciados' +
    (txt
      ? '<span class="s14" style="display:block;font-weight:400">' + txt + " em Cortes e avisos</span>"
      : "") +
    "</span>" +
    icone("chevron-right", 20, "chev") +
    "</a></section>"
  );
}

// Uma linha cada, para o início: quem vem pela farmácia ou por um corte de estrada encontra-o sem mosaicos.
async function farmaciaLinha(env) {
  var a = await dbPrimeira(
    env,
    "SELECT nome, telefone FROM farmacias_servico WHERE data=?1 ORDER BY id DESC LIMIT 1",
    escalaData(),
  );
  return a
    ? '<p>Farmácia de serviço agora: <a href="/util/farmacias">' +
        escHtml(a.nome) +
        "</a>" +
        (a.telefone ? ", " + telLinks(escHtml(a.telefone)) : "") +
        ".</p>"
    : "";
}

function avisosAlerta(r) {
  return r
    .filter((x) => nivelAviso(x) === "alerta")
    .slice(0, 2)
    .map((x) => '<p>Aviso: <a href="/util/avisos">' + escHtml(x.titulo) + "</a>.</p>")
    .join("");
}

async function avisosPagina(env, d) {
  var al = d.filter((x) => nivelAviso(x) === "alerta"),
    inf = d.filter((x) => nivelAviso(x) !== "alerta"),
    ult = null;
  try {
    ult = await dbPrimeira(
      env,
      "SELECT MAX(created_at) AS t FROM grok_reports WHERE kind IN ('manha','avisos','farmacia')",
    );
  } catch {}
  var vx = ult && ult.t ? lerDataVerificacao(ult.t) : null,
    card = (x) => {
      var su = safeUrl(x.fonte_url);
      return cartaoAviso(x, su ? escHtml(su) : "/util/avisos", !!su);
    };
  var c =
    '<h2 class="h2">Cortes de água, estradas e obras</h2>' +
    (al.length
      ? '<div class="stack mt14">' + al.map(card).join("") + "</div>"
      : '<p class="ok-line mt14">' +
        icone("check", 20) +
        '<span class="grow">Sem cortes de água nem condicionamentos de estrada anunciados' +
        (vx ? ". Fontes oficiais verificadas " + escHtml(vx.txt) : "") +
        ".</span></p>");
  if (inf.length)
    c += '<h2 class="h2 mt20">Outros avisos</h2><div class="stack mt14">' + inf.map(card).join("") + "</div>";
  return (
    c +
    '<p class="mt16 s15 sub">Cada aviso abre a página oficial da entidade que o publicou. Viu um corte que não está aqui? <a href="/corrigir?p=%2Futil%2Favisos">Diga-nos.</a></p>'
  );
}

var GUIAFONTES =
  '<p class="s14 sub mt16">Fontes: <a href="https://comunicacao.sas.utad.pt/Media/Default/Alojamento/2026_27/Despacho_RT_18_2026_Reg_RU.pdf" rel="noopener" target="_blank">SASUTAD</a> (residências), <a href="https://www.portaldasfinancas.gov.pt" rel="noopener" target="_blank">Portal das Finanças</a> (recibos de renda), <a href="https://www.sns24.gov.pt" rel="noopener" target="_blank">SNS 24</a>, <a href="https://www.gov.pt" rel="noopener" target="_blank">gov.pt</a> e <a href="https://www.urbanosvilareal.pt" rel="noopener" target="_blank">Urbanos de Vila Real</a>. Revisto a 30 de novembro de 2026.</p>';

export { GUIAFONTES, avisosAlerta, avisosHome, farmaciaLinha, paginaUtil };
