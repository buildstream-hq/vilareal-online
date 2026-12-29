// Página de Início (29 dez 2026): a porta da newsletter. Uma promessa, um campo, a última edição e a agenda da semana.
// O diretório, o mapa, os estudantes e os mosaicos do guia saíram daqui; continuam no menu e nos mesmos endereços.
import { semanaEv, semanaHtml } from "./agenda.js";
import { dataComAno, dataLisboa, dbTodas, escHtml, filtroPublicado } from "./base.js";
import { icone } from "./icones.js";
import { formNewsletter, pagina } from "./layout.js";
import { nlForm, proximaQuinta } from "./newsletter.js";
import { avisosAlerta, farmaciaLinha } from "./util.js";

// A capa da edição tira-se do próprio email: a primeira ilustração e o texto de antevisão. Não há nada para preencher à mão.
function capaEdicao(html) {
  let h = String(html || ""),
    img = /<img[^>]*\ssrc="https:\/\/vilareal\.online(\/assets\/edicoes\/[a-z0-9-]+\.jpg)"[^>]*>/i.exec(h),
    alt = img && /\salt="([^"]*)"/i.exec(img[0]),
    prev = /<div style="display:\s*none[^"]*">([^<]{10,240})/i.exec(h);
  return { img: img ? img[1] : "", alt: alt ? alt[1] : "", previa: prev ? prev[1].trim() : "" };
}

function capa(e) {
  if (!e) return "";
  let c = capaEdicao(e.html);
  return `<section class="sec hm-ed"><h2 class="h2">A última edição</h2>
<a class="hm-capa" href="/newsletter/${escHtml(e.data)}">${c.img ? `<img src="${escHtml(c.img)}" alt="${c.alt}" width="1040" height="693">` : ""}<span class="hm-t"><span class="ev-cat">${escHtml(dataComAno(e.data))}</span><span class="hm-n">${escHtml(e.titulo)}</span>${c.previa ? `<span>${c.previa}</span>` : ""}<span class="hm-ler">Ler a edição</span></span></a></section>`;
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
${formNewsletter("inicio", "inicio-topo")}<p class="nf-s">A próxima edição sai na ${escHtml(proximaQuinta())}, às 8h00.</p></section>
${capa(edicoes[0])}
<section class="sec hm-ag"><h2 class="h2">Esta semana em Vila Real</h2>${semanaHtml(eventos, "lista")}<a class="btn o mt16" href="/agenda">Ver a agenda completa</a></section>
<section class="sec hm-la" id="edicoes">${anteriores(edicoes.slice(1))}<div class="hm-dia">${farmacia}${avisosAlerta(avisos)}</div><div class="hm-fim">${nlForm("Quer a próxima?", "inicio-fim", "inicio-fim")}</div></section></div>`,
  });
}

var CSS_INICIO = `.hm{max-width:1120px;margin:0 auto}
.hm-topo{padding:28px 20px 4px}.hm-topo .h1{text-wrap:balance}
.hm-l{margin-top:12px;font-size:18px;line-height:1.5}
.hm-capa{display:block;margin-top:14px;overflow:hidden;border:1px solid var(--linha);border-radius:var(--r-md);background:#fff;box-shadow:var(--sh-xs);color:var(--granito);text-decoration:none}
.hm-capa:hover{color:var(--granito);border-color:var(--vinho)}
.hm-capa img{display:block;width:100%;height:auto}
.hm-t{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px}
.hm-n{font:700 23px/1.22 var(--serif)}
.hm-ler{margin-top:4px;font-weight:700;color:#b24a2d}
.hm-ant{margin:8px 0 0;padding:0;list-style:none}
.hm-ant li{display:flex;flex-direction:column;padding:10px 0;border-bottom:1px solid var(--linha)}
.hm-ant a{font-weight:600;text-decoration:none}.hm-ant a:hover{text-decoration:underline}.hm-ant .sub{font-size:14px}
.hm-dia{margin-top:20px;font-size:15px;line-height:1.5}.hm-fim{margin-top:24px}.hm-dia p{padding:10px 0;border-top:1px solid var(--linha)}
@media(min-width:1024px){.hm{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 64px;padding:24px 24px 0}
.hm .sec,.hm-topo{padding-left:0;padding-right:0}
.hm-topo{padding-top:0}.hm-topo .h1{font-size:44px;line-height:1.1}.hm-l{font-size:19px}
.hm-ag,.hm-la{padding-top:48px}.hm-topo{align-self:center}}`;

export { paginaInicio };
