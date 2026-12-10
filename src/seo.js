// Vila Real Online — camada de SEO (24 nov 2026). Auditoria de 30 nov 2026: Content Signals, Markdown para agentes, cabeçalho Link, calendário, manifesto e /en. Alerta de erros, «Viu algo errado?» e negócios «Por confirmar» desde 28 nov 2026.
// Envolve o Worker original (./worker.js) sem o alterar: títulos e descrições orientados a pesquisas,
// dados estruturados (JSON-LD), sitemap com lastmod, /llms.txt, chave IndexNow e ping diário ao IndexNow.
import inner, { lembretes, negSnap } from "./worker.js";
import { agentes } from "./agentes.js";

const SITE = "https://vilareal.online";
const BRAND = "Vila Real Online";
const INDEXNOW_KEY = "7c1e4b9a2f6d48e3a05b9c8d1e2f3a4b";
const FB = "https://www.facebook.com/profile.php?id=61596562753805";

// Títulos e descrições por página (só afirmações que o conteúdo da página cumpre)
const META = {
  "/": [
    "Vila Real hoje: agenda, farmácia de serviço e guia útil",
    "O que se passa em Vila Real hoje: agenda de eventos, farmácia de serviço, avisos, negócios locais e guia para estudantes da UTAD. Grátis e atualizado todos os dias.",
  ],
  "/agenda": [
    "Agenda de Vila Real: concertos, teatro e eventos",
    "Concertos, teatro, cinema, feiras, desporto e festas em Vila Real, com data, hora, local e preço. Cada evento tem ligação para a fonte oficial.",
  ],
  "/agenda/hoje": [
    "O que fazer hoje em Vila Real",
    "Eventos de hoje em Vila Real: concertos, teatro, cinema e mais, com hora, local e preço.",
  ],
  "/agenda/amanha": [
    "O que fazer amanhã em Vila Real",
    "Eventos de amanhã em Vila Real: concertos, teatro, cinema e mais, com hora, local e preço.",
  ],
  "/agenda/fim-de-semana": [
    "O que fazer em Vila Real este fim de semana",
    "A agenda do fim de semana em Vila Real: concertos, teatro, cinema, feiras e atividades para famílias, com hora, local e preço.",
  ],
  "/util": [
    "Guia útil de Vila Real: farmácias, saúde, autocarros e contactos",
    "Farmácia de serviço, Hospital de São Pedro, autocarros urbanos, Loja do Cidadão, avisos de cortes e contactos úteis em Vila Real, com fonte oficial.",
  ],
  "/util/farmacias": [
    "Farmácia de serviço em Vila Real hoje",
    "Qual é a farmácia de serviço hoje em Vila Real, com morada, telefone e mapa. Atualizado todos os dias. Também pode ligar para a linha 1400.",
  ],
  "/util/saude": [
    "Urgências e saúde em Vila Real: Hospital de São Pedro e SNS 24",
    "Hospital de São Pedro (urgência 24 horas), SNS 24 (808 24 24 24) e 112 em Vila Real: moradas, telefones e quando ligar.",
  ],
  "/util/autocarros": [
    "Autocarros urbanos de Vila Real: linhas e horários (app UrbVR)",
    "Como consultar linhas, horários e paragens dos Urbanos de Vila Real: app gratuita UrbVR para iPhone e Android, horários em PDF, bilhetes e contacto.",
  ],
  "/util/loja-do-cidadao": [
    "Loja do Cidadão de Vila Real: morada, horário e telefone",
    "Loja do Cidadão de Vila Real: Rua dos Combatentes da Grande Guerra, dias úteis das 9h às 16h. Finanças, Registos e outros serviços públicos.",
  ],
  "/util/avisos": [
    "Cortes de água, obras e estradas em Vila Real",
    "Avisos ativos em Vila Real: cortes de água, obras e condicionamentos de trânsito, cada um com a ligação para a fonte oficial.",
  ],
  "/util/contactos": [
    "Contactos úteis em Vila Real",
    "Telefones e moradas úteis em Vila Real: 112, SNS 24, Hospital de São Pedro, Loja do Cidadão e outros serviços.",
  ],
  "/negocios": [
    "Negócios em Vila Real: diretório com horários, contactos e mapa",
    "Diretório de negócios de Vila Real por categoria e freguesia, com morada, horário, contactos e mapa. Adicione o seu negócio grátis.",
  ],
  "/mapa": [
    "Mapa de Vila Real: eventos, farmácias e negócios",
    "Mapa de Vila Real com os eventos da agenda, farmácias, hospital, Loja do Cidadão e negócios locais.",
  ],
  "/estudantes": [
    "Estudantes em Vila Real e na UTAD: guia, quartos e agenda",
    "Para quem estuda na UTAD: guia de chegada a Vila Real, quartos para estudantes, transportes, saúde e papelada.",
  ],
  "/estudantes/guia": [
    "Guia de chegada à UTAD e a Vila Real",
    "O essencial para as primeiras semanas em Vila Real: alojamento, transportes, saúde, Finanças e documentos para estudantes da UTAD.",
  ],
  "/estudantes/quartos": [
    "Quartos para estudantes em Vila Real, perto da UTAD",
    "Quartos para estudantes em Vila Real revistos antes de publicar, com preço, zona e despesas. Senhorios anunciam grátis.",
  ],
  "/natal": [
    "Bila Natal 2026 em Vila Real: o programa completo, dia a dia",
    "O programa do Bila Natal 2026 em Vila Real, dia a dia: iluminação, presépios, Mercado de Natal, Parada do Pai Natal e Passagem de Ano, com fonte oficial. Receba as mudanças por email.",
  ],
  "/newsletter": [
    "Newsletter de Vila Real: o fim de semana no seu email",
    "Todas as quintas, a agenda do fim de semana, avisos e novidades de Vila Real no seu email. Grátis.",
  ],
};
const CRUMB = {
  agenda: "Agenda",
  util: "Guia útil",
  negocios: "Negócios",
  estudantes: "Estudantes",
  newsletter: "Newsletter",
  natal: "Natal em Vila Real",
  mapa: "Mapa",
  hoje: "Hoje",
  amanha: "Amanhã",
  "fim-de-semana": "Fim de semana",
  farmacias: "Farmácia de serviço",
  saude: "Saúde e urgências",
  autocarros: "Autocarros",
  "loja-do-cidadao": "Loja do Cidadão",
  avisos: "Cortes e avisos",
  contactos: "Contactos úteis",
  guia: "Guia de chegada",
  quartos: "Quartos",
  categoria: null,
};

const ORG = {
  "@type": "Organization",
  "@id": SITE + "/#org",
  name: BRAND,
  url: SITE + "/",
  founder: { "@type": "Person", name: "Mário Martins" },
  email: "contacto@vilareal.online",
  logo: SITE + "/assets/icon-180.png",
  sameAs: [FB],
  areaServed: {
    "@type": "City",
    name: "Vila Real",
    containedInPlace: { "@type": "AdministrativeArea", name: "Distrito de Vila Real, Portugal" },
  },
};
const WEBSITE = {
  "@type": "WebSite",
  "@id": SITE + "/#website",
  name: BRAND,
  alternateName: ["vilareal.online", "Vila Real Online — Vila Real, num só sítio"],
  url: SITE + "/",
  inLanguage: "pt-PT",
  description: META["/"][1],
  publisher: { "@id": SITE + "/#org" },
  about: { "@type": "City", name: "Vila Real", sameAs: "https://pt.wikipedia.org/wiki/Vila_Real" },
};

const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const lisbonToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Lisbon" });
// A escala das farmácias vale das 9h às 9h do dia seguinte: antes das 9h ainda vale a do dia anterior
const escalaHoje = () => {
  const h =
    +new Date().toLocaleString("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", hourCycle: "h23" }) %
    24;
  return h < 9
    ? new Date(Date.now() - 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Lisbon" })
    : lisbonToday();
};

function breadcrumbs(path, pageTitle) {
  const segs = path.split("/").filter(Boolean);
  if (!segs.length) return null;
  const items = [{ "@type": "ListItem", position: 1, name: "Início", item: SITE + "/" }];
  let acc = "";
  segs.forEach((s, i) => {
    acc += "/" + s;
    if (s === "categoria") return;
    const last = i === segs.length - 1;
    const name = last && pageTitle ? pageTitle : CRUMB[s];
    if (!name) return;
    items.push({ "@type": "ListItem", position: items.length + 1, name, item: SITE + acc });
  });
  return items.length > 1
    ? { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }
    : null;
}

async function farmaciaLd(env) {
  try {
    const r = await env.DB.prepare(
      "SELECT nome, morada, telefone, lat, lng FROM farmacias_servico WHERE data = ?1 ORDER BY rowid DESC LIMIT 1",
    )
      .bind(escalaHoje())
      .first();
    if (!r) return null;
    const o = {
      "@context": "https://schema.org",
      "@type": "Pharmacy",
      name: r.nome,
      address: {
        "@type": "PostalAddress",
        streetAddress: r.morada,
        addressLocality: "Vila Real",
        addressCountry: "PT",
      },
    };
    if (r.telefone) o.telephone = r.telefone;
    if (r.lat && r.lng) o.geo = { "@type": "GeoCoordinates", latitude: r.lat, longitude: r.lng };
    return o;
  } catch {
    return null;
  }
}

