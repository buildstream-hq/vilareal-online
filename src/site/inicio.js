// Página de Início e previsão do tempo do IPMA.
import { semanaEv, semanaHtml } from "./agenda.js";
import {
  DIAS_SEMANA,
  MESES,
  dataLisboa,
  dbPrimeira,
  dbTodas,
  escHtml,
  escalaData,
  filtroPublicado,
  maiuscula,
} from "./base.js";
import { icone } from "./icones.js";
import { caixaNewsletter, pagina } from "./layout.js";
import { cartaoNegocio, negTodos } from "./negocios.js";
import { avisosHome } from "./util.js";

var TEMPO_IPMA = {
  1: "céu limpo",
  2: "pouco nublado",
  3: "parcialmente nublado",
  4: "muito nublado",
  5: "nuvens altas",
  6: "aguaceiros",
  7: "aguaceiros fracos",
  8: "aguaceiros fortes",
  9: "chuva",
  10: "chuva fraca",
  11: "chuva forte",
  12: "períodos de chuva",
  13: "períodos de chuva fraca",
  14: "períodos de chuva forte",
  15: "chuvisco",
  16: "neblina",
  17: "nevoeiro",
  18: "neve",
  19: "trovoada",
  20: "aguaceiros e trovoada",
  21: "granizo",
  22: "geada",
  23: "chuva e trovoada",
  24: "nebulosidade convectiva",
  25: "períodos de muito nublado",
  26: "nevoeiro",
  27: "nublado",
  28: "aguaceiros de neve",
  29: "chuva e neve",
  30: "chuva e neve",
};

async function previsaoTempo(e) {
  try {
    let o = await fetch("https://api.ipma.pt/open-data/forecast/meteorology/cities/daily/1171400.json", {
      cf: {
        cacheTtl: 1800,
        cacheEverything: true,
      },
    });
    if (!o.ok) return null;
    let a = await o.json(),
      t = (a.data || []).find((n) => n.forecastDate === e) || (a.data || [])[0];
    if (!t) return null;
    let s = +t.idWeatherType,
      r =
        s <= 1
          ? "sun"
          : s <= 3
            ? "cloud-sun"
            : s <= 5 || s === 25 || s === 27
              ? "cloud"
              : s === 16 || s === 17 || s === 26
                ? "cloud-fog"
                : s === 18 || s >= 28 || s === 22
                  ? "snowflake"
                  : s === 19 || s === 20 || s === 23
                    ? "cloud-lightning"
                    : s === 7 || s === 10 || s === 13 || s === 15
                      ? "cloud-drizzle"
                      : "cloud-rain";
    return {
      min: Math.round(+t.tMin),
      max: Math.round(+t.tMax),
      txt: TEMPO_IPMA[s] || "",
      icon: r,
    };
  } catch {
    return null;
  }
}

