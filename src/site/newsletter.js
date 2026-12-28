// Newsletter: arquivo das edições, formulários, confirmação, boas-vindas e lembretes.
import {
  SITE,
  dataComAno,
  dataLisboa,
  dataLonga,
  dbPrimeira,
  dbTodas,
  escHtml,
  evLongo,
  filtroPublicado,
  fimDeSemana,
  fmtHora,
  somarDias,
} from "./base.js";
import { EDICAO_EXEMPLO } from "./edicao-exemplo.js";
import { sendConfirm } from "./formularios.js";
import { icone } from "./icones.js";
import { caixaNewsletter, pagina } from "./layout.js";

async function paginaNewsletter(env, o = "") {
  if (o) {
    let s = await dbPrimeira(env, "SELECT * FROM edicoes WHERE data=?1 AND publicado=1", o);
    if (!s) return null;
    let r = `<div class="back"><a href="/newsletter">${icone("chevron-left", 20)}<span>Newsletter</span></a></div><section class="sec" style="padding-top:12px"><h1 class="h1" style="font-size:28px">${escHtml(s.titulo)}</h1><p class="sub mt6">${escHtml(dataComAno(s.data))}</p></section>
<section class="sec"><iframe title="${escHtml(s.titulo)}" sandbox="allow-popups allow-popups-to-escape-sandbox" srcdoc="${escHtml(String(s.html || "").replace(/\{\{\{RESEND_UNSUBSCRIBE_URL\}\}\}/g, "https://vilareal.online/newsletter"))}" style="width:100%;min-height:1400px;border:1px solid var(--linha);border-radius:var(--r-md);background:#fff"></iframe></section>${caixaNewsletter(void 0, "edicao")}`;
    return pagina({
      title: s.titulo,
      path: `/newsletter/${s.data}`,
      body: r,
    });
  }
  // Página para onde apontam os anúncios (28 dez 2026): uma promessa, um campo e uma edição de exemplo, sem menus.
  // A caixa de consentimento passou a frase junto ao botão, com o mesmo texto que fica guardado em consent_text.
  let a = await dbTodas(env, "SELECT data, titulo FROM edicoes WHERE publicado=1 ORDER BY data DESC LIMIT 30"),
    ex = EDICAO_EXEMPLO,
    t = `<div class="nx"><section class="nx-a"><h1 class="h1">Todas as quintas, o que vale a pena fazer em Vila Real</h1><p class="nx-l">Um email por semana com as nossas escolhas: o que é, a que horas, quanto custa e se dá para levar os miúdos. Lê-se em três minutos e é grátis.</p>${formNewsletter("nl", "topo")}<p class="nx-s">A próxima edição sai na ${escHtml(proximaQuinta())}.</p></section>
<section class="nx-b"><h2 class="h2">Leia uma antes de se inscrever</h2><p class="nx-s">Edição de exemplo, escrita para ${escHtml(dataComAno(ex.data))}.</p><article class="nx-m"><header><p class="nx-h"><span>De</span><b>Vila Real Online</b></p><p class="nx-h"><span>Assunto</span><strong>${escHtml(ex.assunto)}</strong></p><p class="nx-v">${escHtml(ex.previa)}</p></header><div class="nx-t"><div class="nx-w" aria-hidden="true"><span>V<i>.</i></span><div><b>Vila Real Online</b><small>${escHtml(dataLonga(ex.data))}</small></div></div><hr>${ex.html}</div></article></section>
<section class="nx-c"><h2 class="h2">Quer a próxima?</h2>${formNewsletter("nl-fim", "fim")}</section></div>
<footer class="nx-f">${a.length ? `<details><summary>Edições anteriores</summary><ul>${a.map((s) => `<li><a href="/newsletter/${escHtml(s.data)}">${escHtml(s.titulo)}</a> <span>${escHtml(dataComAno(s.data))}</span></li>`).join("")}</ul></details>` : ""}<p><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a><a href="/sobre">Sobre e contacto</a></p></footer>`;
  return pagina({
    title: "Newsletter",
    desc: "Todas as quintas, o que vale a pena fazer em Vila Real, com hora, sítio e preço. Grátis, no seu email.",
    path: "/newsletter",
    body: t,
    bare: true,
    head: `<style>${CSS_NEWSLETTER}</style>`,
  });
}