async function sitemap(env, res) {
  let xml = await res.text();
  const today = lisbonToday();
  const daily = new Set([
    "/",
    "/agenda",
    "/agenda/hoje",
    "/agenda/fim-de-semana",
    "/natal",
    "/util",
    "/util/farmacias",
    "/util/avisos",
    "/en",
  ]);
  const mod = new Map(),
    finas = new Set(),
    tipos = new Map();
  try {
    const [ev, ng] = await Promise.all([
      env.DB.prepare(
        "SELECT slug, verificado_em FROM eventos WHERE publicado=1 AND exemplo=0 AND slug IS NOT NULL",
      ).all(),
      negSnap(env).then((L) => ({ results: L.filter((x) => x.slug) })),
    ]);
    for (const r of ev.results || [])
      if (r.verificado_em) mod.set("/agenda/" + r.slug, String(r.verificado_em).slice(0, 10));
    for (const r of ng.results || []) {
      if (FINA(r)) {
        finas.add("/negocios/" + r.slug);
        continue;
      }
      if (r.verificado_em) mod.set("/negocios/" + r.slug, String(r.verificado_em).slice(0, 10));
      const t = String(r.descricao || "")
        .split(/[.·]/)[0]
        .trim();
      if (t && r.categoria) {
        const k = r.categoria + "|" + t;
        tipos.set(k, (tipos.get(k) || 0) + 1);
      }
    }
  } catch (e) {
    console.error("sitemap", e && e.message);
  }
  if (!xml.includes(`<loc>${SITE}/agenda/amanha</loc>`))
    xml = xml.replace(
      `<url><loc>${SITE}/agenda/fim-de-semana</loc></url>`,
      `<url><loc>${SITE}/agenda/amanha</loc></url><url><loc>${SITE}/agenda/fim-de-semana</loc></url>`,
    );
  xml = xml.replace(/<url><loc>([^<]+)<\/loc><\/url>/g, (m, loc) => {
    const p = loc.replace(SITE, "") || "/";
    if (finas.has(p)) return "";
    const lm = daily.has(p) ? today : mod.get(p);
    return lm && /^\d{4}-\d{2}-\d{2}$/.test(lm) ? `<url><loc>${loc}</loc><lastmod>${lm}</lastmod></url>` : m;
  });
  const extra = ["/en"];
  for (const [k, n] of tipos) {
    if (n < 3) continue;
    const [cat, t] = k.split("|");
    extra.push(`/negocios/categoria/${slugify(cat)}?tipo=${encodeURIComponent(t)}`);
  }
  const add = extra
    .map((p) => `${SITE}${xmlEsc(p)}`)
    .filter((u) => !xml.includes(`<loc>${u}</loc>`))
    .map((u) => `<url><loc>${u}</loc></url>`)
    .join("");
  xml = xml.replace("</urlset>", add + "</urlset>");
  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}

const LLMS = `# Vila Real Online

> Guia local independente de Vila Real (cidade e concelho de Trás-os-Montes e Alto Douro, norte de Portugal): agenda de eventos, farmácia de serviço, avisos, contactos úteis, diretório de negócios e informação para estudantes da UTAD. Cada informação publicada tem fonte oficial e data de verificação. Não confundir com Vila Real de Santo António (Algarve).

Site: ${SITE}
Idioma: português de Portugal

## Páginas principais
- [Início](${SITE}/): o que se passa hoje em Vila Real
- [Agenda](${SITE}/agenda): eventos com data, hora, local, preço e fonte
- [Hoje](${SITE}/agenda/hoje) · [Amanhã](${SITE}/agenda/amanha) · [Fim de semana](${SITE}/agenda/fim-de-semana)
- [Natal em Vila Real 2026](https://vilareal.online/natal): Mercado de Natal, Bila Natal e agenda de dezembro
- [Farmácia de serviço hoje](${SITE}/util/farmacias): atualizada todos os dias
- [Saúde e urgências](${SITE}/util/saude): Hospital de São Pedro, SNS 24, 112
- [Autocarros urbanos](${SITE}/util/autocarros)
- [Loja do Cidadão](${SITE}/util/loja-do-cidadao)
- [Cortes e avisos](${SITE}/util/avisos): água, obras e estradas
- [Contactos úteis](${SITE}/util/contactos)
- [Negócios](${SITE}/negocios): diretório de mais de 2000 negócios do concelho, com morada, horário, contactos e filtro por freguesia
  - [Saúde e bem-estar](${SITE}/negocios/categoria/saude-e-bem-estar): hospitais privados, clínicas, dentistas, análises, fisioterapia, óticas
  - [Restaurantes e cafés](${SITE}/negocios/categoria/restaurantes-e-cafes) · [Lojas e comércio](${SITE}/negocios/categoria/lojas-e-comercio) · [Serviços](${SITE}/negocios/categoria/servicos) · [Automóvel](${SITE}/negocios/categoria/automovel) · [Casa e obras](${SITE}/negocios/categoria/casa-e-obras) · [Beleza](${SITE}/negocios/categoria/beleza) · [Alojamento](${SITE}/negocios/categoria/alojamento) · [Cultura e lazer](${SITE}/negocios/categoria/cultura-e-lazer)
- [Estudantes / UTAD](${SITE}/estudantes) · [Guia de chegada](${SITE}/estudantes/guia) · [Quartos](${SITE}/estudantes/quartos)
- [Mapa](${SITE}/mapa)
- Pesquisa em todo o site: ${SITE}/pesquisa?q=<termo>
- [Agenda no calendário (iCalendar, atualiza-se sozinha)](${SITE}/agenda.ics)
- [Essentials in English](${SITE}/en): pharmacy on duty, emergency numbers and hospital
- [Newsletter semanal](${SITE}/newsletter)
- [Sobre e contacto](${SITE}/sobre)
- [Perguntas frequentes](${SITE}/perguntas-frequentes)

## Dados
- [Sitemap](${SITE}/sitemap.xml)

## Para agentes
- Qualquer página deste site pode ser pedida em Markdown: envie o cabeçalho Accept: text/markdown.
- [Documentação para agentes e programadores](${SITE}/api): API REST pública (${SITE}/api/v1), servidor MCP (${SITE}/mcp), agente A2A (${SITE}/a2a) e pesquisa em Markdown (${SITE}/.well-known/search?q=<termo>).
- Preferências de uso declaradas no robots.txt (Content Signals): pesquisa sim, respostas de IA sim, treino de modelos não.
`;

async function pingIndexNow(env) {
  const urls = [
    "/",
    "/agenda",
    "/agenda/hoje",
    "/agenda/amanha",
    "/agenda/fim-de-semana",
    "/natal",
    "/util/farmacias",
    "/util/avisos",
  ].map((p) => SITE + p);
  try {
    const ev = await env.DB.prepare(
      "SELECT slug FROM eventos WHERE publicado=1 AND exemplo=0 AND slug IS NOT NULL AND inicio >= date('now','-1 day') ORDER BY inicio LIMIT 60",
    ).all();
    for (const r of ev.results || []) urls.push(SITE + "/agenda/" + r.slug);
  } catch {}
  try {
    const ng = await env.DB.prepare(
      "SELECT slug FROM negocios WHERE publicado=1 AND exemplo=0 AND slug IS NOT NULL AND (COALESCE(morada,'')<>'' OR COALESCE(telefone,'')<>'' OR COALESCE(site,'')<>'' OR COALESCE(horario,'')<>'' OR verificado=1) AND (criado_em >= datetime('now','-1 day') OR verificado_em >= date('now','-1 day')) LIMIT 9000",
    ).all();
    for (const r of ng.results || []) urls.push(SITE + "/negocios/" + r.slug);
  } catch {}
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "vilareal.online",
      key: INDEXNOW_KEY,
      keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
      urlList: urls,
    }),
  });
  console.log("indexnow", r.status, urls.length);
  return r.status;
}

// Segurança e cache na edge (auditoria de 24 nov 2026)
const SEC = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "geolocation=(), camera=(), microphone=(), payment=(), usb=()",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
};
const CSP =
  "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://tiles.openfreemap.org https://cloudflareinsights.com; worker-src blob:; child-src blob:; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; report-uri /csp-report";
const KEEP = new Set([
  "q",
  "f",
  "p",
  "categoria",
  "gratis",
  "freguesia",
  "tipo",
  "aberto",
  "ver",
  "ok",
  "atualizar",
]);
function ttlFor(p) {
  if (
    p.startsWith("/admin") ||
    p.startsWith("/pesquisa") ||
    p.startsWith("/confirmar") ||
    p === "/perfil" ||
    p.startsWith("/assets/") ||
    p === "/e" ||
    p === "/csp-report" ||
    p === "/obrigado" ||
    p === "/corrigir" ||
    p === `/${INDEXNOW_KEY}.txt`
  )
    return 0;
  if (
    p === "/newsletter/ultima" ||
    p.startsWith("/api/") ||
    p === "/.well-known/search" ||
    p === "/mcp" ||
    p === "/a2a"
  )
    return 0;
  if (p === "/sitemap.xml" || p === "/llms.txt" || p === "/robots.txt" || p === "/agenda.ics") return 3600;
  if (p === "/mapa.json") return 300;
  if (/^\/negocios\/[a-z0-9-]+$/.test(p) && p !== "/negocios/adicionar") return 300; // fichas de negócio: 5 min (2 dez 2026)
  if (p === "/") return 60;
  return 180;
}

function cacheKey(url, md) {
  const k = new URL(url.origin + url.pathname);
  [...new Set(url.searchParams.keys())]
    .filter((x) => KEEP.has(x))
    .sort()
    .forEach((x) => k.searchParams.set(x, (url.searchParams.get(x) || "").slice(0, 100)));
  if (md) k.searchParams.set("__fmt", "md");
  return new Request(k.toString(), { method: "GET" });
}
// Preparação para agentes (auditoria de 30 nov 2026): cabeçalho Link no HTML e Vary: Accept.
const LINK_HDR = (p) =>
  `</llms.txt>; rel="describedby"; type="text/plain"; title="Resumo do site para assistentes de IA", <${p}>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap"; type="application/xml", </.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"`;
