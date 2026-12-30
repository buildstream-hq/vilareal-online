// Página de Início (29 dez 2026): a porta da newsletter. Uma promessa, um campo, a última edição e a agenda da semana.
// O diretório, o mapa, os estudantes e os mosaicos do guia saíram daqui; continuam no menu e nos mesmos endereços.
import { semanaEv, semanaHtml } from "./agenda.js";
import { dataComAno, dataLisboa, dbTodas, emRem, escHtml, filtroPublicado } from "./base.js";
import { icone } from "./icones.js";
import { CSS_TOPO, formNewsletter, pagina, topoFoto } from "./layout.js";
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
    m = />A história<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>\s*(<img[^>]*>)?\s*(?:<(?:p|div)[^>]*>([\s\S]*?)<\/(?:p|div)>)?/.exec(h),
    img = m && /\ssrc="(?:https:\/\/vilareal\.online)?(\/assets\/edicoes\/[\w-]+\.(?:jpe?g|png|webp))"/i.exec(m[2] || ""),
    alt = img && /\salt="([^"]*)"/i.exec(m[2]),
    prev = /<div style="display:\s*none[^"]*">([^<]*)/i.exec(h);
  return {
    escolhas: escolhas.length === 3 ? escolhas : [],
    historia: m ? { titulo: limpo(m[1]), texto: abertura(m[3]), img: img ? img[1] : "", alt: alt ? limpo(alt[1]).replace(/"/g, "&quot;") : "" } : null,
    previa: prev ? limpo(prev[1]) : "",
  };
}

// A edição como folha impressa: título grande, as três escolhas em colunas e a história com a ilustração ao lado.
function amostra(e) {
  if (!e) return "";
  let c = lerEdicao(e.html),
    url = `/newsletter/${escHtml(e.data)}`,
    h = c.historia;
  return `<section class="hm-ed" id="edicoes"><article class="hm-fo"><header><p class="hm-k">A última edição<span>${escHtml(dataComAno(e.data))}</span></p><h2><a href="${url}">${escHtml(e.titulo)}</a></h2>${c.previa ? `<p>${c.previa}</p>` : ""}</header>
${c.escolhas.length ? `<ol>${c.escolhas.map((x) => `<li><span class="hm-num" aria-hidden="true">${x.n}</span><p class="hm-q">${x.quando}</p><h3>${x.titulo}</h3><p>${x.texto}</p></li>`).join("")}</ol>` : ""}
${h ? `<div class="hm-hi${h.img ? "" : " so"}">${h.img ? `<img src="${h.img}" alt="${h.alt}" loading="lazy">` : ""}<div><p class="hm-q">A história</p><h3>${h.titulo}</h3>${h.texto ? `<p>${h.texto}</p>` : ""}<a class="hm-ler" href="${url}">Ler a edição completa</a></div></div>` : `<a class="hm-ler" href="${url}">Ler a edição completa</a>`}</article></section>`;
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
    head: `<style>${emRem(CSS_INICIO)}</style>`,
    body: `${topoFoto("Três escolhas para a semana e uma história da terra, no seu email. Grátis.", formNewsletter("inicio", "inicio-topo", "topo"))}
<div class="hm">${amostra(edicoes[0])}
<section class="hm-ag"><header><h2>Esta semana</h2><a href="/agenda">Ver a agenda completa</a></header>${semanaHtml(eventos, "lista")}</section>
<section class="hm-la">${anteriores(edicoes.slice(1))}<div class="hm-dia">${farmacia}${avisosAlerta(avisos)}</div></section></div>
<section class="hm-fim"><div><h2>Quinta-feira, às&nbsp;8h da&nbsp;manhã, no&nbsp;seu&nbsp;email.</h2><p>A próxima edição sai na ${escHtml(proximaQuinta())}. Projeto independente, sem ligação à Câmara nem a partidos. <a href="/sobre">Quem&nbsp;o&nbsp;faz</a></p></div>${formNewsletter("inicio-fim", "inicio-fim", "topo")}</section>`,
  });
}