function formNewsletter(id, f) {
  return `<form class="nx-form" method="post" action="/subscrever?f=newsletter-${f}" data-sub><label for="${id}-email">O seu email</label><input class="inp" id="${id}-email" type="email" name="email" required autocomplete="email" placeholder="nome@exemplo.pt"><input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="hidden" name="consent" value="1"><button class="btn" type="submit">Quero receber</button><p class="msg" role="status"></p><p class="nx-s">Ao carregar em «Quero receber», aceita receber emails do Vila Real Online (agenda, avisos e novidades). Pode sair quando quiser, com um clique. <a href="/privacidade">Política de privacidade</a></p></form>`;
}

// A edição sai à quinta de manhã; à própria quinta já se anuncia a seguinte.
function proximaQuinta() {
  let hj = dataLisboa(),
    d = new Date(hj + "T12:00:00Z").getUTCDay();
  return dataLonga(somarDias(hj, (4 - d + 7) % 7 || 7)).toLowerCase();
}

var CSS_NEWSLETTER = `body{padding-bottom:0}html{scroll-padding-bottom:0}
.nx{padding:24px 20px 0;display:grid;gap:36px}
.nx-l{margin-top:12px;font-size:18px;line-height:1.5}
.nx-s{font-size:14px;line-height:1.5;color:var(--sub)}
.nx-form{display:flex;flex-direction:column;gap:10px;margin:20px 0 12px}
.nx-form label{font-size:15px;font-weight:600}
.nx-form .inp,.nx-form .btn{height:52px}
.nx-form .msg:empty{display:none}
.nx-b .h2+.nx-s{margin:6px 0 14px}
.nx-m{background:#fff;border:1px solid var(--linha);border-radius:var(--r-md);box-shadow:var(--sh-md)}
.nx-m header{padding:14px 20px;border-bottom:1px solid var(--linha);font-size:15px;line-height:1.5}
.nx-h{display:flex}.nx-h span{flex:none;width:72px;color:var(--sub)}.nx-h b{font-weight:400}
.nx-v{margin-top:6px;color:var(--sub)}
.nx h1,.nx h2,.nx h3{text-wrap:balance}
.nx-t{padding:24px 20px;font-size:17px;line-height:1.6}
.nx-t p,.nx-t ul{margin:0 0 12px}.nx-t>:last-child{margin-bottom:0}
.nx-w{display:flex;align-items:center;gap:16px;font-family:var(--serif);font-weight:700;line-height:1.15}.nx-w>span{padding-right:16px;border-right:1px solid var(--linha);font-size:50px;line-height:1;color:var(--vinho)}.nx-w i{font-style:normal;color:#b24a2d}.nx-w b{display:block;font-size:23px}.nx-w small{display:block;margin-top:5px;font:500 12px/1.4 var(--mono);text-transform:uppercase;letter-spacing:.04em}
.nx-t hr{height:7px;margin:26px 0;border:0;background:radial-gradient(circle at 3.5px 50%,#b24a2d 3px,transparent 3.5px),radial-gradient(circle at calc(100% - 3.5px) 50%,#b24a2d 3px,transparent 3.5px),linear-gradient(var(--linha),var(--linha)) center/calc(100% - 14px) 1px no-repeat}
.nx-e{display:grid;grid-template-columns:44px minmax(0,1fr);margin-top:30px}.nx-n{font:700 30px/1 var(--serif);font-variant-numeric:lining-nums;color:#b24a2d}
.nx-t .nx-k{margin:0 0 6px;font:500 13px/1.4 var(--mono);text-transform:uppercase;letter-spacing:.06em;color:#b24a2d}
.nx-t h3{margin:0 0 10px;font-size:23px;line-height:1.22}
.nx-t ul{padding:0;list-style:none}.nx-t li{margin:0 0 12px}
.nx-t .nx-pr{margin:0;font-size:15px;line-height:1.55;color:var(--sub)}
.nx-f{margin:40px 20px 0;padding:16px 0 32px;border-top:1px solid var(--linha);font-size:15px}
.nx-f summary{padding:10px 0;cursor:pointer}
.nx-f ul{margin:0 0 8px;padding:0;list-style:none}.nx-f li{padding:8px 0}.nx-f li span{display:block;font-size:14px;color:var(--sub)}
.nx-f p{display:flex;flex-wrap:wrap;gap:0 20px}.nx-f p a{display:flex;align-items:center;min-height:44px}
@media(min-width:1024px){main#conteudo>.wrap:not(.wide)>*{max-width:none}
.nx{grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:0 64px;padding:48px 24px 0}
.nx-a{position:sticky;top:112px;align-self:start}.nx-c{display:none}
.nx-m header{padding:18px 32px}.nx-t{padding:32px}.nx-e{grid-template-columns:62px minmax(0,1fr)}.nx-n{font-size:40px}.nx-t h3{font-size:25px}.nx-f{margin:56px 24px 0}}`;