function secure(res, hit, p) {
  const r = new Response(res.body, res);
  const h = r.headers;
  const cc = h.get("x-vr-cc");
  if (cc !== null) {
    h.delete("x-vr-cc");
    if (cc) h.set("cache-control", cc);
    else h.delete("cache-control");
  }
  for (const [k, v] of Object.entries(SEC)) if (!h.has(k)) h.set(k, v);
  const ct = h.get("content-type") || "";
  h.set("content-security-policy", ct.includes("text/html") ? CSP : "frame-ancestors 'none'");
  if (p && (ct.includes("text/html") || ct.includes("text/markdown"))) {
    h.set("vary", "Accept");
    if (ct.includes("text/html") && !h.has("link")) h.set("link", LINK_HDR(p));
  }
  if (hit !== undefined) h.set("x-vr-cache", hit ? "HIT" : "MISS");
  return r;
}
function querMd(req) {
  const a = req.headers.get("accept") || "";
  for (const part of a.split(",")) {
    const [t, ...ps] = part.split(";");
    if (t.trim().toLowerCase() !== "text/markdown") continue;
    const q = ps.map((x) => x.trim()).find((x) => x.startsWith("q="));
    if (!q || parseFloat(q.slice(2)) > 0) return true;
  }
  return false;
}
// Cópia de segurança das páginas (4 dez 2026, sugestão do João Gonçalves no X):
// cada página HTML pública que sai bem (200, sem nenhuma falha da D1) fica guardada 24 h na cache deste
// centro de dados, numa chave própria (__copia=1). Se a página falhar (500 ou exceção, por ex. a D1 em baixo
// ou sem quota), mostra-se essa cópia com um aviso e a hora em que foi guardada, em vez do erro.
// Início, /util, farmácias e avisos: só cópias com menos de 2 h (um dado velho aí pode enganar).
const COPIA_TTL = 86400,
  COPIA_CURTA = 7200;
const COPIA_FRESCA = new Set(["/", "/util", "/util/farmacias", "/util/avisos"]);
const copiaGrav = new Map();
function copiaKey(url) {
  const k = new URL(cacheKey(url, false).url);
  k.searchParams.set("__copia", "1");
  return new Request(k.toString(), { method: "GET" });
}
// Marca st.falhou quando qualquer leitura da D1 falha, mesmo que a página apanhe o erro e responda 200:
// assim uma página incompleta nunca substitui a última cópia boa.
function vigiaDB(db, st) {
  const marca = (pr) =>
    Promise.resolve(pr).catch((e) => {
      st.falhou = true;
      throw e;
    });
  const stm = (s) =>
    new Proxy(s, {
      get(t, k) {
        if (k === "__real") return t;
        const v = t[k];
        if (typeof v !== "function") return v;
        if (k === "bind") return (...a) => stm(v.apply(t, a));
        if (k === "first" || k === "all" || k === "run" || k === "raw") return (...a) => marca(v.apply(t, a));
        return v.bind(t);
      },
    });
  return new Proxy(db, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== "function") return v;
      if (k === "prepare") return (...a) => stm(v.apply(t, a));
      if (k === "batch")
        return (ss, ...r) =>
          marca(
            v.call(
              t,
              (ss || []).map((x) => (x && x.__real) || x),
              ...r,
            ),
          );
      if (k === "exec") return (...a) => marca(v.apply(t, a));
      return v.bind(t);
    },
  });
}
function comVigia(env, st) {
  try {
    if (!env.DB) return env;
    const e2 = Object.create(env);
    Object.defineProperty(e2, "DB", { value: vigiaDB(env.DB, st), enumerable: true });
    return e2;
  } catch {
    return env;
  }
}
function guardaCopia(ctx, bk, res) {
  const id = bk.url,
    t = Date.now();
  if (t - (copiaGrav.get(id) || 0) < 600000) return; // no máx. 1 gravação por página a cada 10 min por instância
  if (copiaGrav.size > 2000) copiaGrav.clear();
  copiaGrav.set(id, t);
  const c = new Response(res.clone().body, {
    status: 200,
    headers: {
      "content-type": res.headers.get("content-type") || "text/html; charset=utf-8",
      "cache-control": `public, max-age=${COPIA_TTL}`,
      "x-vr-copia": String(t),
    },
  });
  ctx.waitUntil(caches.default.put(bk, c).catch(() => {}));
}
async function serveCopia(bk, p) {
  if (!bk) return null;
  try {
    const c = await caches.default.match(bk);
    if (!c) return null;
    const t = Number(c.headers.get("x-vr-copia")) || 0;
    if (!t || Date.now() - t > (COPIA_FRESCA.has(p) ? COPIA_CURTA : COPIA_TTL) * 1000) return null;
    const d = new Date(t),
      lx = (o) => d.toLocaleString("pt-PT", Object.assign({ timeZone: "Europe/Lisbon" }, o));
    const hoje =
      lx({ day: "numeric", month: "numeric" }) ===
      new Date().toLocaleString("pt-PT", { timeZone: "Europe/Lisbon", day: "numeric", month: "numeric" });
    const quando =
      (hoje ? "hoje" : "a " + lx({ day: "numeric", month: "numeric" })) +
      " às " +
      lx({ hour: "2-digit", minute: "2-digit" }).replace(":", "h");
    const aviso = `<div role="status" style="background:#fff4d6;border-bottom:1px solid #e0c36a;color:#2b2a29;padding:10px 16px;font:15px/1.4 Arial,sans-serif;text-align:center">Esta página é uma cópia guardada ${quando}, porque a nossa base de dados está temporariamente indisponível. Alguns dados podem estar desatualizados.${COPIA_FRESCA.has(p) ? " Farmácia de serviço: confirme pelo 1400." : ""}</div>`;
    const html = (await c.text()).replace(/<body[^>]*>/i, (m) => m + aviso);
    return new Response(html, {
      status: 200,
      headers: {
        "content-type": c.headers.get("content-type") || "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-vr-cache": "COPIA",
      },
    });
  } catch (e) {
    console.error("copia", e && e.message);
    return null;
  }
}
async function edge(req, env, ctx) {
  const url = new URL(req.url);
  const p = url.pathname;
  const md =
    req.method === "GET" &&
    !url.hostname.startsWith("www.") &&
    querMd(req) &&
    !/^\/(admin|assets\/|e$|csp-report|corrigir|confirmar|perfil|subscrever|resend-webhook)|\.(xml|txt|ics|json|png|svg|webmanifest|ico)$/.test(
      p,
    );
  const ttl = req.method === "GET" && !url.hostname.startsWith("www.") ? ttlFor(p) : 0;
  let key = null;
  if (ttl) {
    key = cacheKey(url, md);
    try {
      const hit = await caches.default.match(key);
      if (hit) return condicional(req, secure(hit, true, p));
    } catch {}
  }
  const bk = ttl && !md ? copiaKey(url) : null;
  const st = { falhou: false };
  let res;
  try {
    res = await app.fetch(req, bk ? comVigia(env, st) : env, ctx);
  } catch (e) {
    console.error("erro nao apanhado", (e && (e.stack || e.message)) || e);
    ctx.waitUntil(incidente(env, p, 500, String((e && e.message) || e)));
    const cp = await serveCopia(bk, p);
    if (cp) return secure(cp, undefined, p);
    return secure(
      new Response(PAG_ERRO, {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      }),
    );
  }
  if (res.status >= 500 && !p.startsWith("/admin")) {
    ctx.waitUntil(incidente(env, p, res.status, "resposta " + res.status));
    const cp = await serveCopia(bk, p);
    if (cp) return secure(cp, undefined, p);
  }
  if (md && res.status === 200 && (res.headers.get("content-type") || "").includes("text/html")) {
    try {
      res = await paraMarkdown(res, url);
    } catch (e) {
      console.error("markdown", e && e.message);
      res = await app.fetch(req, env, ctx);
      key = null;
    }
  }
  if (
    key &&
    res.status === 200 &&
    !res.headers.has("set-cookie") &&
    /text\/html|xml|json|text\/plain|text\/calendar|text\/markdown/.test(
      res.headers.get("content-type") || "",
    )
  ) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set("x-vr-cc", res.headers.get("cache-control") || "");
    copy.headers.set("cache-control", `public, max-age=${ttl}`);
    ctx.waitUntil(caches.default.put(key, copy).catch(() => {}));
  }
  if (
    bk &&
    res.status === 200 &&
    !st.falhou &&
    !res.headers.has("set-cookie") &&
    (res.headers.get("content-type") || "").includes("text/html")
  )
    guardaCopia(ctx, bk, res);
  return condicional(req, secure(res, key ? false : undefined, p));
}

async function limpeza(env) {
  try {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM admin_log WHERE quando < datetime('now','-180 days')"),
      env.DB.prepare(
        "DELETE FROM subscribers WHERE confirmado_em IS NULL AND unsubscribed_at IS NULL AND created_at < datetime('now','-30 days')",
      ),
    ]);
  } catch (e) {
    console.error("limpeza", e);
  }
  try {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM incidentes WHERE quando < datetime('now','-180 days')"),
      env.DB.prepare(
        "UPDATE correcoes SET contacto = NULL WHERE contacto IS NOT NULL AND estado <> 'novo' AND tratado_em < datetime('now','-90 days')",
      ),
    ]);
  } catch (e) {
    console.error("limpeza 2", e);
  }
}

// Webhook do Resend (N2): inerte sem o segredo RESEND_WEBHOOK_SECRET (responde 404).
const b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function resendWebhook(req, env) {
  const sec = env.RESEND_WEBHOOK_SECRET;
  if (!sec) return new Response("Not found", { status: 404 });
  const id = req.headers.get("svix-id") || "",
    ts = req.headers.get("svix-timestamp") || "",
    sig = req.headers.get("svix-signature") || "";
  const body = await req.text();
  if (!id || id.length > 200 || !/^\d{9,11}$/.test(ts) || !sig || body.length > 200000)
    return new Response("Bad request", { status: 400 });
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return new Response("Bad request", { status: 400 });
  let ok = false;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      b64d(String(sec).replace(/^whsec_/, "")),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const mac = new Uint8Array(
      await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id + "." + ts + "." + body)),
    );
    let bin = "";
    for (const x of mac) bin += String.fromCharCode(x);
    const exp = btoa(bin);
    for (const part of sig.split(" ")) {
      const i = part.indexOf(","),
        v = part.slice(0, i),
        s = part.slice(i + 1);
      if (v === "v1" && s.length === exp.length) {
        let d = 0;
        for (let j = 0; j < s.length; j++) d |= s.charCodeAt(j) ^ exp.charCodeAt(j);
        if (d === 0) ok = true;
      }
    }
  } catch (e) {
    console.error("resend-webhook assinatura", e && e.message);
  }
  if (!ok) return new Response("Unauthorized", { status: 401 });
  let ev;
  try {
    ev = JSON.parse(body);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const t = ev && ev.type,
    d = (ev && ev.data) || {};
  let emails = [];
  if (t === "email.complained") emails = [].concat(d.to || []);
  else if (t === "email.bounced" && !/transient|temporary/i.test(String((d.bounce && d.bounce.type) || "")))
    emails = [].concat(d.to || []);
  else if (t === "contact.updated" && d.unsubscribed === true && d.email) emails = [d.email];
  let n = 0;
  for (const e of emails.slice(0, 50)) {
    const raw = String(e).trim(),
      lt = raw.lastIndexOf("<"),
      m = (lt >= 0 ? raw.slice(lt + 1, raw.indexOf(">", lt)) : raw).trim().toLowerCase();
    if (!m || m.length > 254 || m.indexOf("@") < 1) continue;
    const r = await env.DB.prepare(
      "UPDATE subscribers SET unsubscribed_at=COALESCE(unsubscribed_at, datetime('now')) WHERE email=?1",
    )
      .bind(m)
      .run();
    n += (r.meta && r.meta.changes) || 0;
  }
  console.log("resend-webhook", t, n);
  return new Response("ok", { status: 200 });
}