async function paginaInicio(env) {
  let o = dataLisboa(),
    a = new Date(o + "T12:00:00Z"),
    [t, s, r, n, i] = await Promise.all([
      previsaoTempo(o),
      dbPrimeira(env, "SELECT * FROM farmacias_servico WHERE data=?1 ORDER BY id DESC LIMIT 1", escalaData()),
      dbTodas(
        env,
        `SELECT * FROM avisos WHERE ${filtroPublicado("avisos")} AND (fim IS NULL OR fim>=?1) ORDER BY (tipo='agua') DESC, inicio LIMIT 20`,
        o,
      ),
      semanaEv(env, o),
      negTodos(env).then((L) =>
        L.filter((b) => (b.novidade && b.novidade !== "") || b.destaque == 1)
          .sort((a, b) => b.destaque - a.destaque || b.id - a.id)
          .slice(0, 2),
      ),
    ]),
    // Avisos com alerta (cortes) ficam no topo; a linha «sem cortes» desce para depois da agenda (10 dez 2026).
    avH = avisosHome(r),
    avOk = avH.includes('class="ok-line"'),
    // Frase de confiança junto ao botão: eventos verificados na fonte nos próximos 7 dias (10 dez 2026).
    nConf = n.filter((x) => x.exemplo == 0 && x.verificado == 1 && x.fonte_url).length,
    farmTel = s && s.telefone ? s.telefone.replace(/\s/g, "") : "",
    farmHtml = s
      ? `<div class="farm-row"><a class="farm" href="/util/farmacias"><span class="ibox">${icone("cross", 22)}</span><span class="grow"><span class="k">Farmácia de serviço agora</span><span class="b17">${escHtml(s.nome)}</span>${s.telefone ? `<span class="k">Tel. ${escHtml(s.telefone)}</span>` : ""}${s.ate ? `<span class="k">${escHtml((String(s.ate).match(/^at\xE9 \xE0s \d{1,2}h\d{2}/i) || [s.ate])[0])}</span>` : ""}</span>${icone("chevron-right", 20, "chev")}</a>${farmTel ? `<a class="farm-call" href="tel:${escHtml(farmTel)}" aria-label="Ligar para ${escHtml(s.nome)}">${icone("phone", 22)}<span>Ligar</span></a>` : ""}</div>`
      : `<a class="farm" href="tel:1400"><span class="ibox">${icone("phone", 22)}</span><span class="grow"><span class="k">Farmácia de serviço agora</span><span class="b17">Ligue 1400 para saber qual está aberta</span></span>${icone("phone", 20, "go")}</a>`,
    c = `
<section class="hero"><div class="wrap">
<div class="hero-top"><div class="folha" aria-hidden="true"><div class="d">${DIAS_SEMANA[a.getUTCDay()]}</div><div class="n">${a.getUTCDate()}</div><div class="m">${MESES[a.getUTCMonth()]}</div></div>
<div class="grow" style="gap:6px"><h1>Hoje em <br>Vila Real</h1>
${t ? `<div class="tempo">${icone(t.icon, 22)}<span>${t.min}° a ${t.max}°, ${escHtml(t.txt)}</span></div><span class="fonte">Previsão do <a href="https://www.ipma.pt/pt/otempo/prev.localidade.hora/#Vila%20Real&Vila%20Real" rel="noopener">IPMA</a></span>` : `<span class="fonte">${maiuscula(DIAS_SEMANA[a.getUTCDay()])}, ${a.getUTCDate()} de ${MESES[a.getUTCMonth()]}</span>`}
</div></div>
${farmHtml}\n<div class="sos-mini"><a href="tel:112"><span>Emergência</span><b>112</b></a><a href="tel:808242424"><span>SNS 24 (saúde)</span><b>808 24 24 24</b></a></div>\n</div></section>\n<section class="nl-topo" aria-labelledby="nt-h"><style>.nl-topo{max-width:1120px;margin:24px auto 0;padding:0 20px}.nl-topo form{margin-top:14px}.nl-topo form{background:var(--vinho-cl);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px}.nl-topo .t{margin:0;font-size:17px;line-height:1.4}.nl-topo .row{display:flex;gap:8px;flex-wrap:wrap}.nl-topo .row .inp{flex:1 1 220px;min-width:0;height:52px}.nl-topo .row .btn{width:auto;flex:0 0 auto}.nl-topo .msg:empty{display:none}.nl-topo .conf{display:flex;align-items:center;gap:6px;margin:0;font-size:15px;color:var(--vinha-e)}@media(min-width:900px){.nl-topo{padding:0 28px}.nl-topo form{padding:20px 24px}.nl-topo form>.btn{width:auto;align-self:flex-start;padding:0 28px}}@media print{.nl-topo{display:none}}</style><h2 class="h2" id="nt-h">O que fazer este fim de semana em Vila Real, todas as quintas no seu email</h2>
${semanaHtml(n, "escolhas")}
<form method="post" action="/subscrever?f=inicio-topo" data-sub>\n<p class="t"><b>Receba estas escolhas todas as quintas.</b> Grátis. Pode sair quando quiser.</p>\n<div class="row"><label class="sr" for="nt-email">O seu email</label><input class="inp" id="nt-email" type="email" name="email" required autocomplete="email" placeholder="O seu email"></div>\n<input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true">\n<label class="check" for="nt-ok"><input id="nt-ok" type="checkbox" name="consent" value="1" required><span>Aceito receber emails do Vila Real Online (agenda, avisos e novidades). <a href="/privacidade">Política de privacidade</a></span></label>\n<button class="btn" type="submit">Quero receber</button>\n${nConf >= 5 ? `<p class="conf">${icone("check", 18)}<span>${nConf} eventos confirmados na fonte esta semana</span></p>` : ""}\n<p class="msg" role="status"></p></form></section>\n<div class="home-grid">\n<div class="home-a">\n${avOk ? "" : avH}\n<section class="sec"><h2 class="h2">Esta semana em Vila Real</h2>\n<div class="chips mt14"><a class="chip" href="/agenda/hoje">Hoje</a><a class="chip" href="/agenda/amanha">Amanhã</a><a class="chip" href="/agenda/fim-de-semana">Fim de semana</a></div>\n<div class="mt6">${semanaHtml(n, "resto")}</div>
<a class="btn o mt16" href="/agenda">Ver a agenda completa</a></section>
${avOk ? avH : ""}<div class="nl-curta" style="margin-top:16px"><span class="grow" style="font-weight:700;line-height:1.35">Natal em Vila Real 2026: Mercado de Natal, Bila Natal e a agenda de dezembro</span><a class="btn" href="/natal">Ver</a></div>
</div>
<div class="home-n">${caixaNewsletter(void 0, "inicio")}</div>\n<div class="home-b">\n<section class="sec stack" style="gap:14px"><h2 class="h2">Guia útil</h2><div class="tiles">\n${[
      ["/util/farmacias", "pill", "Farmácias de serviço"],
      ["/util/saude", "hospital", "Saúde e urgências"],
      ["/util/autocarros", "bus", "Autocarros"],
      ["/util/loja-do-cidadao", "landmark", "Loja do Cidadão"],
      ["/util/avisos", "triangle-alert", "Cortes e avisos"],
      ["/util/contactos", "phone", "Contactos úteis"],
    ]
      .map(([h, d, p]) => `<a class="tile" href="${h}">${icone(d, 26)}<span>${p}</span></a>`)
      .join("")}
</div></section>
${i.length ? `<section class="sec stack" style="gap:14px"><h2 class="h2">Novidades nos negócios</h2><div class="stack">${i.map(cartaoNegocio).join("")}</div><a class="btn o" href="/negocios">Ver todos os negócios</a></section>` : ""}
<section class="sec stack">
<a class="link-card" href="/estudantes"><span class="ibox v lg">${icone("graduation-cap")}</span><span class="grow"><span class="b17">Estudantes</span><span class="s15 sub">Guia de chegada à UTAD e quartos</span></span>${icone("chevron-right", 20, "chev")}</a>
<a class="link-card" href="/negocios"><span class="ibox v lg">${icone("store")}</span><span class="grow"><span class="b17">Negócios de Vila Real</span><span class="s15 sub">Diretório com morada, telefone e mapa</span></span>${icone("chevron-right", 20, "chev")}</a>
<a class="link-card" href="/negocios/adicionar"><span class="ibox v lg">${icone("plus")}</span><span class="grow"><span class="b17">Tem um negócio?</span><span class="s15 sub">Adicione-o gratuitamente ao diretório</span></span>${icone("chevron-right", 20, "chev")}</a>
</section></div>
</div>`;
  return pagina({
    path: "/",
    tab: "inicio",
    body: c,
  });
}

export { paginaInicio };