function paginaObrigado(k2) {
  let e = encodeURIComponent(
    "Vila Real num só sítio: agenda, guia útil e negócios locais, grátis no email. https://vilareal.online/?utm_source=whatsapp",
  );
  return pagina({
    title: "Obrigado",
    path: "/obrigado",
    noindex: true,
    body: `<section class="sec t stack" style="gap:14px"><div class="folha" aria-hidden="true" style="border:1px solid var(--linha)"><div class="d">quinta-feira</div><div class="n">✓</div><div class="m">no seu email</div></div>\n<h1 class="h1">Falta só um passo</h1><p>Enviámos-lhe um email${k2 ? "" : " (pode demorar algumas horas a chegar)"}. Abra-o e carregue em «Confirmar subscrição»: só depois disso começa a receber o Vila Real Online às quintas-feiras.</p><p class="s15 sub">Se não o encontrar, veja a pasta de promoções ou de spam. Se já tinha confirmado antes, não precisa de fazer nada.</p>\n<p>Conhece alguém em Vila Real que ia gostar?</p><a class="btn" href="https://wa.me/?text=${e}" rel="noopener" target="_blank">${icone("message-circle", 20)}Partilhar no WhatsApp</a><a class="btn o" href="/">Voltar ao início</a></section>`,
  });
}

function nlForm(t, id, src, top) {
  return (
    '<form class="form-card stack" style="gap:12px;margin:' +
    (top ? "0" : "16px 0") +
    '" method="post" action="/subscrever' +
    (src ? "?f=" + encodeURIComponent(src) : "") +
    '" data-sub><p style="font-weight:700;font-size:18px;line-height:1.35;margin:0">' +
    escHtml(t) +
    '</p><div class="f"><label for="' +
    id +
    '-email">O seu email</label><input class="inp" id="' +
    id +
    '-email" type="email" name="email" required autocomplete="email" placeholder="nome@exemplo.pt"></div><input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="check" for="' +
    id +
    '-ok"><input id="' +
    id +
    '-ok" type="checkbox" name="consent" value="1" required><span>Aceito receber emails do Vila Real Online (agenda, avisos e novidades). <a href="/privacidade">Política de privacidade</a></span></label><button class="btn" type="submit">Quero receber</button><p class="msg" role="status"></p><p class="s15" style="margin:0"><a href="/newsletter/ultima">Veja a última edição</a></p></form>'
  );
}