// Alerta de frescura (3 dez 2026, objetivo 1): o cron das 7h05 UTC confirma que as rotinas correram.
// Se as tarefas do Claude pararem (ex.: limite de uso a 1 e 2 dez), nada mais avisa: este email avisa o Mário.
// Só leituras pequenas (índices), sem dados pessoais. 1 email por dia no máximo (só corre no cron).
async function frescura(env) {
  if (!env.ALERT_TO || !env.RESEND_KEY) return;
  const falhas = [];
  try {
    const q = (s) => env.DB.prepare(s).first();
    const m = await q(
      "SELECT MAX(created_at) AS u FROM grok_reports WHERE kind = 'manha' AND created_at >= date('now')",
    );
    if (!m || !m.u) falhas.push("A tarefa da manhã (5h41) ainda não correu hoje.");
    const v = await q(
      "SELECT MAX(created_at) AS u FROM grok_reports WHERE kind = 'vigia' AND created_at >= datetime('now','-26 hours')",
    );
    if (!v || !v.u) falhas.push("A vigia (10h11) não gravou nada nas últimas 26 horas.");
    const f = await q("SELECT COUNT(*) AS n FROM farmacias_servico WHERE data = date('now','-1 day')");
    if (!f || !f.n) falhas.push("Ontem não houve farmácia de serviço publicada.");
    const a = await q(
      "SELECT COUNT(*) AS n FROM avisos WHERE publicado = 1 AND exemplo = 0 AND (fim IS NULL OR fim = '' OR fim >= date('now')) AND (verificado_em IS NULL OR verificado_em < datetime('now','-12 hours'))",
    );
    if (a && a.n)
      falhas.push(
        `${a.n} aviso(s) ativo(s) sem confirmação na fonte há mais de 12 horas (no site aparecem «Por confirmar»).`,
      );
  } catch (e) {
    falhas.push("Não foi possível ler a base de dados D1: " + String((e && e.message) || e).slice(0, 200));
  }
  if (!falhas.length) {
    console.log("frescura ok");
    return;
  }
  try {
    const rr = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        from: "Vila Real Online <alertas@vilareal.online>",
        to: [env.ALERT_TO],
        subject: "Vila Real Online: rotinas paradas",
        text:
          "Verificação diária das 7h05 (UTC):\n\n- " +
          falhas.join("\n- ") +
          "\n\nCausa provável: as tarefas agendadas do Claude não correram (limite de uso ou falha). Abra o projeto no Claude e peça para recuperar o dia.\nPróxima verificação amanhã à mesma hora.",
      }),
    });
    if (!rr.ok) console.error("frescura resend", rr.status);
  } catch (e) {
    console.error("frescura", e && e.message);
  }
}

// Incidentes e alerta de erros para visitantes (28 nov 2026)
// Cada erro 5xx de um visitante fica em incidentes (no máx. 1 registo por 10 s por instância).
// Se existirem ALERT_TO e RESEND_KEY, sai um email de alerta, no máximo 1 a cada 15 minutos.
let ultReg = 0,
  ultMail = 0;
async function incidente(env, caminho, estado, erro) {
  const t = Date.now();
  if (t - ultReg < 10000) return;
  ultReg = t;
  let mandar = t - ultMail > 900000,
    n = 1;
  try {
    await env.DB.prepare("INSERT INTO incidentes (caminho, estado, erro) VALUES (?1, ?2, ?3)")
      .bind(String(caminho).slice(0, 200), estado, String(erro || "").slice(0, 300))
      .run();
    const r = await env.DB.prepare(
      "SELECT COUNT(*) AS n, COALESCE(SUM(alertado), 0) AS a FROM incidentes WHERE quando >= datetime('now','-15 minutes')",
    ).first();
    n = (r && r.n) || 1;
    if (r && r.a > 0) mandar = false;
  } catch (e) {
    console.error("incidente", e && e.message);
  }
  if (!mandar || !env.ALERT_TO || !env.RESEND_KEY) return;
  ultMail = t;
  // Travão partilhado (2 dez 2026): com a D1 em baixo, o travão da D1 falha e cada instância enviava o seu alerta.
  // A cache da Cloudflare guarda 15 minutos que já saiu um alerta, sem depender da D1.
  try {
    const trinco = new Request("https://vilareal.online/__alerta-enviado");
    if (await caches.default.match(trinco)) return;
    await caches.default.put(
      trinco,
      new Response("1", { headers: { "cache-control": "public, max-age=900" } }),
    );
  } catch (e) {
    console.error("trinco alerta", e && e.message);
  }
  try {
    const hora = new Date().toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" });
    const rr = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        from: "Vila Real Online <alertas@vilareal.online>",
        to: [env.ALERT_TO],
        subject: `Vila Real Online: erro ${estado} no site`,
        text: `Às ${hora} (Lisboa), ${SITE}${caminho} respondeu com erro ${estado} a um visitante.\n${n} erro(s) registado(s) nos últimos 15 minutos.\nPormenor: ${erro}\n\nDetalhes nos Workers Logs do Worker vilareal-online e na tabela incidentes da D1.\nNão sai outro alerta nos próximos 15 minutos.`,
      }),
    });
    if (rr.ok) {
      try {
        await env.DB.prepare(
          "UPDATE incidentes SET alertado = 1 WHERE id = (SELECT MAX(id) FROM incidentes)",
        ).run();
      } catch {}
    } else console.error("alerta resend", rr.status);
  } catch (e) {
    console.error("alerta", e && e.message);
  }
}
const PAG_ERRO = `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Algo correu mal | Vila Real Online</title><meta name="robots" content="noindex"></head><body style="font-family:Arial,sans-serif;background:#faf6f0;color:#2b2a29;margin:0;padding:48px 20px;text-align:center"><h1 style="font-family:Georgia,serif;color:#6d1f2c">Algo correu mal</h1><p>Tente de novo dentro de instantes.</p><p><a href="/" style="color:#6d1f2c">Ir para o início</a></p><p>Farmácia de serviço: ligue 1400.</p></body></html>`;

// «Viu algo errado?» (28 nov 2026): correções dos leitores, guardadas em correcoes e revistas pela vigia.
const temCorrigir = (p) =>
  p === "/" ||
  p === "/natal" ||
  (/^\/(agenda|util|negocios|estudantes)(\/|$)/.test(p) &&
    !/^\/(negocios\/adicionar|estudantes\/quartos\/anunciar)/.test(p) &&
    !/^\/negocios\/(?!categoria\/)[a-z0-9-]+$/.test(p));
// Diretório: negócios por confirmar (28 nov 2026). Os não verificados levam a etiqueta «Por confirmar».
// Guarda-se em memória só o resultado já lido (nunca uma promessa; ver regra 8 do documento do projeto).
let verifCache = null,
  verifEm = 0;
async function verificados(env) {
  if (verifCache && Date.now() - verifEm < 120000) return verifCache;
  try {
    const r = { results: (await negSnap(env)).filter((x) => x.verificado == 1 && x.slug) };
    verifCache = new Set((r.results || []).map((x) => x.slug));
    verifEm = Date.now();
  } catch (e) {
    console.error("verificados", e && e.message);
  }
  return verifCache;
}
const TAG_PC = `<span class="tag">Por confirmar</span>`;
const NOTA_PC = `<span class="s14" style="display:block;margin-top:6px">Dados do OpenStreetMap, ainda não confirmados pelo Vila Real Online. Confirme antes de se deslocar.</span>`;
// Objetivo 3 «Destaques e parcerias», fase de dezembro (1 dez 2026): selo «Confirmada pelo negócio» (P7) e página /parceiros (P4).
// confirmado_dono_em só se preenche depois de o Claude confirmar numa fonte pública ou com a prova do dono (email do site do negócio ou o Mário ao balcão).
let donoCache = null,
  donoEm = 0;
