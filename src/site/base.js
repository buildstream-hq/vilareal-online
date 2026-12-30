// Utilitários partilhados: constantes do site, escape de HTML, datas no fuso de Lisboa,
// horários de abertura, consultas à base de dados e métricas.

var SITE = "https://vilareal.online";

var EMAIL_CONTACTO = "contacto@vilareal.online";

var safeUrl = (e) => {
  try {
    let o = new URL(String(e ?? ""));
    return o.protocol === "https:" || o.protocol === "http:" ? o.href : "";
  } catch {
    return "";
  }
};

var hostOf = (e) => {
  try {
    return new URL(String(e)).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

var rndTok = () =>
  [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");

var TEXTO_CONSENTIMENTO =
  "Ao carregar em «Quero receber», aceita receber os nossos emails. O primeiro é para confirmar. Sai com um clique.";

var escHtml = (e) =>
  String(e ?? "").replace(
    /[&<>"']/g,
    (o) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[o],
  );

var DIAS_SEMANA = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

var DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

var MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

var MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

var maiuscula = (e) => ((e = String(e ?? "")), e.charAt(0).toUpperCase() + e.slice(1));

var fmtHora = (e) => (e ? String(e).replace(/^(\d{1,2}):(\d{2}).*$/, (o, a, t) => `${+a}h${t}`) : "");

var dataLonga = function (e) {
  var o = new Date(e + "T12:00:00Z");
  return (
    maiuscula(DIAS_SEMANA[o.getUTCDay()]) +
    ", " +
    o.getUTCDate() +
    " de " +
    MESES[o.getUTCMonth()] +
    (anoDif(e) ? " de " + o.getUTCFullYear() : "")
  );
};

var dataComAno = (e) => {
  if (!e) return "";
  let o = new Date(String(e).slice(0, 10) + "T12:00:00Z");
  return `${o.getUTCDate()} de ${MESES[o.getUTCMonth()]} de ${o.getUTCFullYear()}`;
};

var diaDaSemana = (e) => DIAS_SEMANA[new Date(e + "T12:00:00Z").getUTCDay()] || "";

function lerDataVerificacao(s) {
  s = String(s || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  let d = s.slice(0, 10),
    t,
    dia,
    mi = null;
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(s)) {
    t = Date.parse(s.slice(0, 10) + "T" + s.slice(11, 19).padEnd(8, ":00").slice(0, 8) + "Z");
    if (isNaN(t)) return null;
    let p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Lisbon",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
        .formatToParts(new Date(t))
        .map((z) => [z.type, z.value]),
    );
    dia = `${p.year}-${p.month}-${p.day}`;
    mi = (+p.hour % 24) * 60 + +p.minute;
  } else {
    let m = Date.parse(d + "T12:00:00Z");
    if (isNaN(m)) return null;
    let q = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Lisbon",
        hour: "2-digit",
        hour12: false,
      })
        .formatToParts(new Date(m))
        .map((z) => [z.type, z.value]),
    );
    t = Date.parse(d + "T00:00:00Z") - ((+q.hour % 24) - 12) * 36e5;
    dia = d;
  }
  let hj = dia === dataLisboa(),
    on = dia === dataLisboa(-1),
    tx = hj ? "hoje" : on ? "ontem" : dataComAno(dia);
  if (mi != null && (hj || on)) tx += " às " + fmtMinutos(mi);
  return {
    t,
    txt: tx,
  };
}

function dataLisboa(e = 0) {
  let o = new Date(Date.now() + e * 864e5);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(o);
}

function agoraLisboa() {
  let e = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .formatToParts(new Date())
      .map((a) => [a.type, a.value]),
  );
  return {
    dow: {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    }[e.weekday],
    min: (+e.hour % 24) * 60 + +e.minute,
  };
}

var somarDias = (e, o) => new Date(Date.parse(e + "T12:00:00Z") + o * 864e5).toISOString().slice(0, 10);

var numDiaSemana = (e) => new Date(e + "T12:00:00Z").getUTCDay();

function fimDeSemana(e) {
  let o = numDiaSemana(e);
  if (o === 6) return [e, somarDias(e, 1)];
  if (o === 0) return [e, e];
  let a = somarDias(e, 5 - o);
  return [a, somarDias(a, 2)];
}