// UTM da visita: vem dos campos que o app.js acrescenta ao formulário. Se o navegador bloquear o sessionStorage
// ou o JavaScript, lê-se do endereço da página que enviou o formulário (cabeçalho Referer).
// Fica guardado «origem/campanha/anúncio»; o anúncio é o utm_content.
function utmDe(a, e, cl) {
  var s = cl(a.get("orig_s")),
    c = cl(a.get("orig_c")),
    n = cl(a.get("orig_n"));
  if (!s) {
    try {
      var r = new URL(e.headers.get("referer") || "");
      if (r.host === new URL(e.url).host) {
        s = cl(r.searchParams.get("utm_source"));
        c = cl(r.searchParams.get("utm_campaign"));
        n = cl(r.searchParams.get("utm_content"));
      }
    } catch (x) {}
  }
  return { s: s, junto: s ? s + (c || n ? "/" + (c || "-") : "") + (n ? "/" + n : "") : "" };
}

function origem(a, e) {
  var cl = function (x) {
    return String(x || "")
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, "")
      .slice(0, 60);
  };
  var u = utmDe(a, e, cl);
  if (u.s) return u.junto.slice(0, 200);
  var sp = new URL(e.url).searchParams;
  return (sp.get("f") || sp.get("utm_source") || e.headers.get("referer") || "").slice(0, 200) || null;
}

function canalDe(u, r) {
  u = String(u || "").toLowerCase();
  r = String(r || "").toLowerCase();
  var U = {
    whatsapp: "whatsapp",
    wa: "whatsapp",
    reenvio: "reenvio",
    newsletter: "newsletter",
    boasvindas: "newsletter",
    email: "newsletter",
    fb_grupo: "fb_grupo",
    fbgrupo: "fb_grupo",
    facebook: "facebook",
    fb: "facebook",
    instagram: "instagram",
    ig: "instagram",
    googleads: "googleads",
    gads: "googleads",
    google: "google",
    x: "x",
    twitter: "x",
    natal: "natal",
  };
  if (u) {
    var b = u.split(/[\/_-]/)[0];
    return U[u] || U[b] || u.slice(0, 30);
  }
  if (r) {
    if (/(^|\.)google\./.test(r)) return "google";
    if (/(^|\.)bing\.com$/.test(r)) return "bing";
    if (/duckduckgo|ecosia|yahoo|brave|qwant/.test(r)) return "outra_pesquisa";
    if (/(^|\.)facebook\.com$|^fb\.me$/.test(r)) return "facebook";
    if (/(^|\.)instagram\.com$/.test(r)) return "instagram";
    if (r === "t.co" || /(^|\.)(x|twitter)\.com$/.test(r)) return "x";
    if (/whatsapp/.test(r)) return "whatsapp";
    if (/chatgpt|openai|perplexity|claude\.ai|gemini|copilot/.test(r)) return "ia";
    if (/mail|outlook|proton/.test(r)) return "email";
    return "site:" + r.slice(0, 60);
  }
  return "direto";
}

function origem2(a, e) {
  var cl = function (x, n) {
    return String(x || "")
      .toLowerCase()
      .replace(/[^a-z0-9_.\/:-]/g, "")
      .slice(0, n || 60);
  };
  var sp = new URL(e.url).searchParams,
    u = utmDe(a, e, cl),
    rf = cl(a.get("orig_r"), 80),
    en = cl(a.get("orig_l"), 120),
    pg = cl(a.get("orig_p"), 120),
    fm = cl(sp.get("f"));
  if (!pg) {
    try {
      pg = cl(new URL(e.headers.get("referer") || "").pathname, 120);
    } catch (x) {}
  }
  return {
    canal: canalDe(u.s, rf),
    ref: rf || null,
    utm: u.junto || null,
    entrada: en || null,
    pagina: pg || null,
    formulario: fm || null,
  };
}

function ctaTipo(a) {
  var t = (a.titulo || "") + " " + (a.descricao || "");
  if (a.programa === "bila-natal-2026" || /bila natal|natal|pres[eé]pio|passagem de ano/i.test(t))
    return ["natal", "Receba o programa do Bila Natal e as mudanças, no seu email"];
  if (
    a.bilhetes ||
    /^(m[uú]sica|teatro e cinema)$/i.test(a.categoria || "") ||
    /concerto|espet[aá]culo/i.test(t)
  )
    if (!/gr[aá]t|livre/i.test(a.preco || ""))
      return ["concertos", "Receba os grandes concertos e quando abrem os bilhetes"];
  return ["agenda", "A agenda do fim de semana, todas as quintas no seu email"];
}