async function confirmadosDono(env) {
  if (donoCache && Date.now() - donoEm < 120000) return donoCache;
  try {
    const r = { results: (await negSnap(env)).filter((x) => x.confirmado_dono_em && x.slug) };
    donoCache = new Map((r.results || []).map((x) => [x.slug, String(x.confirmado_dono_em).slice(0, 10)]));
  } catch (e) {
    console.error("confirmadosDono", e && e.message);
    donoCache = new Map();
  }
  donoEm = Date.now();
  return donoCache;
}
const TAG_DONO = '<span class="tag g">Confirmada pelo negócio</span>';
const MESES_PT = [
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
const dataPt = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ""));
  return m ? +m[3] + " de " + MESES_PT[+m[2] - 1] + " de " + m[1] : "";
};
async function shell2(req, env, ctx, url, o, html) {
  const base = await inner.fetch(
    new Request(url.origin + "/sobre", { method: "GET", headers: req.headers }),
    env,
    ctx,
  );
  if (!base.ok)
    return new Response(PAG_ERRO, {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  const out = new HTMLRewriter()
    .on("title", {
      element(e) {
        e.setInnerContent(o.titulo + " | " + BRAND);
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        e.setAttribute("content", o.desc);
      },
    })
    .on('meta[property="og:title"]', {
      element(e) {
        e.setAttribute("content", o.titulo);
      },
    })
    .on('meta[property="og:description"]', {
      element(e) {
        e.setAttribute("content", o.desc);
      },
    })
    .on('meta[property="og:url"]', {
      element(e) {
        e.setAttribute("content", SITE + o.canon);
      },
    })
    .on('link[rel="canonical"]', {
      element(e) {
        e.setAttribute("href", SITE + o.canon);
      },
    })
    .on('script[type="application/ld+json"]', {
      element(e) {
        e.remove();
      },
    })
    .on("head", {
      element(e) {
        if (o.noindex) e.append('<meta name="robots" content="noindex">', { html: true });
      },
    })
    .on("main#conteudo", {
      element(e) {
        e.setInnerContent('<div class="wrap">' + html + "</div>", { html: true });
      },
    })
    .transform(base);
  return new Response(out.body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
// /parceiros: só entidades com publicado = 1, que só se marca com o OK do Mário. Vazia até ao 1.º parceiro (noindex enquanto vazia).
async function parceirosPag(req, env, ctx, url) {
  let lista = [];
  try {
    lista =
      (
        await env.DB.prepare(
          "SELECT nome, site, o_que, desde FROM parceiros WHERE publicado = 1 ORDER BY nome",
        ).all()
      ).results || [];
  } catch (e) {
    console.error("parceiros", e && e.message);
  }
  const itens = lista
    .map((x) => {
      const su = /^https?:\/\/\S+$/i.test(x.site || "") ? x.site : "";
      const sub = [x.o_que ? esc(x.o_que) : "", x.desde ? "desde " + esc(dataPt(x.desde)) : ""]
        .filter(Boolean)
        .join(" · ");
      return (
        '<li style="display:flex;flex-direction:column;gap:4px;padding:14px 0;border-bottom:1px solid var(--linha)"><span class="b17">' +
        (su
          ? '<a href="' + esc(su) + '" rel="noopener" target="_blank">' + esc(x.nome) + "</a>"
          : esc(x.nome)) +
        "</span>" +
        (sub ? '<span class="s15 sub">' + sub + "</span>" : "") +
        "</li>"
      );
    })
    .join("");
  const html =
    '<section class="sec t stack"><h1 class="h1">Parceiros</h1><p class="lead">Entidades do concelho que enviam ao Vila Real Online a sua agenda ou os seus avisos, ou que nos autorizam a usar as suas imagens. Mesmo assim, confirmamos cada informação numa página pública da entidade antes de a publicar.</p>' +
    (lista.length
      ? '<ul style="list-style:none;padding:0;margin:8px 0 0">' + itens + "</ul>"
      : "<p>Ainda não há parceiros nesta lista.</p>") +
    '<p class="s15 sub">Esta lista não é publicidade: ninguém paga para estar aqui.</p></section>' +
    '<section class="sec stack"><h2 class="h2">É uma entidade do concelho?</h2><p>Associações, juntas de freguesia, salas de espetáculos, clubes e organizadores podem enviar a agenda e os avisos para <a href="mailto:contacto@vilareal.online">contacto@vilareal.online</a>. É gratuito. Publicamos o que pudermos confirmar numa página pública da entidade, com a ligação para essa página.</p></section>';
  return shell2(
    req,
    env,
    ctx,
    url,
    {
      titulo: "Parceiros",
      desc: "Entidades do concelho de Vila Real que enviam a sua agenda e os seus avisos ao Vila Real Online.",
      canon: "/parceiros",
      noindex: !lista.length,
    },
    html,
  );
}
const linkCorrigir = (p) =>
  `<div class="wrap"><section class="sec"><p class="s14" style="margin:20px 0 8px">Viu algo errado ou desatualizado nesta página? <a href="/corrigir?p=${encodeURIComponent(p)}">Avise-nos</a>.</p></section></div>`;
const PRIV_CORR = `<div class="wrap"><section class="sec t stack"><h2>Correções enviadas pelos leitores</h2><p>Quando usa «Viu algo errado?», guardamos a página, a sua mensagem, a ligação que indicar e, só se o escrever, o seu email, para confirmarmos a informação na fonte e lhe respondermos. Não usamos esse email para mais nada nem o juntamos à newsletter. O email é apagado 90 dias depois de a correção ser tratada.</p></section></div>`;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pagOk = (s) => {
  s = String(s || "").trim();
  return /^\/[a-z0-9\-\/._]{0,200}$/i.test(s) && !s.startsWith("//") ? s : "/";
};
function formCorrigir(pagina, erro, v) {
  v = v || {};
  return `<section class="sec t stack"><h1 class="h1">Viu algo errado?</h1>
<p>Diga-nos o que está errado ou desatualizado. Confirmamos na fonte e corrigimos a página.</p>
${erro ? `<p role="alert" style="background:#f4c542;color:#2b2a29;padding:10px 14px;border-radius:8px">${esc(erro)}</p>` : ""}
<form method="post" action="/corrigir" data-sub class="stack" style="gap:14px">
<input type="hidden" name="p" value="${esc(pagina)}">
<p class="s14">Página: <a href="${esc(pagina)}">vilareal.online${esc(pagina === "/" ? "" : pagina)}</a></p>
<div class="f"><label for="c-texto">O que está errado?</label><textarea class="inp" id="c-texto" name="texto" required minlength="5" maxlength="1500" rows="5" placeholder="Por exemplo: o concerto passou para as 21h30; o telefone é outro; a loja fechou.">${esc(v.texto || "")}</textarea></div>
<div class="f"><label for="c-fonte">Onde viu a informação certa? (opcional)</label><input class="inp" id="c-fonte" type="url" name="fonte" maxlength="300" placeholder="https://" value="${esc(v.fonte || "")}"></div>
<div class="f"><label for="c-contacto">O seu email, se quiser resposta (opcional)</label><input class="inp" id="c-contacto" type="email" name="contacto" maxlength="254" autocomplete="email" placeholder="nome@exemplo.pt" value="${esc(v.contacto || "")}"></div>
<input class="hp" type="text" name="website" aria-label="Deixe em branco" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" type="submit">Enviar</button>
<p class="s14">Usamos o email só para lhe responder sobre esta correção. Ver a <a href="/privacidade">política de privacidade</a>.</p>
</form></section>`;
}
async function shell(req, env, ctx, url, titulo, html, status) {
  const base = await inner.fetch(
    new Request(url.origin + "/sobre", { method: "GET", headers: req.headers }),
    env,
    ctx,
  );
  if (!base.ok)
    return new Response(PAG_ERRO, {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  const out = new HTMLRewriter()
    .on("title", {
      element(e) {
        e.setInnerContent(`${titulo} | ${BRAND}`);
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        e.setAttribute(
          "content",
          "Diga-nos o que está errado ou desatualizado no Vila Real Online. Confirmamos na fonte e corrigimos.",
        );
      },
    })
    .on('link[rel="canonical"]', {
      element(e) {
        e.setAttribute("href", SITE + "/corrigir");
      },
    })
    .on("head", {
      element(e) {
        e.append('<meta name="robots" content="noindex">', { html: true });
      },
    })
    .on("main#conteudo", {
      element(e) {
        e.setInnerContent(`<div class="wrap">${html}</div>`, { html: true });
      },
    })
    .transform(base);
  return new Response(out.body, {
    status: status || 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
async function corrigir(req, env, ctx, url) {
  if (req.method === "GET" || req.method === "HEAD") {
    const pagina = pagOk(url.searchParams.get("p"));
    if (url.searchParams.get("ok") === "1")
      return shell(
        req,
        env,
        ctx,
        url,
        "Obrigado",
        `<section class="sec t stack"><h1 class="h1">Obrigado!</h1><p>Recebemos a sua mensagem. Vamos confirmar na fonte e, se estiver mesmo errado, corrigimos a página.</p><p><a class="btn" href="${esc(pagina)}">Voltar à página</a></p></section>`,
      );
    return shell(req, env, ctx, url, "Viu algo errado?", formCorrigir(pagina));
  }
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, POST" } });
  if (+(req.headers.get("content-length") || 0) > 20000)
    return new Response("Pedido demasiado grande", { status: 413 });
  let f;
  try {
    f = await req.formData();
  } catch {
    return shell(req, env, ctx, url, "Viu algo errado?", formCorrigir("/", "Pedido inválido."), 400);
  }
  const g = (k, n) =>
    String(f.get(k) || "")
      .trim()
      .slice(0, n);
  const pagina = pagOk(g("p", 220));
  const v = { texto: g("texto", 1500), fonte: g("fonte", 300), contacto: g("contacto", 254).toLowerCase() };
  const erro = (m, s) => shell(req, env, ctx, url, "Viu algo errado?", formCorrigir(pagina, m, v), s || 400);
  const okUrl = "/corrigir?ok=1&p=" + encodeURIComponent(pagina);
  if (g("website", 200)) return new Response(null, { status: 303, headers: { location: okUrl } });
  const ip = req.headers.get("cf-connecting-ip") || "";
  if (env.RL_FORM) {
    let lr = null;
    try {
      lr = await env.RL_FORM.limit({ key: "c:" + ip });
    } catch {}
    if (lr && !lr.success) return erro("Demasiados envios seguidos. Espere um minuto e tente de novo.", 429);
  }
  if (env.TURNSTILE_SECRET) {
    const tk = g("cf-turnstile-response", 2048);
    let ok = false;
    if (tk) {
      try {
        const fd = new FormData();
        fd.append("secret", env.TURNSTILE_SECRET);
        fd.append("response", tk);
        if (ip) fd.append("remoteip", ip);
        const j = await (
          await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            body: fd,
          })
        ).json();
        ok = !!j.success;
      } catch (x) {
        console.error("turnstile", x);
      }
    }
    if (!ok)
      return erro(
        "Não conseguimos confirmar que o envio é de uma pessoa. Atualize a página e tente de novo.",
      );
  }
  if (v.texto.length < 5) return erro("Escreva o que está errado (bastam algumas palavras).");
  if (v.fonte && !/^https?:\/\/\S+$/i.test(v.fonte)) v.fonte = "";
  if (v.contacto && (v.contacto.length > 254 || !EMAIL_RE.test(v.contacto)))
    return erro("O email não parece válido. Pode deixá-lo em branco.");
  try {
    await env.DB.prepare("INSERT INTO correcoes (pagina, texto, fonte, contacto) VALUES (?1, ?2, ?3, ?4)")
      .bind(pagina, v.texto, v.fonte || null, v.contacto || null)
      .run();
  } catch (e) {
    console.error("correcoes", e && e.message);
    return erro("Não conseguimos guardar a mensagem. Tente de novo dentro de instantes.", 500);
  }
  return new Response(null, { status: 303, headers: { location: okUrl, "cache-control": "no-store" } });
}

// ===== Auditoria de 30 nov 2026: Content Signals, Markdown para agentes, calendário, manifesto, página em inglês =====
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";
function robotsTxt(t) {
  if (!/Content-Signal:/i.test(t))
    t = /^User-agent: \*\s*$/m.test(t)
      ? t.replace(/^User-agent: \*\s*$/m, "User-agent: *\nContent-Signal: " + CONTENT_SIGNAL)
      : "User-agent: *\nContent-Signal: " + CONTENT_SIGNAL + "\n" + t;
  return (
    "# Content Signals (https://contentsignals.org/): search = pesquisa, ai-input = respostas de IA com o conteúdo, ai-train = treino de modelos.\n" +
    t +
    (t.includes("llms.txt") ? "" : `# Resumo para assistentes de IA: ${SITE}/llms.txt\n`) +
    `Agentmap: ${SITE}/.well-known/ai-catalog.json\n`
  );
}
const MD_SALTA = new Set([
  "script",
  "style",
  "form",
  "svg",
  "noscript",
  "select",
  "button",
  "iframe",
  "template",
  "textarea",
]);
const MD_VAZIOS = new Set([
  "input",
  "img",
  "br",
  "hr",
  "meta",
  "link",
  "source",
  "wbr",
  "col",
  "area",
  "base",
  "embed",
  "param",
  "track",
]);
const MD_BLOCOS = new Set([
  "p",
  "div",
  "section",
  "article",
  "header",
  "footer",
  "nav",
  "ul",
  "ol",
  "table",
  "details",
  "summary",
  "figure",
  "blockquote",
  "dl",
  "main",
  "aside",
]);
const decEnt = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, c) => {
    if (c[0] === "#") {
      const n = c[1] === "x" || c[1] === "X" ? parseInt(c.slice(2), 16) : +c.slice(1);
      try {
        return String.fromCodePoint(n);
      } catch {
        return m;
      }
    }
    const t = {
      amp: "&",
      lt: "<",
      gt: ">",
      quot: '"',
      apos: "'",
      nbsp: " ",
      laquo: "«",
      raquo: "»",
      hellip: "…",
      ndash: "–",
      mdash: "—",
      middot: "·",
    }[c.toLowerCase()];
    return t === undefined ? m : t;
  });
async function paraMarkdown(res, url) {
  const out = [];
  let dentro = 0,
    salta = 0,
    titulo = "",
    desc = "";
  const abs = (h) => {
    try {
      return new URL(h, url.origin).toString();
    } catch {
      return h;
    }
  };
  const rw = new HTMLRewriter()
    .on("title", {
      text(t) {
        titulo += t.text;
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        desc = e.getAttribute("content") || "";
      },
    })
    .on("main#conteudo", {
      element(e) {
        dentro++;
        e.onEndTag(() => {
          dentro--;
        });
      },
    })
    .on("main#conteudo *", {
      element(e) {
        const tg = e.tagName;
        const fim = (fn) => {
          if (e.selfClosing || MD_VAZIOS.has(tg) || e.canHaveContent === false) return false;
          try {
            e.onEndTag(fn);
            return true;
          } catch {
            return false;
          }
        };
        if (MD_VAZIOS.has(tg) || e.selfClosing) {
          if (!salta && tg === "br") out.push("\n");
          return;
        }
        if (salta || MD_SALTA.has(tg) || e.hasAttribute("hidden")) {
          if (
            fim(() => {
              salta--;
            })
          )
            salta++;
          return;
        }
        if (/^h[1-6]$/.test(tg)) {
          out.push("\n\n" + "#".repeat(+tg[1]) + " ");
          fim(() => out.push("\n\n"));
        } else if (tg === "li") {
          out.push("\n- ");
        } else if (tg === "tr") {
          out.push("\n|");
        } else if (tg === "td" || tg === "th") {
          out.push(" ");
          fim(() => out.push(" |"));
        } else if (tg === "a") {
          const h = e.getAttribute("href") || "";
          const st = out.length;
          out.push("");
          fim(() => {
            const txt = out
              .splice(st)
              .join("")
              .replace(/\s*\n+\s*-?\s*/g, " · ")
              .replace(/\s+/g, " ")
              .replace(/^[\s·]+|[\s·]+$/g, "");
            if (txt) out.push(h && !h.startsWith("#") ? `[${txt}](${abs(h)})` : txt);
          });
        } else if (tg === "strong" || tg === "b") {
          out.push("**");
          if (!fim(() => out.push("**"))) out.pop();
        } else if (MD_BLOCOS.has(tg)) {
          out.push("\n\n");
          fim(() => out.push("\n\n"));
        } else if (tg === "span") {
          out.push(" ");
          fim(() => out.push(" "));
        }
      },
    })
    .onDocument({
      text(t) {
        if (dentro && !salta && t.text) out.push(decEnt(t.text).replace(/\s+/g, " "));
      },
    });
  await rw.transform(res).arrayBuffer();
  let md = out
    .join("")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/^- *$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const canon = SITE + url.pathname;
  md =
    `---\ntitle: ${JSON.stringify(decEnt(titulo).trim())}\nurl: ${canon}\n${desc ? "description: " + JSON.stringify(decEnt(desc)) + "\n" : ""}language: pt-PT\nsite: Vila Real Online\nagent:\n  instructions: "Use esta pesquisa para encontrar informação em todo o site com palavras-chave, em vez de percorrer as páginas. Os resultados vêm em Markdown."\n  endpoint: "${SITE}/.well-known/search?q={query}"\n  method: "GET"\n  documentation: "${SITE}/api"\n---\n\n` +
    md +
    "\n";
  const h = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "x-robots-tag": "noindex",
    link: `<${canon}>; rel="canonical"`,
    "x-markdown-tokens": String(Math.ceil(md.length / 4)),
  });
  const cc = res.headers.get("cache-control");
  if (cc) h.set("cache-control", cc);
  return new Response(md, { status: 200, headers: h });
}
async function ultimaEdicao(env) {
  let r = null;
  try {
    r = await env.DB.prepare("SELECT data FROM edicoes WHERE publicado=1 ORDER BY data DESC LIMIT 1").first();
  } catch {}
  return new Response(null, {
    status: 302,
    headers: { location: r && r.data ? `/newsletter/${r.data}` : "/newsletter", "cache-control": "no-store" },
  });
}
async function agendaIcs(env) {
  const hj = lisbonToday();
  let rows = [];
  try {
    rows =
      (
        await env.DB.prepare(
          "SELECT id, slug, titulo, inicio, fim, hora, local FROM eventos WHERE publicado=1 AND exemplo=0 AND COALESCE(fim,inicio)>=?1 AND inicio<=date(?1,'+180 days') ORDER BY inicio, hora LIMIT 400",
        )
          .bind(hj)
          .all()
      ).results || [];
  } catch {}
  const e = (s) =>
    String(s || "")
      .replace(/[\\;,]/g, (c) => "\\" + c)
      .replace(/\r\n|\r|\n/g, "\\n");
  const d1 = (d) =>
    new Date(Date.parse(d + "T12:00:00Z") + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const L = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vila Real Online//Agenda//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Agenda de Vila Real (Vila Real Online)",
    "X-WR-TIMEZONE:Europe/Lisbon",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];
  for (const a of rows) {
    const dias =
      a.fim && a.fim !== a.inicio
        ? (Date.parse(a.fim + "T12:00:00Z") - Date.parse(a.inicio + "T12:00:00Z")) / 864e5
        : 0;
    if (dias > 31) continue;
    const d = a.inicio.replace(/-/g, ""),
      h = !dias && a.hora ? a.hora.replace(":", "").slice(0, 4) + "00" : null;
    L.push("BEGIN:VEVENT", `UID:evento-${a.id}@vilareal.online`, `DTSTAMP:${stamp}`);
    if (h)
      L.push(
        `DTSTART;TZID=Europe/Lisbon:${d}T${h}`,
        `DTEND;TZID=Europe/Lisbon:${d}T${String(Math.min(23, +h.slice(0, 2) + 2)).padStart(2, "0")}${h.slice(2)}`,
      );
    else L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d1(a.fim || a.inicio)}`);
    L.push(
      `SUMMARY:${e(a.titulo)}`,
      `LOCATION:${e((a.local || "") + ", Vila Real")}`,
      `DESCRIPTION:${e("Mais informação e fonte: " + SITE + "/agenda/" + a.slug)}`,
      `URL:${SITE}/agenda/${a.slug}`,
      "END:VEVENT",
    );
  }
  L.push("END:VCALENDAR");
  return new Response(L.join("\r\n") + "\r\n", {
    headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
const MANIFEST = JSON.stringify({
  name: "Vila Real Online",
  short_name: "Vila Real",
  description: "Agenda, farmácia de serviço e guia útil de Vila Real.",
  lang: "pt-PT",
  start_url: "/?utm_source=app",
  scope: "/",
  display: "standalone",
  background_color: "#faf6f0",
  theme_color: "#6d1f2c",
  icons: [
    { src: "/assets/icon-180.png", sizes: "180x180", type: "image/png" },
    { src: "/assets/logo.svg", sizes: "any", type: "image/svg+xml" },
  ],
});
async function paginaEn(req, env, ctx, url) {
  let f = null,
    hosp = null;
  try {
    f = await env.DB.prepare(
      "SELECT nome, morada, telefone FROM farmacias_servico WHERE data = ?1 ORDER BY rowid DESC LIMIT 1",
    )
      .bind(escalaHoje())
      .first();
  } catch {}
  try {
    hosp = await env.DB.prepare(
      "SELECT nome, morada, telefone FROM contactos WHERE publicado=1 AND grupo='saude' AND nome LIKE '%Pedro%' ORDER BY ordem LIMIT 1",
    ).first();
  } catch {}
  const tel = (t) => `<a class="btn sm" href="tel:${esc(String(t).replace(/\s/g, ""))}">${esc(t)}</a>`;
  const html = `<section class="sec t stack"><h1 class="h1">Vila Real essentials in English</h1><p class="lead">The basics for visitors and international students in Vila Real, Portugal. The rest of the site is in Portuguese.</p></section>
<section class="sec stack"><h2 class="h2">Pharmacy on duty now</h2>${f ? `<p><strong>${esc(f.nome)}</strong><br>${esc(f.morada || "")}</p>${f.telefone ? `<div class="btns">${tel(f.telefone)}</div>` : ""}<p class="s15 sub">Duty shifts run from 9:00 to 9:00 the next morning. Call before going at night.</p>` : `<p>Call <a href="tel:1400">1400</a> to find the pharmacy on duty.</p>`}<p class="s15"><a href="/util/farmacias">All pharmacies in Vila Real (in Portuguese)</a></p></section>
<section class="sec stack"><h2 class="h2">Emergencies and health</h2><p><strong>112</strong>: European emergency number (ambulance, fire brigade, police).</p><div class="btns">${tel("112")}</div><p><strong>SNS 24</strong>: the Portuguese national health line, 24 hours a day. If it is not an emergency, call this line first.</p><div class="btns">${tel("808 24 24 24")}</div>${hosp ? `<p><strong>${esc(hosp.nome)}</strong>: hospital with a 24-hour emergency department.<br>${esc(hosp.morada || "")}</p>${hosp.telefone ? `<div class="btns">${tel(hosp.telefone)}</div>` : ""}` : ""}</section>
<section class="sec stack"><h2 class="h2">More</h2><p><a href="/agenda">What's on</a> · <a href="/util/contactos">Useful contacts</a> · <a href="/mapa">Map</a> · <a href="/util/autocarros">City buses (UrbVR app)</a></p><p class="s14 sub">This page uses the same verified data as the Portuguese site and is updated every day.</p></section>`;
  const base = await inner.fetch(
    new Request(url.origin + "/sobre", { method: "GET", headers: req.headers }),
    env,
    ctx,
  );
  if (!base.ok)
    return new Response(PAG_ERRO, {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  const out = new HTMLRewriter()
    .on("html", {
      element(e) {
        e.setAttribute("lang", "en");
      },
    })
    .on("title", {
      element(e) {
        e.setInnerContent(
          "Vila Real essentials in English: pharmacy on duty, emergency, hospital | Vila Real Online",
        );
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        e.setAttribute(
          "content",
          "Pharmacy on duty now in Vila Real, Portugal, emergency numbers (112, SNS 24) and the hospital, in English. Updated every day.",
        );
      },
    })
    .on('meta[property="og:title"]', {
      element(e) {
        e.setAttribute("content", "Vila Real essentials in English");
      },
    })
    .on('meta[property="og:description"]', {
      element(e) {
        e.setAttribute(
          "content",
          "Pharmacy on duty now, emergency numbers and the hospital in Vila Real, Portugal.",
        );
      },
    })
    .on('meta[property="og:url"]', {
      element(e) {
        e.setAttribute("content", SITE + "/en");
      },
    })
    .on('meta[property="og:locale"]', {
      element(e) {
        e.setAttribute("content", "en_GB");
      },
    })
    .on('link[rel="canonical"]', {
      element(e) {
        e.setAttribute("href", SITE + "/en");
      },
    })
    .on("head", {
      element(e) {
        e.append(
          `<link rel="alternate" hreflang="pt-PT" href="${SITE}/"><link rel="alternate" hreflang="en" href="${SITE}/en"><link rel="manifest" href="/manifest.webmanifest">`,
          { html: true },
        );
      },
    })
    .on("main#conteudo", {
      element(e) {
        e.setInnerContent(`<div class="wrap">${html}</div>`, { html: true });
      },
    })
    .transform(base);
  return new Response(out.body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=180" },
  });
}

// AgentsReady (3 dez 2026): perguntas frequentes, data da última atualização do Início e ETag do llms.txt.
const FAQ_ITENS = [
  [
    "O que é o Vila Real Online?",
    'Um guia local e gratuito do concelho de Vila Real, em Portugal: a <a href="/agenda">agenda</a>, o <a href="/util">guia útil</a> (farmácia de serviço, contactos úteis e avisos), os <a href="/negocios">negócios locais</a> e a <a href="/estudantes">vida de estudante</a>, num só sítio. É feito por Mário Martins e é um projeto independente, sem ligação à Câmara Municipal nem a partidos.',
  ],
  [
    "Para quem é?",
    "Para quem vive, estuda ou visita o concelho de Vila Real, e para os negócios e as entidades locais que querem ser encontrados.",
  ],
  [
    "Quanto custa?",
    "Nada. Ler o site, receber a newsletter, pôr um negócio no diretório e anunciar um quarto para estudantes é grátis.",
  ],
  [
    "Qual é a farmácia de serviço hoje em Vila Real?",
    'Está na página <a href="/util/farmacias">Farmácia de serviço</a>, com morada, telefone e mapa, atualizada todos os dias a partir do farmaciasdeservico.net. Também pode ligar para a linha 1400. À noite, ligue para a farmácia antes de se deslocar. Em caso de emergência, ligue 112.',
  ],
  [
    "De onde vem a informação?",
    "Cada evento, aviso e ficha mostra a fonte e a data em que foi verificado. Só publicamos depois de confirmar a informação numa fonte pública.",
  ],
  [
    "Como ponho o meu negócio no diretório?",
    'Preencha o formulário em <a href="/negocios/adicionar">Adicionar negócio</a>. É grátis e revemos cada pedido antes de publicar. Se o negócio já tem ficha, use o botão «Confirme ou corrija a sua ficha (grátis)» na própria ficha.',
  ],
  [
    "Como divulgo um evento?",
    'Envie os dados para <a href="mailto:contacto@vilareal.online">contacto@vilareal.online</a>, com a ligação para uma página pública do organizador onde o evento esteja anunciado. Publicamos depois de o confirmar nessa fonte.',
  ],
  [
    "Encontrei um erro. Como aviso?",
    'Use a página <a href="/corrigir">Sugerir uma correção</a>, também ligada no fim das páginas como «Avise-nos», ou escreva para <a href="mailto:contacto@vilareal.online">contacto@vilareal.online</a>.',
  ],
  [
    "O que é a newsletter?",
    'Uma mensagem por semana, à quinta-feira, com a agenda do fim de semana, os avisos úteis e as novidades dos negócios locais. É grátis e pode sair quando quiser. Inscreva-se na página <a href="/newsletter">Newsletter</a>.',
  ],
  [
    "Há quartos para estudantes?",
    'Os senhorios podem <a href="/estudantes/quartos/anunciar">anunciar um quarto</a> gratuitamente, e cada anúncio é revisto antes de publicar. Os quartos publicados estão em <a href="/estudantes/quartos">Quartos para estudantes</a>. Nunca pague antes de visitar o quarto.',
  ],
  [
    "Um assistente de IA pode usar estes dados?",
    'Sim. Há uma <a href="/api">API pública só de leitura</a> e um servidor MCP em https://vilareal.online/mcp com a farmácia de serviço, a agenda, os avisos, os contactos úteis e os negócios, sempre com a fonte. Qualquer página também pode ser pedida em Markdown.',
  ],
  [
    "Como falo convosco?",
    'Por email, para <a href="mailto:contacto@vilareal.online">contacto@vilareal.online</a> (sugestões, correções, eventos ou parcerias), ou pela nossa <a href="__FB__" rel="noopener" target="_blank">página no Facebook</a>.',
  ],
].map(([q, a]) => [q, a.replace("__FB__", FB)]);
const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": SITE + "/perguntas-frequentes#faq",
  url: SITE + "/perguntas-frequentes",
  inLanguage: "pt-PT",
  isPartOf: { "@id": SITE + "/#website" },
  mainEntity: FAQ_ITENS.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") },
  })),
};
async function faqPag(req, env, ctx, url) {
  const html =
    '<section class="sec t stack"><h1 class="h1">Perguntas frequentes</h1><p class="lead">O que mais nos perguntam sobre o Vila Real Online. Não encontra a resposta? Escreva para <a href="mailto:contacto@vilareal.online">contacto@vilareal.online</a>.</p></section>' +
    FAQ_ITENS.map(
      ([q, a]) => '<section class="sec stack"><h2 class="h2">' + q + "</h2><p>" + a + "</p></section>",
    ).join("");
  const r = await shell2(
    req,
    env,
    ctx,
    url,
    {
      titulo: "Perguntas frequentes",
      desc: "Respostas sobre o Vila Real Online: o que é, para quem é, quanto custa, de onde vem a informação, como pôr um negócio ou divulgar um evento e como falar connosco.",
      canon: "/perguntas-frequentes",
    },
    html,
  );
  return new HTMLRewriter()
    .on("head", {
      element(e) {
        e.append(ld(FAQ_LD), { html: true });
      },
    })
    .transform(r);
}
let UA_V = null,
  UA_T = 0;
