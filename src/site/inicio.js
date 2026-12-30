// Página de Início (29 dez 2026): a porta da newsletter. Uma promessa, um campo, a última edição e a agenda da semana.
// O diretório, o mapa, os estudantes e os mosaicos do guia saíram daqui; continuam no menu e nos mesmos endereços.
import { semanaEv, semanaHtml } from "./agenda.js";
import { dataComAno, dataLisboa, dbTodas, escHtml, filtroPublicado } from "./base.js";
import { icone } from "./icones.js";
import { formNewsletter, pagina } from "./layout.js";
import { nlForm, proximaQuinta } from "./newsletter.js";
import { avisosAlerta, farmaciaLinha } from "./util.js";

// A amostra tira-se do próprio email da edição: as três escolhas numeradas e a história com a ilustração.
// Não há nada para preencher à mão. Se o email mudar de formato e faltar uma escolha, mostra-se só o título e a antevisão.
var limpo = (t) =>
  String(t || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:nbsp|zwnj|#847|#8199|shy);/g, " ")
    .replace(/\s+/g, " ")
    .replace(/</g, "&lt;")
    .trim();

// Frases inteiras até passar de 70 carateres, para nunca cortar a meio de uma palavra.
function abertura(t) {
  let r = "";
  for (let f of limpo(t).split(/(?<=[.!?])\s+(?=[«A-ZÀ-Ú0-9])/)) {
    if (r.length > 70 || (r && r.length + f.length > 230)) break;
    r += (r ? " " : "") + f;
  }
  return r;
}

// No email de quinta, «Hoje» e «Amanhã» estão certos; no site leem-se a semana toda, por isso passam a dia da semana.
var diaFixo = (t) => t.replace(/^hoje\b/i, "Quinta").replace(/^amanhã(?![a-zà-ú])/i, "Sexta");

function lerEdicao(html) {
  let h = String(html || ""),
    escolhas = [...h.matchAll(/>0([1-3])<\/td>\s*<td[^>]*>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<(p|div)[^>]*>([\s\S]*?)<\/\4>/g)].map((m) => ({
      n: m[1],
      quando: diaFixo(limpo(m[2])),
      titulo: limpo(m[3]),
      texto: abertura(m[5]),
    })),
    m = />A história<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>\s*(<img[^>]*>)?/.exec(h),
    img = m && /\ssrc="(?:https:\/\/vilareal\.online)?(\/assets\/edicoes\/[\w-]+\.(?:jpe?g|png|webp))"/i.exec(m[2] || ""),
    alt = img && /\salt="([^"]*)"/i.exec(m[2]),
    prev = /<div style="display:\s*none[^"]*">([^<]*)/i.exec(h);
  return {
    escolhas: escolhas.length === 3 ? escolhas : [],
    historia: m ? { titulo: limpo(m[1]), img: img ? img[1] : "", alt: alt ? limpo(alt[1]).replace(/"/g, "&quot;") : "" } : null,
    previa: prev ? limpo(prev[1]) : "",
  };
}

function amostra(e) {
  if (!e) return "";
  let c = lerEdicao(e.html),
    url = `/newsletter/${escHtml(e.data)}`,
    h = c.historia;
  return `<section class="sec hm-ed" id="edicoes"><h2 class="h2">A última edição</h2>
<article class="hm-am"><header><span class="ev-cat">${escHtml(dataComAno(e.data))}</span><h3 class="hm-n"><a href="${url}">${escHtml(e.titulo)}</a></h3>${c.previa ? `<p>${c.previa}</p>` : ""}</header>
${c.escolhas.length ? `<ol>${c.escolhas.map((x) => `<li><span class="hm-num" aria-hidden="true">0${x.n}</span><div><span class="ev-cat">${x.quando}</span><b>${x.titulo}</b><p>${x.texto}</p></div></li>`).join("")}</ol>` : ""}
${h ? `<div class="hm-hi"><span class="ev-cat">A história</span><b>${h.titulo}</b>${h.img ? `<img src="${h.img}" alt="${h.alt}" loading="lazy">` : ""}</div>` : ""}
<a class="hm-ler" href="${url}">Ler a edição completa</a></article></section>`;
}

var anteriores = (eds) =>
  eds.length
    ? `<h2 class="h2">Edições anteriores</h2><ul class="hm-ant">${eds.map((e) => `<li><a href="/newsletter/${escHtml(e.data)}">${escHtml(e.titulo)}</a><span class="sub">${escHtml(dataComAno(e.data))}</span></li>`).join("")}</ul>`
    : "";

async function paginaInicio(env) {
  let hj = dataLisboa(),
    [avisos, eventos, edicoes, farmacia] = await Promise.all([
      dbTodas(
        env,
        `SELECT * FROM avisos WHERE ${filtroPublicado("avisos")} AND (fim IS NULL OR fim>=?1) ORDER BY (tipo='agua') DESC, inicio LIMIT 20`,
        hj,
      ),
      semanaEv(env, hj),
      dbTodas(env, "SELECT data, titulo, html FROM edicoes WHERE publicado=1 ORDER BY data DESC LIMIT 4"),
      farmaciaLinha(env),
    ]);
  return pagina({
    path: "/",
    tab: "inicio",
    head: `<style>${CSS_INICIO}</style>`,
    body: `<div class="hm"><section class="hm-topo"><h1 class="h1">Todas as quintas, o que vale a pena fazer em Vila Real</h1>
<p class="hm-l">Um email com três escolhas para a semana e uma história da terra. Diz a que horas, quanto custa e se dá para levar os miúdos.</p>
${formNewsletter("inicio", "inicio-topo")}<p class="nf-s">A próxima edição sai na ${escHtml(proximaQuinta())}, às 8h00. Projeto independente, sem ligação à Câmara nem a partidos. <a href="/sobre">Quem o faz</a></p></section>
${amostra(edicoes[0])}
<section class="sec hm-ag"><h2 class="h2">Esta semana em Vila Real</h2>${semanaHtml(eventos, "lista")}<a class="btn o mt16" href="/agenda">Ver a agenda completa</a></section>
<section class="sec hm-la">${anteriores(edicoes.slice(1))}<div class="hm-dia">${farmacia}${avisosAlerta(avisos)}</div></section>
<section class="sec hm-fim">${nlForm("Quer a próxima?", "inicio-fim", "inicio-fim", false)}</section></div>`,
  });
}

var CSS_INICIO = `.hm{max-width:1120px;margin:0 auto}
.hm-topo{padding:28px 20px 4px}.hm-topo .h1{text-wrap:balance}
.hm-l{margin-top:12px;font-size:18px;line-height:1.5}
.hm-am{margin-top:14px;padding:18px;border:1px solid var(--linha);border-radius:var(--r-md);background:#fff;box-shadow:var(--sh-xs)}
.hm-am header{padding-bottom:14px;border-bottom:1px solid var(--linha)}.hm-am header p{margin-top:6px}
.hm-n{margin:4px 0 0;font:700 25px/1.2 var(--serif)}.hm-n a{color:inherit;text-decoration:none}.hm-n a:hover{text-decoration:underline}
.hm-am ol{margin:0;padding:0;list-style:none}.hm-am li{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--linha)}
.hm-num{flex:none;width:34px;font:700 26px/1.1 var(--serif);font-variant-numeric:lining-nums;color:#b24a2d}
.hm-am b{display:block;margin-top:2px;font:700 18px/1.3 var(--serif)}.hm-am li p{margin-top:4px;font-size:16px;line-height:1.5}
.hm-hi{padding:14px 0}.hm-hi img{display:block;width:100%;height:auto;margin-top:10px;border-radius:4px}
.hm-ler{display:inline-flex;align-items:center;min-height:44px;font-weight:700;color:#b24a2d}
.hm-ant{margin:8px 0 0;padding:0;list-style:none}
.hm-ant li{display:flex;flex-direction:column;padding:10px 0;border-bottom:1px solid var(--linha)}
.hm-ant a{font-weight:600;text-decoration:none}.hm-ant a:hover{text-decoration:underline}.hm-ant .sub{font-size:14px}
.hm-dia{margin-top:12px;font-size:15px;line-height:1.5}.hm-dia p{padding:10px 0}.hm-dia p+p{border-top:1px solid var(--linha)}
@media(min-width:1024px){.hm{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto 1fr;gap:0 64px;padding:36px 24px 0}
.hm .sec,.hm-topo{padding-left:0;padding-right:0}
.hm-topo,.hm-ed{padding-top:0!important}.hm-topo .h1{font-size:44px;line-height:1.1}.hm-l{font-size:19px}
.hm-ed{grid-column:2;grid-row:1/3}.hm-ag{grid-column:1;grid-row:2}
.hm-ag,.hm-la,.hm-fim{padding-top:44px}}`;

export { paginaInicio };