function mailHtml(titulo, corpo) {
  return (
    '<div style="background:#faf6f0;padding:24px;font-family:Lora,Georgia,Times New Roman,serif;color:#1c232b"><div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e6ddd0;border-radius:6px;overflow:hidden"><div style="padding:16px 20px;border-bottom:1px solid #e6ddd0"><img src="https://vilareal.online/assets/icon-180.png" width="36" height="36" alt="" style="vertical-align:middle;border-radius:8px;margin-right:10px;border:0"><span style="vertical-align:middle;font-family:Playfair Display,Georgia,Times New Roman,serif;font-size:20px;font-weight:bold;color:#1f2d3d">Vila Real Online</span></div><div style="padding:24px 20px;font-size:16px;line-height:1.55;color:#1c232b"><h1 style="font-family:Playfair Display,Georgia,Times New Roman,serif;font-size:26px;line-height:1.2;margin:0 0 14px;color:#1c232b">' +
    titulo +
    "</h1>" +
    corpo +
    '</div></div><p style="max-width:520px;margin:12px auto 0;font-size:13px;color:#5a626a;text-align:center">Vila Real Online · <a href="https://vilareal.online" style="color:#5a626a">vilareal.online</a></p></div>'
  );
}

var BV_URL = "https://vilareal.online/newsletter?utm_source=boasvindas";

var RV_URL = "https://vilareal.online/newsletter?utm_source=reenvio";

var BV_SUBJ = "Boas-vindas ao Vila Real Online";

// Boas-vindas (10 dez 2026): leva as escolhas deste fim de semana e uma pergunta de um clique sobre quem é o leitor.
var PERFIS = [
  ["residente", "Vive em Vila Real"],
  ["estudante", "Estuda cá"],
  ["negocio", "Tem um negócio"],
  ["visitante", "Está de visita"],
];

