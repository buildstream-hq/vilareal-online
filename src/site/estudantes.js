// Estudantes: guia de chegada à UTAD e quartos.
import { dbPrimeira, dbTodas, escHtml, filtroPublicado } from "./base.js";
import { icone } from "./icones.js";
import { caixaNewsletter, pagina, tagExemplo } from "./layout.js";
import { ESTALT } from "./pesquisa.js";
import { GUIAFONTES } from "./util.js";

var FILTROS_QUARTOS = [
  ["max250", "Até 250 €"],
  ["despesas", "Despesas incluídas"],
  ["utad", "Perto da UTAD"],
];

function cartaoQuarto(e) {
  let o = [
    e.despesas ? "Despesas incluídas" : "",
    e.mobilado ? "Mobilado" : "",
    e.wc_privativo ? "Casa de banho privativa" : "",
  ].filter(Boolean);
  return `<article class="quarto"><div class="foto" aria-hidden="true">${icone("bed", 30)}</div><div class="in"><span class="preco">${escHtml(e.preco)} € <small>por mês</small></span><h3 class="b17">${escHtml(e.titulo)}</h3>
${e.zona ? `<span class="s15 sub">${escHtml(e.zona)}</span>` : ""}${e.disponivel ? `<span class="s15">Disponível ${escHtml(e.disponivel)}</span>` : ""}<div class="tags mt6">${o.map((a) => `<span class="tag g">${a}</span>`).join("")}${tagExemplo(e.exemplo)}</div>
<details class="mt10"><summary class="btn sm o" style="list-style:none">Ver contacto</summary><div class="mt10 s15">${e.exemplo ? "Contacto de exemplo: este anúncio não é real." : `${escHtml(e.contacto_nome || "")}${e.contacto_tel ? ` · <a href="tel:${escHtml(e.contacto_tel.replace(/\s/g, ""))}">${escHtml(e.contacto_tel)}</a>` : ""}${e.contacto_email ? ` · <a href="mailto:${escHtml(e.contacto_email)}">${escHtml(e.contacto_email)}</a>` : ""}`}</div></details></div></article>`;
}

var AVISO_QUARTOS = `<p class="alert-box mt14">${icone("shield-check", 20)}<strong>Nunca pague antes de visitar o quarto.</strong> Desconfie de pedidos de sinal por transferência.</p>`;

async function paginaEstudantes(env, url, a = "") {
  if (a === "guia") return paginaGuiaEstudante();
  if (a === "quartos/anunciar") return paginaAnunciarQuarto(url);
  let t = new Set(
      (url.searchParams.get("f") || "").split(",").filter((x) => FILTROS_QUARTOS.some((v2) => v2[0] === x)),
    ),
    s = `SELECT * FROM quartos WHERE ${filtroPublicado("quartos")}`;
  (t.has("max250") && (s += " AND preco<=250"),
    t.has("despesas") && (s += " AND despesas=1"),
    t.has("utad") && (s += " AND perto_utad=1"));
  let r =
    a === "quartos"
      ? await dbTodas(env, s + " ORDER BY id DESC LIMIT 100")
      : a
        ? null
        : await dbTodas(env, s + " ORDER BY id DESC LIMIT 2");
  if (!r) return null;
  let tot =
      (await dbPrimeira(env, `SELECT COUNT(*) AS n FROM quartos WHERE ${filtroPublicado("quartos")}`))?.n ||
      0,
    n = (h) => {
      let d = new Set(t);
      d.has(h) ? d.delete(h) : d.add(h);
      let p = [...d].join(",");
      return `/estudantes/quartos${p ? "?f=" + encodeURIComponent(p) : ""}`;
    },
    hq = a === "quartos" ? "h1" : "h2",
    i = `<section class="sec${a === "quartos" ? " t" : ""}"><${hq} class="${hq}">Quartos para estudantes</${hq}>${tot ? `<div class="chips mt14">${FILTROS_QUARTOS.map(([h, d]) => `<a class="chip" href="${escHtml(n(h))}"${t.has(h) ? ' aria-current="true"' : ""}>${d}</a>`).join("")}</div>` : ""}
<div class="stack mt14">${r.length ? r.map(cartaoQuarto).join("") : `<p class="empty">Ainda não há quartos publicados${t.size ? " com estes filtros" : ""}. Os primeiros anúncios aparecem aqui assim que forem revistos.</p>${ESTALT}`}</div>
${a === "quartos" ? "" : '<a class="btn o mt14" href="/estudantes/quartos">Ver todos os quartos</a>'}${AVISO_QUARTOS}</section>\n<section class="sec"><div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><h3 class="h2">É senhorio?</h3><p>Anuncie um quarto gratuitamente. Revemos cada anúncio antes de publicar.</p><a class="btn" href="/estudantes/quartos/anunciar">Anunciar um quarto</a></div></section>`,
    c =
      a === "quartos"
        ? `<div class="back"><a href="/estudantes">${icone("chevron-left", 20)}<span>Estudantes</span></a></div>${i}${caixaNewsletter("Novos quartos e a agenda académica, no seu email", "quartos")}`
        : `<section class="sec t"><h1 class="h1">Estudantes</h1><p class="lead">Para quem chega à UTAD e para quem já cá está.</p></section>\n<section class="sec"><h2 class="h2">Guia de chegada</h2><div class="mt6">${ESTUDANTES_SECCOES.map(([h, d, p, m]) => `<a class="list-row" href="/estudantes/guia#${h}"><span class="ibox v lg">${icone(d)}</span><span class="grow"><span class="b17">${p}</span><span class="s15 sub">${m}</span></span>${icone("chevron-right", 20, "chev")}</a>`).join("")}</div></section>
${tot < 10 ? i.slice(i.indexOf('<section class="sec"><div class="card"')) : i}${caixaNewsletter("Novos quartos e a agenda académica, no seu email", "estudantes")}`;
  return pagina({
    title: a === "quartos" ? "Quartos para estudantes" : "Estudantes",
    desc: "Guia de chegada à UTAD e quartos para estudantes em Vila Real.",
    path: "/estudantes" + (a ? "/" + a : ""),
    tab: "estudantes",
    body: c,
  });
}