var CSS_INICIO = `${CSS_TOPO}.hm h2,.hm-fim h2{font:700 clamp(2rem,1.6rem + 1.8vw,3.25rem)/1.06 var(--serif);letter-spacing:-.022em;text-wrap:balance}
.hm h3{font:700 21px/1.22 var(--serif);letter-spacing:-.01em;text-wrap:balance}
.hm-ed{background:#fff}.hm-fo,.hm-ag,.hm-la{max-width:1120px;margin:0 auto;padding:48px 20px}
.hm-k{display:flex;justify-content:space-between;gap:12px;padding-bottom:10px;margin-bottom:20px;border-bottom:3px solid var(--vinho);font-size:14px;font-weight:600}.hm-k span{font-weight:400;color:var(--sub)}
.hm-fo h2 a{color:inherit;text-decoration:none}.hm-fo h2 a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}.hm-fo header>p:last-child{margin-top:12px;font-size:18px;color:var(--sub);max-width:36em}
.hm-fo ol{list-style:none;margin:32px 0 0;padding:0}.hm-fo li{position:relative;padding:20px 0 20px 52px;border-top:1px solid var(--linha)}
.hm-num{position:absolute;left:0;top:14px;font:700 44px/1 var(--serif);font-variant-numeric:lining-nums;color:#b24a2d}
.hm-q{margin-bottom:4px;font-size:14px;font-weight:600;color:#a04126}.hm-fo li>p:last-child,.hm-hi p:not(.hm-q){margin-top:8px;font-size:16px;line-height:1.55;color:#3d4650}
.hm-hi{border-top:1px solid var(--linha);padding-top:28px;display:grid;gap:20px}.hm-hi img{display:block;width:100%;height:auto}.hm-hi h3{font-size:28px;line-height:1.14}
.hm-ler{display:inline-flex;align-items:center;min-height:48px;margin-top:12px;font-weight:700;color:#a04126;text-underline-offset:4px}
.hm-ag header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 24px;margin-bottom:12px}.hm-ag header a{font-weight:600;color:#a04126;text-underline-offset:4px;padding:10px 0}
.hm-la{padding-top:0}.hm-la .h2{font-size:24px}.hm-ant{margin:12px 0 0;padding:0;list-style:none}.hm-ant li{padding:14px 0;border-top:1px solid var(--linha)}.hm-ant a{display:block;font:700 18px/1.3 var(--serif);text-decoration:none}.hm-ant a:hover{text-decoration:underline}.hm-ant .sub{font-size:14px}
.hm-dia{margin-top:8px;font-size:15px}.hm-dia p{padding:12px 0;border-top:1px solid var(--linha)}
.hm-fim{background:#1f2d3d;color:#fff;padding:56px 20px}.hm-fim>*{max-width:1120px;margin-left:auto;margin-right:auto}.hm-fim p a{color:#fff}.hm-fim>div p{margin-top:14px;font-size:17px;line-height:1.5;color:rgba(255,255,255,.86)}
main>.wrap{display:none}.foot{margin-top:0}
.hm-ag .ev{position:relative;padding:18px 0}.hm-ag .mini{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:0 8px;align-content:center;justify-content:start;width:92px;height:auto;border:0;background:none;box-shadow:none;text-align:left;overflow:visible}.hm-ag .mini .n{grid-row:1/3;font-size:38px;line-height:1;color:#b24a2d;background:none;padding:0;margin:0;min-width:44px}.hm-ag .mini .d,.hm-ag .mini .m{align-self:end;background:none;color:var(--sub);font:600 13px/1.2 var(--sans);text-transform:none;letter-spacing:0;padding:0;margin:0;text-align:left}.hm-ag .mini .m{align-self:start}.hm-ag .b17{font:700 20px/1.25 var(--serif)}.hm-ag .ev-cat{display:none}.hm-ag .ev:hover .b17{text-decoration:underline;text-underline-offset:4px}
@media(min-width:900px){.hm-fo,.hm-ag{padding:88px 24px}.hm-la{padding:0 24px 88px}
.hm-fo ol{display:grid;grid-template-columns:repeat(3,1fr);margin-top:48px}.hm-fo li{padding:0 28px;border-top:0;border-left:1px solid var(--linha)}.hm-fo li:first-child{padding-left:0;border-left:0}.hm-fo li:last-child{padding-right:0}
.hm-num{position:static;display:block;font-size:64px;margin-bottom:14px}
.hm-hi{grid-template-columns:7fr 5fr;gap:48px;align-items:center;margin-top:56px;padding-top:56px}.hm-hi.so{display:block}.hm-hi h3{font-size:36px}.hm-hi p:not(.hm-q){font-size:17px}
.hm-ag .ev{align-items:center;padding:22px 0}.hm-ag .b17{font-size:24px}.hm-ag .ev .grow{padding-right:220px}.hm-ag .ev .tags{position:absolute;right:0;top:50%;transform:translateY(-50%);margin:0}
.hm-la{display:grid;grid-template-columns:7fr 5fr;gap:0 64px}.hm-ant{grid-column:1}.hm-dia{grid-column:2;grid-row:1/3;margin-top:44px}
.hm-fim{padding:88px 0}.hm-fim{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,504px) minmax(0,504px) minmax(0,1fr);gap:0 64px;align-items:center}.hm-fim>div{grid-column:2;margin:0}.hm-fim>form{grid-column:3;margin:0;width:100%}}`;

export { lerEdicao, paginaInicio };