async function assinaPerfil(env, id) {
  var k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.SESSION_KEY || env.ADMIN_PASSWORD || ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("perfil:" + id)))]
    .map((t) => t.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

async function escolhasFds(env) {
  var [ini, fim] = fimDeSemana(dataLisboa()),
    l = (
      await dbTodas(
        env,
        `SELECT titulo, slug, inicio, fim, hora, local, destaque FROM eventos WHERE ${filtroPublicado("eventos")} AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY destaque DESC, inicio, hora LIMIT 30`,
        ini,
        fim,
      )
    ).filter((x) => !evLongo(x) && x.slug),
    ref = (x) => (x.inicio < ini ? ini : x.inicio);
  return l
    .slice(0, 3)
    .sort((a, b) => (ref(a) + (a.hora || "99") < ref(b) + (b.hora || "99") ? -1 : 1))
    .map((x) => ({
      titulo: x.titulo,
      url: SITE + "/agenda/" + x.slug + "?utm_source=boasvindas",
      quando: dataLonga(ref(x)) + (x.hora ? ", " + fmtHora(x.hora) : "") + (x.local ? " · " + x.local : ""),
    }));
}

function boasVindas(ev, perfis) {
  var p = '<p style="margin:0 0 14px;font-size:17px">';
  var evHtml = ev.length
    ? p +
      "<strong>Para não esperar até quinta, as escolhas deste fim de semana:</strong></p>" +
      ev
        .map(
          (x) =>
            '<p style="margin:0 0 12px;font-size:16px"><a href="' +
            escHtml(x.url) +
            '" style="color:#1f2d3d;font-weight:bold">' +
            escHtml(x.titulo) +
            '</a><br><span style="color:#5a626a;font-size:15px">' +
            escHtml(x.quando) +
            "</span></p>",
        )
        .join("") +
      '<p style="margin:0 0 22px;font-size:15px"><a href="' +
      SITE +
      '/agenda/fim-de-semana?utm_source=boasvindas" style="color:#1f2d3d">Ver a agenda completa do fim de semana</a></p>'
    : '<p style="margin:22px 0"><a href="' +
      BV_URL +
      '" style="background:#1f2d3d;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block">Ler a última edição</a></p>';
  var pfHtml = perfis
    ? '<div style="margin:0 0 22px;padding:16px;border-radius:6px;background:#f4ece1">' +
      '<p style="margin:0 0 12px;font-size:17px"><strong>Uma pergunta, um clique:</strong> qual destas o descreve melhor?</p>' +
      perfis
        .map(
          (x) =>
            '<a href="' +
            escHtml(x[2]) +
            '" style="display:block;margin:0 0 8px;padding:12px 16px;border-radius:6px;background:#ffffff;border:1.5px solid #1f2d3d;color:#1f2d3d;text-decoration:none;font-weight:bold">' +
            x[1] +
            "</a>",
        )
        .join("") +
      '<p style="margin:4px 0 0;font-size:14px;color:#5a626a">Ajuda-nos a escolher o que pôr na newsletter. Não é obrigatório.</p></div>'
    : "";
  var html = mailHtml(
    "Obrigado por confirmar!",
    p +
      "A sua subscrição está ativa. Todas as quintas-feiras de manhã recebe a agenda do fim de semana em Vila Real, avisos úteis e novidades do concelho. Só publicamos o que confirmamos na fonte.</p>" +
      evHtml +
      pfHtml +
      p +
      '<strong>Conhece alguém que vai gostar?</strong> Reencaminhe-lhe este email ou envie-lhe esta ligação: <a href="' +
      RV_URL +
      '" style="color:#1f2d3d">vilareal.online/newsletter</a></p><p style="margin:0;font-size:14px;color:#5a626a">Para sair, use a ligação de cancelamento que vem em cada edição. Também pode responder a este email a pedir para sair.</p>',
  );
  var text =
    "Obrigado por confirmar!\n\nA sua subscrição está ativa. Todas as quintas-feiras de manhã recebe a agenda do fim de semana em Vila Real, avisos úteis e novidades do concelho. Só publicamos o que confirmamos na fonte.\n\n" +
    (ev.length
      ? "Para não esperar até quinta, as escolhas deste fim de semana:\n\n" +
        ev.map((x) => "- " + x.titulo + "\n  " + x.quando + "\n  " + x.url).join("\n\n") +
        "\n\n"
      : "Ler a última edição: " + BV_URL + "\n\n") +
    (perfis
      ? "Uma pergunta, um clique: qual destas o descreve melhor?\n" +
        perfis.map((x) => "- " + x[1] + ": " + x[2]).join("\n") +
        "\n\n"
      : "") +
    "Conhece alguém que vai gostar? Reencaminhe-lhe este email ou envie-lhe esta ligação: " +
    RV_URL +
    "\n\nPara sair, use a ligação de cancelamento que vem em cada edição. Também pode responder a este email a pedir para sair.\n\nVila Real Online · vilareal.online";
  return [html, text];
}

async function mailBoasVindas(env, row) {
  var ev = [];
  try {
    ev = await escolhasFds(env);
  } catch (x) {
    console.error("boasvindas escolhas", x && x.message);
  }
  var perfis = null;
  if (!row.perfil) {
    var sg = await assinaPerfil(env, row.id);
    perfis = PERFIS.map((x) => [x[0], x[1], SITE + "/perfil?i=" + row.id + "&p=" + x[0] + "&s=" + sg]);
  }
  return boasVindas(ev, perfis);
}

function perfilGet(url) {
  var i = (url.searchParams.get("i") || "").replace(/\D/g, "").slice(0, 12),
    pf = url.searchParams.get("p") || "",
    sg = (url.searchParams.get("s") || "").replace(/[^a-f0-9]/g, "").slice(0, 32),
    nome = (PERFIS.find((x) => x[0] === pf) || [])[1];
  return pagina({
    title: "Obrigado",
    path: "/perfil",
    noindex: true,
    body:
      i && sg && nome
        ? `<section class="sec t stack"><h1 class="h1">A registar a sua resposta…</h1><form method="post" action="/perfil" data-autoconfirm><input type="hidden" name="i" value="${i}"><input type="hidden" name="p" value="${pf}"><input type="hidden" name="s" value="${sg}"><p>Se esta página não mudar dentro de alguns segundos, carregue no botão:</p><button class="btn" type="submit">${escHtml(nome)}</button></form></section>`
        : '<section class="sec t stack"><h1 class="h1">Ligação incompleta</h1><p>Abra a ligação completa que recebeu por email.</p><a class="btn o" href="/">Ir para o início</a></section>',
  });
}

async function perfilPost(req, env) {
  var f = null;
  try {
    f = await req.formData();
  } catch {}
  var i = String((f && f.get("i")) || "").replace(/\D/g, "").slice(0, 12),
    pf = String((f && f.get("p")) || ""),
    sg = String((f && f.get("s")) || ""),
    nome = (PERFIS.find((x) => x[0] === pf) || [])[1],
    ok = false;
  if (i && nome && sg.length === 32 && sg === (await assinaPerfil(env, i))) {
    var r = await env.DB.prepare(
      "UPDATE subscribers SET perfil=?2 WHERE id=?1 AND confirmado_em IS NOT NULL AND unsubscribed_at IS NULL",
    )
      .bind(+i, pf)
      .run();
    ok = !!(r.meta && r.meta.changes > 0);
  }
  return new Response(
    pagina({
      title: ok ? "Obrigado" : "Ligação inválida",
      path: "/perfil",
      noindex: true,
      body: ok
        ? `<section class="sec t stack"><h1 class="h1">Obrigado!</h1><p>Fica registado: <strong>${escHtml(nome)}</strong>. Isto ajuda-nos a escolher o que pôr na newsletter.</p><a class="btn" href="/agenda/fim-de-semana">Ver a agenda do fim de semana</a></section>`
        : '<section class="sec t stack"><h1 class="h1">Esta ligação não é válida</h1><p>Abra a ligação completa que recebeu por email.</p><a class="btn o" href="/">Ir para o início</a></section>',
    }),
    { status: ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

async function enviaEmail(env, to, subj, html, text, tag, id) {
  if (!env.RESEND_KEY) {
    console.log("ensaio-email", tag, "id", id, subj);
    return true;
  }
  var r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: "Bearer " + env.RESEND_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: "Vila Real Online <newsletter@vilareal.online>",
      to: [to],
      reply_to: "contacto@vilareal.online",
      subject: subj,
      html: html,
      text: text,
      tags: [
        {
          name: "tipo",
          value: tag,
        },
      ],
    }),
  });
  if (!r.ok) console.error("resend", tag, r.status, (await r.text()).slice(0, 300));
  return r.ok;
}