var ESTUDANTES_SECCOES = [
  ["alojamento", "bed", "Alojamento", "Quartos, residências, contratos"],
  ["transportes", "bus", "Transportes", "Autocarros para o campus"],
  ["saude", "cross", "Saúde", "Centro de saúde e SNS 24"],
  ["papelada", "file-text", "Papelada", "Morada, Finanças e documentos"],
  ["comer-e-sair", "users", "Comer e sair", "Cantinas, cafés e vida académica"],
];

function paginaGuiaEstudante() {
  let e = `<div class="back"><a href="/estudantes">${icone("chevron-left", 20)}<span>Estudantes</span></a></div>\n<section class="sec" style="padding-top:12px"><h1 class="h1">Guia de chegada à UTAD</h1><p class="lead">O essencial para as primeiras semanas em Vila Real.</p></section>\n<section class="sec prose">\n<h2 id="alojamento">Alojamento</h2><p>Comece a procurar cedo: antes do início das aulas a procura é grande. A UTAD tem residências universitárias geridas pelos Serviços de Ação Social; veja as condições e as candidaturas no <a href="https://www.utad.pt" rel="noopener">site da UTAD</a>.</p>\n<ul><li>Visite sempre o quarto antes de pagar qualquer valor.</li><li>Peça contrato escrito e recibo de renda. Os senhorios devem passar recibos eletrónicos no Portal das Finanças.</li><li>Confirme o que está incluído: água, luz, gás e internet.</li></ul>\n<p><a href="/estudantes/quartos">Ver quartos para estudantes</a></p>\n<h2 id="transportes">Transportes</h2><p>Os autocarros urbanos ligam o centro da cidade ao campus. Veja as linhas e os horários na aplicação <strong>UrbVR</strong> dos Urbanos de Vila Real. <a href="/util/autocarros">Mais sobre os autocarros</a>.</p>\n<h2 id="saude">Saúde</h2><p>Se não for uma emergência, ligue primeiro para o <strong>SNS 24: 808 24 24 24</strong>. Em caso de emergência, ligue <strong>112</strong>. Pode inscrever-se no centro de saúde da área onde mora. <a href="/util/saude">Saúde e urgências em Vila Real</a>.</p>\n<h2 id="papelada">Papelada</h2><ul><li>Número de contribuinte (NIF): é preciso para contratos, recibos e muitas compras.</li><li>Morada: se mudar de casa, pode alterar a morada do Cartão de Cidadão online, em <a href="https://www.gov.pt" rel="noopener">gov.pt</a>.</li><li>A <a href="/util/loja-do-cidadao">Loja do Cidadão</a> junta vários serviços num só lugar.</li></ul>\n<h2 id="comer-e-sair">Comer e sair</h2><p>As cantinas e bares da UTAD têm refeições a preço social. Para cafés, restaurantes e o que se passa na cidade, veja o <a href="/negocios/categoria/restaurantes-e-cafes">diretório</a> e a <a href="/agenda">agenda</a>.</p>\n${GUIAFONTES}</section>${caixaNewsletter("Novos quartos e a agenda académica, no seu email", "guia-estudante")}`;
  return pagina({
    title: "Guia de chegada à UTAD",
    desc: "Alojamento, transportes, saúde e papelada: o essencial para estudantes que chegam a Vila Real.",
    path: "/estudantes/guia",
    tab: "estudantes",
    body: e,
  });
}