var slugify = (e) =>
  String(e || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

var CATEGORIAS_EVENTOS = [
  "Música",
  "Teatro e cinema",
  "Feiras e mercados",
  "Desporto e ar livre",
  "Famílias",
  "Festas e tradições",
  "Exposições",
  "Dança",
  "Conferências e formação",
  "Outros",
];

var CATEGORIAS_NEGOCIOS = [
  "Restaurantes e cafés",
  "Lojas e comércio",
  "Saúde e bem-estar",
  "Beleza",
  "Casa e obras",
  "Automóvel",
  "Serviços",
  "Alojamento",
  "Cultura e lazer",
  "Outra",
];

var FREGUESIAS = [
  "Vila Real",
  "Abaças",
  "Adoufe e Vilarinho de Samardã",
  "Andrães",
  "Arroios",
  "Borbela e Lamas de Olo",
  "Campeã",
  "Constantim e Vale de Nogueiras",
  "Folhadela",
  "Guiães",
  "Lordelo",
  "Mateus",
  "Mondrões",
  "Mouçós e Lamares",
  "Nogueira e Ermida",
  "Parada de Cunhos",
  "Pena, Quintã e Vila Cova",
  "São Tomé do Castelo e Justes",
  "Torgueda",
  "Vila Marim",
];

var slugifyAntigo = (e) =>
  String(e || "")
    .normalize("NFD")
    .replace(/[\u032c-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

var porSlug = (e, o) => e.find((a) => slugify(a) === o);

var porSlugAntigo = (e, o) => e.find((a) => slugifyAntigo(a) === o && slugify(a) !== o);

var filtroPublicado = (e) =>
  `publicado=1 AND (exemplo=0 OR NOT EXISTS (SELECT 1 FROM ${e} x WHERE x.publicado=1 AND x.exemplo=0))`;

async function dbTodas(env, o, ...a) {
  return (
    (
      await env.DB.prepare(o)
        .bind(...a)
        .all()
    ).results || []
  );
}

async function dbPrimeira(env, o, ...a) {
  return await env.DB.prepare(o)
    .bind(...a)
    .first();
}

function lerHorario(e) {
  try {
    let o = JSON.parse(e);
    if (Array.isArray(o) && o.length === 7) return o.map((a) => String(a || ""));
  } catch {}
  return null;
}

var paraMinutos = (e) => {
  let [o, a] = e.split(":").map(Number);
  return o * 60 + (a || 0);
};

function estadoAberto(e) {
  let o = lerHorario(e);
  if (!o) return null;
  let { dow: a, min: t } = agoraLisboa(),
    s = (a + 6) % 7,
    r = o[s]
      .split(",")
      .filter(Boolean)
      .map((i) => i.split("-").map(paraMinutos));
  for (let [i, c] of r)
    if (t >= i && t < c)
      return {
        aberto: true,
        txt: i === 0 && c >= 1439 ? "24 horas" : `fecha às ${fmtMinutos(c)}`,
      };
  let n = r.find(([i]) => i > t);
  if (n)
    return {
      aberto: false,
      txt: `abre às ${fmtMinutos(n[0])}`,
    };
  for (let i = 1; i <= 7; i++) {
    let c = o[(s + i) % 7].split(",").filter(Boolean)[0];
    if (c)
      return {
        aberto: false,
        txt: `abre ${i === 1 ? "amanhã" : ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"][(s + i) % 7]} às ${fmtMinutos(paraMinutos(c.split("-")[0]))}`,
      };
  }
  return {
    aberto: false,
    txt: "",
  };
}

var fmtMinutos = (e) => `${Math.floor(e / 60) % 24}h${String(e % 60).padStart(2, "0")}`;

var horarioTexto = (e) =>
  e
    .split(",")
    .filter(Boolean)
    .map((o) =>
      /^00:00-(23:59|24:00)$/.test(o)
        ? "24 horas"
        : o
            .split("-")
            .map((a) => fmtMinutos(paraMinutos(a)))
            .join(" às "),
    )
    .join(" e ") || "Fechado";

function escalaData() {
  let t = agoraLisboa(),
    o = dataLisboa();
  return t.min < 540 ? somarDias(o, -1) : o;
}

var norm = (e) =>
  String(e || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

var METRICAS = {
  m: new Map(),
  t: 0,
};

async function metrica(env, tipo, alvo, cx) {
  let k = dataLisboa() + "|" + tipo + "|" + String(alvo).replace(/\|/g, " ").slice(0, 80);
  (METRICAS.m.size < 300 || METRICAS.m.has(k)) && METRICAS.m.set(k, (METRICAS.m.get(k) || 0) + 1);
  if (Date.now() - METRICAS.t < 1e4) return;
  let b = [...METRICAS.m];
  METRICAS = {
    m: new Map(),
    t: Date.now(),
  };
  if (!b.length) return;
  let f = env.DB.batch(
    b.map(([k2, n2]) => {
      let [d, t2, a2] = k2.split("|");
      return env.DB.prepare(
        "INSERT INTO metricas (dia, tipo, alvo, n) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(dia, tipo, alvo) DO UPDATE SET n = n + excluded.n",
      ).bind(d, t2, a2, n2);
    }),
  ).catch((x) => console.error("metricas", x));
  cx && cx.waitUntil ? cx.waitUntil(f) : await f;
}

var DSEM = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

function anoDif(d) {
  return String(d || "").slice(0, 4) !== dataLisboa().slice(0, 4);
}

function evLongo(x) {
  return !!(
    x &&
    x.fim &&
    x.fim !== x.inicio &&
    Date.parse(x.fim + "T12:00:00Z") - Date.parse(x.inicio + "T12:00:00Z") > 2 * 864e5
  );
}

function dataCurta(d) {
  var o = new Date(String(d).slice(0, 10) + "T12:00:00Z");
  return o.getUTCDate() + " " + MESES_CURTOS[o.getUTCMonth()] + (anoDif(d) ? " " + o.getUTCFullYear() : "");
}

function horEv(x) {
  return x && x.horario ? lerHorario(x.horario) : null;
}

function resumoHor(a) {
  if (!a) return "";
  var g = [],
    i = 0;
  while (i < 7) {
    if (!a[i]) {
      i++;
      continue;
    }
    var j = i;
    while (j + 1 < 7 && a[j + 1] === a[i]) j++;
    g.push(
      (j > i ? DSEM[i] + (j === i + 1 ? " e " : " a ") + DSEM[j] : DSEM[i]) +
        ", " +
        horarioTexto(a[i]).replace(/h00/g, "h"),
    );
    i = j + 1;
  }
  return g.join("; ");
}

function diasAbertos(x, s, r) {
  var a = horEv(x);
  if (!a) return true;
  var i = x.inicio > s ? x.inicio : s,
    f = x.fim && x.fim < r ? x.fim : r,
    n = 0;
  while (i <= f && n < 8) {
    if (a[(numDiaSemana(i) + 6) % 7]) return true;
    i = somarDias(i, 1);
    n++;
  }
  return n >= 8;
}

function horaDia(x, d) {
  var a = horEv(x);
  if (!a) return "";
  var s = a[(numDiaSemana(d) + 6) % 7];
  return s ? fmtMinutos(paraMinutos(s.split(",")[0].split("-")[0])) : "Fechado";
}

function fmtTel(t) {
  t = String(t || "");
  return /^\d{9}$/.test(t) ? t.replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3") : t;
}

// As páginas do Vila Real Online nas redes (30 dez 2026).
var INSTAGRAM = "https://www.instagram.com/vilareal.online/",
  FACEBOOK = "https://www.facebook.com/vilarealonline.newsletter";

// Tamanhos de letra em rem (30 dez 2026): assim crescem com o tamanho de letra que cada pessoa escolheu no navegador.
var emRem = (css) => css.replace(/font-size:(\d+(?:\.\d+)?)px/g, (m, n) => `font-size:${+(n / 16).toFixed(4)}rem`);

export {
  emRem,
  FACEBOOK,
  INSTAGRAM,
  CATEGORIAS_EVENTOS,
  CATEGORIAS_NEGOCIOS,
  DIAS_CURTOS,
  DIAS_SEMANA,
  EMAIL_CONTACTO,
  FREGUESIAS,
  MESES,
  MESES_CURTOS,
  SITE,
  TEXTO_CONSENTIMENTO,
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
  escalaData,
  estadoAberto,
  evLongo,
  filtroPublicado,
  fimDeSemana,
  fmtHora,
  fmtTel,
  horEv,
  horaDia,
  horarioTexto,
  hostOf,
  lerDataVerificacao,
  lerHorario,
  maiuscula,
  metrica,
  norm,
  numDiaSemana,
  paraMinutos,
  porSlug,
  porSlugAntigo,
  resumoHor,
  rndTok,
  safeUrl,
  slugify,
  somarDias,
};