async function posConfirm(env, row) {
  await contactoResend(env, row);
  try {
    var c = await env.DB.prepare(
      "UPDATE subscribers SET boasvindas_em=datetime('now') WHERE id=?1 AND boasvindas_em IS NULL",
    )
      .bind(row.id)
      .run();
    if (!(c.meta && c.meta.changes > 0)) return;
    var m = await mailBoasVindas(env, row),
      ok = false;
    try {
      ok = await enviaEmail(env, row.email, BV_SUBJ, m[0], m[1], "boasvindas", row.id);
    } catch (x) {
      console.error("boasvindas envio", x && x.message);
    }
    if (!ok) await env.DB.prepare("UPDATE subscribers SET boasvindas_em=NULL WHERE id=?1").bind(row.id).run();
  } catch (x) {
    console.error("boasvindas", x && x.message);
  }
}

async function lembretes(env) {
  try {
    var r = await env.DB.prepare(
        "SELECT id, email, token FROM subscribers WHERE confirmado_em IS NULL AND unsubscribed_at IS NULL AND lembrete_em IS NULL AND token IS NOT NULL AND confirm_enviado_em IS NOT NULL AND confirm_enviado_em<=datetime('now','-48 hours') AND confirm_enviado_em>datetime('now','-14 days') ORDER BY id LIMIT 20",
      ).all(),
      n = 0;
    for (var s of r.results || []) {
      var c = await env.DB.prepare(
        "UPDATE subscribers SET lembrete_em=datetime('now') WHERE id=?1 AND lembrete_em IS NULL",
      )
        .bind(s.id)
        .run();
      if (!(c.meta && c.meta.changes > 0)) continue;
      var ok = false;
      try {
        ok = env.RESEND_KEY
          ? await sendConfirm(env, s.email, s.token, "Falta um clique para receber o Vila Real Online")
          : (console.log("ensaio-lembrete id", s.id), true);
      } catch (x) {
        console.error("lembrete envio", x && x.message);
      }
      if (ok) n++;
      else await env.DB.prepare("UPDATE subscribers SET lembrete_em=NULL WHERE id=?1").bind(s.id).run();
    }
    console.log("lembretes", n);
    return n;
  } catch (x) {
    console.error("lembretes", x && x.message);
    return -1;
  }
}