function paginaAnunciarQuarto(url) {
  if (url.searchParams.get("ok") === "1")
    return pagina({
      title: "Anúncio recebido",
      path: "/estudantes/quartos/anunciar",
      noindex: true,
      body: '<section class="sec t stack"><h1 class="h1">Obrigado!</h1><p>Recebemos o anúncio. Vamos revê-lo e avisamos por email quando estiver publicado.</p><a class="btn o" href="/estudantes/quartos">Ver quartos</a></section>',
    });
  let o = `<div class="back"><a href="/estudantes/quartos">${icone("chevron-left", 20)}<span>Quartos</span></a></div>\n<section class="sec" style="padding-top:12px"><h1 class="h1">Anunciar um quarto</h1><p class="lead">É grátis. Revemos cada anúncio antes de publicar.</p></section>\n<section class="sec"><form class="form-card" method="post" action="/estudantes/quartos/anunciar" data-sub>\n<div class="f"><label for="q-t">Título</label><input class="inp" id="q-t" name="titulo" required maxlength="100" placeholder="Por exemplo: quarto em casa partilhada"></div>\n<div class="f"><label for="q-p">Preço por mês (€)</label><input class="inp" id="q-p" name="preco" type="number" min="50" max="2000" required inputmode="numeric"></div>\n<div class="f"><label for="q-z">Zona</label><input class="inp" id="q-z" name="zona" required maxlength="120" placeholder="Por exemplo: a 10 minutos a pé da UTAD"></div>\n<div class="f"><label for="q-d">Disponível a partir de</label><input class="inp" id="q-d" name="disponivel" maxlength="60" placeholder="Por exemplo: 1 de janeiro"></div>\n<label class="check"><input type="checkbox" name="despesas" value="1"><span>Despesas incluídas</span></label>\n<label class="check"><input type="checkbox" name="mobilado" value="1"><span>Mobilado</span></label>\n<label class="check"><input type="checkbox" name="wc_privativo" value="1"><span>Casa de banho privativa</span></label>\n<label class="check"><input type="checkbox" name="perto_utad" value="1"><span>A menos de 15 minutos a pé da UTAD</span></label>\n<div class="f"><label for="q-desc">Descrição</label><textarea class="inp" id="q-desc" name="descricao" maxlength="800"></textarea></div>\n<div class="f"><label for="q-n">O seu nome</label><input class="inp" id="q-n" name="contacto_nome" required maxlength="80" autocomplete="name"></div>\n<div class="f"><label for="q-tel">Telefone para os estudantes</label><input class="inp" id="q-tel" name="contacto_tel" type="tel" maxlength="30" autocomplete="tel"></div>\n<div class="f"><label for="q-m">Email</label><input class="inp" id="q-m" name="contacto_email" type="email" required maxlength="254" autocomplete="email"><span class="hint">Mostramos o telefone e o email aos estudantes que pedirem o contacto.</span></div>\n<input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true">\n<label class="check"><input type="checkbox" name="consent" value="1" required><span>Confirmo que os dados são verdadeiros e aceito a <a href="/privacidade">política de privacidade</a></span></label>\n<button class="btn" type="submit">Enviar para revisão</button><p class="msg" role="status"></p></form></section>`;
  return pagina({
    title: "Anunciar um quarto",
    path: "/estudantes/quartos/anunciar",
    tab: "estudantes",
    body: o,
  });
}

export { paginaEstudantes };