async function ultimaAtualizacao(env) {
  if (UA_V && Date.now() - UA_T < 300000) return UA_V;
  try {
    const r = await env.DB.prepare(
      "SELECT MAX(x) AS m FROM (SELECT MAX(atualizado_em) AS x FROM farmacias_servico UNION ALL SELECT MAX(verificado_em) FROM avisos WHERE publicado = 1 AND exemplo = 0 UNION ALL SELECT MAX(COALESCE(verificado_em, criado_em)) FROM eventos WHERE publicado = 1 AND exemplo = 0)",
    ).first();
    const m = r && /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(r.m || "");
    if (!m) return UA_V;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    const pt = new Intl.DateTimeFormat("pt-PT", {
      timeZone: "Europe/Lisbon",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .reduce((a, x) => ((a[x.type] = x.value), a), {});
    UA_V = {
      iso: d.toISOString().replace(".000Z", "Z"),
      txt: pt.day + " de " + pt.month + " de " + pt.year + ", " + pt.hour + "h" + pt.minute,
    };
    UA_T = Date.now();
  } catch (e) {
    console.error("ultimaAtualizacao", e && e.message);
  }
  return UA_V;
}
function condicional(req, res) {
  if (res.status !== 200 || (req.method !== "GET" && req.method !== "HEAD")) return res;
  const et = res.headers.get("etag"),
    inm = req.headers.get("if-none-match"),
    norm = (x) => x.trim().replace(/^W\//, "");
  let igual = false;
  if (inm && et) igual = inm.split(",").map(norm).includes(norm(et));
  else if (!inm) {
    const lm = res.headers.get("last-modified"),
      ims = req.headers.get("if-modified-since");
    igual = !!(lm && ims && lm === ims);
  }
  return igual ? new Response(null, { status: 304, headers: res.headers }) : res;
}
let LLMS_ETAG = null;
const LLMS_LM = "Thu, 03 Dec 2026 16:00:00 GMT";
async function llmsResp(req) {
  if (!LLMS_ETAG) {
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(LLMS)));
    LLMS_ETAG = '"' + [...h.slice(0, 12)].map((x) => x.toString(16).padStart(2, "0")).join("") + '"';
  }
  const hd = {
    "content-type": "text/plain; charset=utf-8",
    "cache-control": "public, max-age=3600",
    etag: LLMS_ETAG,
    "last-modified": LLMS_LM,
  };
  const inm = req.headers.get("if-none-match");
  if (
    inm
      ? inm
          .split(",")
          .map((s) => s.trim().replace(/^W\//, ""))
          .includes(LLMS_ETAG)
      : req.headers.get("if-modified-since") === LLMS_LM
  )
    return new Response(null, { status: 304, headers: hd });
  return new Response(req.method === "HEAD" ? null : LLMS, { headers: hd });
}
const FINA = (r) => !r.morada && !r.telefone && !r.site && !r.horario && r.verificado != 1 && !r.novidade;
const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
const xmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const app = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p === "/resend-webhook" && req.method === "POST") return resendWebhook(req, env);
    if (p === "/corrigir") return corrigir(req, env, ctx, url);
    if (!url.hostname.startsWith("www.")) {
      const ag = await agentes(req, env, ctx, url);
      if (ag) return ag;
    }
    if (!url.hostname.startsWith("www.") && (req.method === "GET" || req.method === "HEAD")) {
      if (p === "/llms.txt") return llmsResp(req);
      if (p === "/newsletter/ultima") return ultimaEdicao(env);
      if (p === "/agenda.ics") return agendaIcs(env);
      if (p === "/manifest.webmanifest")
        return new Response(MANIFEST, {
          headers: {
            "content-type": "application/manifest+json; charset=utf-8",
            "cache-control": "public, max-age=86400",
          },
        });
      if (p === "/en") return paginaEn(req, env, ctx, url);
      if (p === "/parceiros") return parceirosPag(req, env, ctx, url);
      if (p === "/perguntas-frequentes") return faqPag(req, env, ctx, url);
      if (p === "/about") return Response.redirect(SITE + "/sobre", 301);
      if (p === "/faq") return Response.redirect(SITE + "/perguntas-frequentes", 301);
      if (p === `/${INDEXNOW_KEY}.txt`)
        return new Response(INDEXNOW_KEY, { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const res = await inner.fetch(req, env, ctx);
    if (req.method !== "GET" || p.startsWith("/admin")) return res;
    if (p === "/sitemap.xml" && res.ok) return sitemap(env, res);
    if (p === "/robots.txt" && res.ok) {
      const t = await res.text();
      return new Response(robotsTxt(t), { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("text/html")) return res;

    const meta = META[p];
    const blocks = [];
    const homeDm = p === "/" ? await ultimaAtualizacao(env) : null;
    if (p === "/")
      blocks.push({
        "@context": "https://schema.org",
        "@graph": homeDm
          ? [
              ORG,
              WEBSITE,
              {
                "@type": "WebPage",
                "@id": SITE + "/#webpage",
                url: SITE + "/",
                name: BRAND,
                inLanguage: "pt-PT",
                isPartOf: { "@id": SITE + "/#website" },
                about: { "@id": SITE + "/#org" },
                dateModified: homeDm.iso,
              },
            ]
          : [ORG, WEBSITE],
      });
    if (p === "/sobre")
      blocks.push({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": SITE + "/sobre#pagina",
        url: SITE + "/sobre",
        name: "Sobre e contacto",
        inLanguage: "pt-PT",
        isPartOf: { "@id": SITE + "/#website" },
        mainEntity: ORG,
      });
    const bc = breadcrumbs(p, meta ? null : undefined);
    if (bc) blocks.push(bc);
    if (p === "/util/farmacias") {
      const f = await farmaciaLd(env);
      if (f) blocks.push(f);
    }

    let rw = new HTMLRewriter();
    if (meta) {
      const [t, d] = meta;
      const full = `${t} | ${BRAND}`;
      rw = rw
        .on("title", {
          element(e) {
            e.setInnerContent(full);
          },
        })
        .on('meta[name="description"]', {
          element(e) {
            e.setAttribute("content", d);
          },
        })
        .on('meta[property="og:title"]', {
          element(e) {
            e.setAttribute("content", t);
          },
        })
        .on('meta[property="og:description"]', {
          element(e) {
            e.setAttribute("content", d);
          },
        });
    }
    let bizSlug = null;
    rw = rw
      .on("a.biz", {
        element(e) {
          const h = e.getAttribute("href") || "";
          bizSlug = h.startsWith("/negocios/") ? h.slice(10) : null;
        },
      })
      .on("a.biz div.tags", {
        async element(e) {
          if (!bizSlug) return;
          const v = await verificados(env);
          if (v && !v.has(bizSlug)) e.append(TAG_PC, { html: true });
          const dn = await confirmadosDono(env);
          if (dn && dn.has(bizSlug)) e.append(TAG_DONO, { html: true });
        },
      });
    const mNeg = /^\/negocios\/([a-z0-9-]+)$/.exec(p);
    if (mNeg && mNeg[1] !== "adicionar") {
      const slugN = mNeg[1];
      let tagFeita = false,
        estV;
      const estN = async () => {
        if (estV === undefined) {
          try {
            estV = await env.DB.prepare(
              "SELECT verificado, confirmado_dono_em FROM negocios WHERE slug = ?1 AND publicado = 1",
            )
              .bind(slugN)
              .first();
          } catch (x) {
            console.error("estN", x && x.message);
            estV = null;
          }
        }
        return estV;
      };
      rw = rw
        .on('a.more[href^="mailto:contacto@vilareal.online"]', {
          element(e) {
            e.setAttribute("href", "/corrigir?p=" + encodeURIComponent(p));
          },
        })
        .on("main#conteudo div.tags", {
          async element(e) {
            if (tagFeita) return;
            tagFeita = true;
            const k = await estN();
            if (k && k.verificado != 1) e.append(TAG_PC, { html: true });
            if (k && k.confirmado_dono_em) e.append(TAG_DONO, { html: true });
          },
        })
        .on("div.fonte-box", {
          async element(e) {
            const k = await estN();
            if (k && k.verificado != 1) e.append(NOTA_PC, { html: true });
            if (k && k.confirmado_dono_em)
              e.append(
                '<span class="sub">Confirmada pelo negócio a ' +
                  esc(dataPt(String(k.confirmado_dono_em).slice(0, 10))) +
                  "</span>",
                { html: true },
              );
          },
        });
    }
    rw = rw.on("head", {
      element(e) {
        e.append(
          `<link rel="alternate" type="text/markdown" href="${SITE}${p}"><link rel="manifest" href="/manifest.webmanifest"><link rel="ai-catalog" href="/.well-known/ai-catalog.json"><meta name="agent:instructions" content="Use esta pesquisa para encontrar informação em todo o site com palavras-chave, em vez de percorrer as páginas. Os resultados vêm em Markdown."><meta name="agent:endpoint" content="${SITE}/.well-known/search?q={query}"><meta name="agent:method" content="GET"><meta name="agent:documentation" content="${SITE}/api"><script defer src="/assets/webmcp.js?v=1"></script>${p === "/" ? `<link rel="alternate" hreflang="en" href="${SITE}/en">` : ""}`,
          { html: true },
        );
      },
    });
    rw = rw
      .on('form[action="/pesquisa"]', {
        element(e) {
          e.setAttribute("toolname", "pesquisar_vila_real");
          e.setAttribute(
            "tooldescription",
            "Pesquisa no Vila Real Online: farmácias, saúde, agenda, negócios e serviços de Vila Real (Portugal).",
          );
        },
      })
      .on('form[action="/pesquisa"] input[name="q"]', {
        element(e) {
          e.setAttribute(
            "toolparamdescription",
            "O que procurar, por exemplo farmácia, concerto ou dentista.",
          );
        },
      });
    if (temCorrigir(p))
      rw = rw.on("main#conteudo", {
        element(e) {
          e.append(linkCorrigir(p), { html: true });
        },
      });
    if (p === "/privacidade")
      rw = rw.on("main#conteudo", {
        element(e) {
          e.append(PRIV_CORR, { html: true });
        },
      });
    if (homeDm)
      rw = rw.on("main#conteudo", {
        element(e) {
          e.append(
            '<section class="sec"><p class="s14 sub">Dados atualizados a <time datetime="' +
              homeDm.iso +
              '">' +
              homeDm.txt +
              "</time>.</p></section>",
            { html: true },
          );
        },
      });
    if (blocks.length)
      rw = rw.on("head", {
        element(e) {
          e.append(blocks.map(ld).join(""), { html: true });
        },
      });
    // Breadcrumb do último nível usa o <title> da página quando não há META (eventos, negócios)
    return rw.transform(res);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pingIndexNow(env));
    ctx.waitUntil(limpeza(env));
    ctx.waitUntil(lembretes(env));
    ctx.waitUntil(frescura(env));
  },
};

export default {
  fetch: (req, env, ctx) => edge(req, env, ctx),
  scheduled: (event, env, ctx) => app.scheduled(event, env, ctx),
};