// Cada inscrito confirmado entra no segmento da newsletter no Resend (14 dez 2026: a cópia diária das 7h23 foi apagada).
// O POST /contacts do Resend cria ou atualiza o contacto (também volta a pôr unsubscribed=false).
// Se falhar, tenta mais uma vez; se voltar a falhar, sai um alerta para ALERT_TO só com o n.º do inscrito, sem o email.
async function contactoResend(env, row) {
  var erro = "";
  if (!env.RESEND_CONTACTS_KEY) erro = "falta o secret RESEND_CONTACTS_KEY no Worker";
  else
    for (var tentativa = 1; tentativa <= 2; tentativa++) {
      try {
        var r = await fetch("https://api.resend.com/contacts", {
          method: "POST",
          headers: {
            authorization: "Bearer " + env.RESEND_CONTACTS_KEY,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            email: row.email,
            unsubscribed: false,
            segments: [
              {
                id: "10f09c25-695a-483e-8853-de31178fcf22",
              },
            ],
          }),
        });
        if (r.ok) return;
        erro =
          "o Resend respondeu " +
          r.status +
          ": " +
          (await r.text()).slice(0, 200).replace(/[^\s"<>@]+@[^\s"<>@]+/g, "[email]");
        if (r.status >= 400 && r.status < 500 && r.status !== 429) break;
      } catch (x) {
        erro = "o pedido ao Resend falhou: " + String((x && x.message) || x).slice(0, 200);
      }
      if (tentativa === 1) await new Promise((ok) => setTimeout(ok, 1500));
    }
  console.error("resend-contacto", row.id, erro);
  await alertaContacto(env, row, erro);
}

async function alertaContacto(env, row, erro) {
  if (!env.ALERT_TO || !env.RESEND_KEY) return;
  try {
    var hora = new Date().toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" });
    var rr = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        from: "Vila Real Online <alertas@vilareal.online>",
        to: [env.ALERT_TO],
        subject: "Vila Real Online: um inscrito não entrou no Resend",
        text:
          "O inscrito n.º " +
          row.id +
          " da tabela subscribers confirmou a subscrição (" +
          hora +
          "), mas não foi acrescentado ao segmento «Vila Real Online — Newsletter» do Resend.\n\nErro: " +
          erro +
          "\n\nEnquanto não for acrescentado, não recebe a newsletter. Abra o projeto VRO - Site no Claude e peça para acrescentar o inscrito n.º " +
          row.id +
          " ao segmento.",
      }),
    });
    if (!rr.ok) console.error("alerta contacto resend", rr.status);
  } catch (x) {
    console.error("alerta contacto", x && x.message);
  }
}

export {
  ctaTipo,
  lembretes,
  mailBoasVindas,
  nlForm,
  origem,
  origem2,
  paginaNewsletter,
  paginaObrigado,
  perfilGet,
  perfilPost,
  posConfirm,
};
