import { negSnap } from "./worker.js";

// Vila Real Online — interface para agentes (30 nov 2026): API pública só de leitura, servidor MCP, agente A2A,
// pesquisa para agentes (/.well-known/search) e documentos de descoberta (api-catalog, server card, agent card,
// agent skills, ai-catalog, poppy, auth.md). Só dados públicos já publicados no site (publicado=1, exemplo=0).
const SITE = "https://vilareal.online";
const VERSAO = "1.0.0";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id, a2a-version",
};
const J = (o, status = 200, extra = {}) =>
  new Response(JSON.stringify(o, null, 1), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=120",
      ...CORS,
      ...extra,
    },
  });
const MD = (t, status = 200, extra = {}) =>
  new Response(t, {
    status,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=120",
      ...CORS,
      ...extra,
    },
  });
const lisboa = (d = 0) =>
  new Date(Date.now() + d * 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Lisbon" });
const escala = () => {
  const h =
    +new Date().toLocaleString("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", hourCycle: "h23" }) %
    24;
  return h < 9 ? lisboa(-1) : lisboa();
};
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const STOP = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "a",
  "o",
  "as",
  "os",
  "e",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "para",
  "por",
  "um",
  "uma",
  "com",
  "ao",
  "que",
  "onde",
  "fica",
  "qual",
  "quais",
  "quando",
  "como",
  "ha",
  "vila",
  "real",
  "hoje",
  "aberto",
  "aberta",
  "abertos",
  "abertas",
  "agora",
  "perto",
  "esta",
  "este",
  "proximo",
  "proxima",
  "the",
  "in",
  "of",
  "is",
  "what",
  "where",
  "today",
]);
const toks = (q) =>
  norm(q)
    .split(/[^a-z0-9]+/)
    .filter((x) => x.length > 1 && !STOP.has(x));
const temTudo = (h, t) =>
  t.every((x) => h.includes(x) || (x.length > 3 && x.endsWith("s") && h.includes(x.slice(0, -1))));
const PUB = "publicado=1 AND exemplo=0";
const CATS = [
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
const GRUPOS = [
  "emergencia",
  "seguranca",
  "avarias",
  "saude",
  "loja",
  "servicos",
  "municipio",
  "transportes",
  "taxis",
  "juntas",
];
const data = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) ? s : null);
async function linhas(env, sql, ...p) {
  return (
    (
      await env.DB.prepare(sql)
        .bind(...p)
        .all()
    ).results || []
  );
}
let negCache = null,
  negEm = 0;
async function todosNeg(env) {
  if (negCache && Date.now() - negEm < 120000) return negCache;
  negCache = (await negSnap(env)).map((b) => ({
    slug: b.slug,
    nome: b.nome,
    categoria: b.categoria,
    freguesia: b.freguesia,
    morada: b.morada,
    telefone: b.telefone,
    site: b.site,
    horario: b.horario,
    descricao: b.descricao,
    verificado: b.verificado,
    verificado_em: b.verificado_em,
    fonte_url: b.fonte_url,
  }));
  negEm = Date.now();
  return negCache;
}
const safeJ = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
};
const evOut = (e) => ({
  titulo: e.titulo,
  inicio: e.inicio,
  fim: e.fim || null,
  hora: e.hora || null,
  horario_semanal: e.horario ? safeJ(e.horario) : null,
  local: e.local || null,
  preco: e.preco || null,
  categoria: e.categoria || null,
  descricao: e.descricao || null,
  url: `${SITE}/agenda/${e.slug}`,
  fonte: e.fonte_url || null,
  fonte_nome: e.fonte_nome || null,
  bilhetes: e.bilhetes || null,
  confirmado_em: e.verificado_em || null,
});
async function dFarmacia(env) {
  const d = escala();
  const r = await env.DB.prepare(
    "SELECT nome, morada, telefone, ate, fonte_url, data FROM farmacias_servico WHERE data=?1 ORDER BY id DESC LIMIT 1",
  )
    .bind(d)
    .first();
  const base = {
    linha_das_farmacias: "1400",
    emergencia: "112",
    nota: "A escala vale das 9h00 às 9h00 do dia seguinte (hora de Lisboa). Ligue antes de ir de noite.",
    pagina: `${SITE}/util/farmacias`,
  };
  return r
    ? {
        ...base,
        escala_desde: `${r.data} 09:00`,
        nome: r.nome,
        morada: r.morada,
        telefone: r.telefone,
        ate: r.ate,
        fonte: r.fonte_url,
      }
    : { ...base, nome: null, aviso: "A escala de hoje ainda não está publicada: ligue 1400." };
}
async function dEventos(env, o = {}) {
  const de = data(o.de) || lisboa(),
    ate = data(o.ate) || lisboa(30),
    lim = Math.max(1, Math.min(100, parseInt(o.limite) || 30));
  let rows = await linhas(
    env,
    `SELECT * FROM eventos WHERE ${PUB} AND COALESCE(fim,inicio)>=?1 AND inicio<=?2 ORDER BY inicio, hora LIMIT 500`,
    de,
    ate,
  );
  if (o.categoria) rows = rows.filter((e) => norm(e.categoria) === norm(o.categoria));
  const t = toks(o.texto || "");
  if (t.length)
    rows = rows.filter((e) =>
      temTudo(norm([e.titulo, e.local, e.descricao, e.categoria, e.preco].join(" ")), t),
    );
  return { de, ate, total: rows.length, eventos: rows.slice(0, lim).map(evOut), pagina: `${SITE}/agenda` };
}
async function dAvisos(env) {
  const rows = await linhas(
    env,
    `SELECT tipo, titulo, quando, inicio, fim, local, fonte_url, verificado_em FROM avisos WHERE ${PUB} AND (fim IS NULL OR fim>=?1) ORDER BY inicio`,
    lisboa(),
  );
  return {
    total: rows.length,
    avisos: rows.map((a) => ({
      tipo: a.tipo,
      nivel:
        /^(agua|estrada|obras)$/.test(a.tipo) || /ipma\.pt/.test(a.fonte_url || "") ? "alerta" : "informacao",
      titulo: a.titulo,
      quando: a.quando,
      inicio: a.inicio,
      fim: a.fim,
      local: a.local,
      fonte: a.fonte_url,
      confirmado_na_fonte_utc: a.verificado_em,
    })),
    pagina: `${SITE}/util/avisos`,
  };
}
async function dContactos(env, grupo) {
  const rows = await linhas(
    env,
    "SELECT grupo, nome, descricao, telefone, morada, horario, site, fonte_url, verificado_em FROM contactos WHERE publicado=1 ORDER BY ordem, nome",
  );
  const g = norm(grupo || ""),
    f = g ? rows.filter((c) => norm(c.grupo) === g) : rows;
  return {
    grupos: [...new Set(rows.map((c) => c.grupo))],
    total: f.length,
    contactos: f.map((c) => ({
      grupo: c.grupo,
      nome: c.nome,
      descricao: c.descricao,
      telefone: c.telefone,
      morada: c.morada,
      horario: c.horario,
      site: c.site,
      fonte: c.fonte_url,
      verificado_em: c.verificado_em,
    })),
    pagina: `${SITE}/util/contactos`,
  };
}
const pontos = (b) =>
  (b.verificado == 1 ? 8 : 0) +
  (b.telefone ? 4 : 0) +
  (b.morada ? 2 : 0) +
  (b.horario ? 2 : 0) +
  (b.site ? 1 : 0);
async function dNegocios(env, o = {}) {
  const t = toks(o.texto || ""),
    lim = Math.max(1, Math.min(50, parseInt(o.limite) || 20));
  let rows = await todosNeg(env);
  if (o.categoria) rows = rows.filter((b) => norm(b.categoria) === norm(o.categoria));
  if (t.length)
    rows = rows.filter((b) =>
      temTudo(norm([b.nome, b.categoria, b.descricao, b.morada, b.freguesia].join(" ")), t),
    );
  rows = rows
    .slice()
    .sort((a, b) => pontos(b) - pontos(a) || String(a.nome).localeCompare(String(b.nome), "pt"));
  return {
    total: rows.length,
    negocios: rows.slice(0, lim).map((b) => ({
      nome: b.nome,
      categoria: b.categoria,
      tipo:
        String(b.descricao || "")
          .split(/[.·]/)[0]
          .trim() || null,
      freguesia: b.freguesia || null,
      morada: b.morada || null,
      telefone: b.telefone || null,
      site: b.site || null,
      horario_semanal: b.horario ? safeJ(b.horario) : null,
      confirmado_pelo_site: b.verificado == 1,
      verificado_em: b.verificado_em || null,
      fonte: b.fonte_url || null,
      url: `${SITE}/negocios/${b.slug}`,
    })),
    nota: "Fichas sem confirmação vêm do OpenStreetMap: confirme antes de se deslocar.",
  };
}
async function procurar(env, q) {
  const t = toks(q),
    quer = (re) => re.test(norm(q));
  const [ev, ng, ct, av] = await Promise.all([
    dEventos(env, { texto: q, ate: lisboa(730), limite: 10 }),
    dNegocios(env, { texto: q, limite: 10 }),
    dContactos(env),
    dAvisos(env),
  ]);
  const fa = quer(/farm|medicament|1400/) ? await dFarmacia(env) : null;
  const cts = t.length
    ? ct.contactos
        .filter((c) => temTudo(norm([c.nome, c.descricao, c.grupo, c.morada].join(" ")), t))
        .slice(0, 10)
    : [];
  const avs = quer(/aviso|corte|agua|estrada|obra|transito/)
    ? av.avisos
    : av.avisos.filter((a) => t.length && temTudo(norm(a.titulo + " " + (a.quando || "")), t));
  return {
    pesquisa: q,
    farmacia_de_servico: fa,
    eventos: t.length ? ev.eventos : [],
    total_eventos: t.length ? ev.total : 0,
    negocios: t.length ? ng.negocios : [],
    total_negocios: t.length ? ng.total : 0,
    contactos: cts,
    avisos: avs,
    pagina: `${SITE}/pesquisa?q=${encodeURIComponent(q)}`,
  };
}
function mdProcura(r) {
  const L = [
    `# Search results for: "${String(r.pesquisa).replace(/"/g, "'")}"`,
    "",
    `Resultados do Vila Real Online (Vila Real, Trás-os-Montes, Portugal). Cada item tem a ligação para a página e para a fonte. Página completa: ${r.pagina}`,
    "",
  ];
  if (r.farmacia_de_servico) {
    const f = r.farmacia_de_servico;
    L.push(
      "## Farmácia de serviço",
      f.nome
        ? `- **${f.nome}**, ${f.morada || ""}. Telefone ${f.telefone || "—"}. ${f.ate || ""}. Fonte: ${f.fonte || ""}`
        : `- ${f.aviso}`,
      "",
    );
  }
  if (r.avisos.length) {
    L.push("## Avisos");
    for (const a of r.avisos)
      L.push(`- **${a.titulo}** (${a.nivel}) — ${a.quando || ""}. Fonte: ${a.fonte || ""}`);
    L.push("");
  }
  if (r.contactos.length) {
    L.push("## Contactos úteis");
    for (const c of r.contactos)
      L.push(
        `- **${c.nome}**${c.telefone ? ": " + c.telefone : ""}${c.morada ? ", " + c.morada : ""}. Fonte: ${c.fonte || ""}`,
      );
    L.push("");
  }
  if (r.eventos.length) {
    L.push(`## Agenda (${r.total_eventos})`);
    for (const e of r.eventos)
      L.push(
        `- [${e.titulo}](${e.url}) — ${e.inicio}${e.fim && e.fim !== e.inicio ? " a " + e.fim : ""}${e.hora ? ", " + e.hora : ""}${e.local ? ", " + e.local : ""}${e.preco ? ", " + e.preco : ""}`,
      );
    L.push("");
  }
  if (r.negocios.length) {
    L.push(`## Negócios (${r.total_negocios})`);
    for (const b of r.negocios)
      L.push(
        `- [${b.nome}](${b.url}) — ${[b.tipo, b.morada, b.telefone].filter(Boolean).join(", ")}${b.confirmado_pelo_site ? "" : " (por confirmar)"}`,
      );
    L.push("");
  }
  if (
    !r.farmacia_de_servico &&
    !r.avisos.length &&
    !r.contactos.length &&
    !r.eventos.length &&
    !r.negocios.length
  )
    L.push(
      "Sem resultados. Experimente outra palavra (por exemplo: farmácia, concerto, hospital, restaurante).",
      "",
    );
  L.push("Em caso de emergência ligue 112. Farmácia de serviço: linha 1400.");
  return L.join("\n") + "\n";
}
const INSTR =
  "Dados locais verificados de Vila Real (cidade e concelho de Trás-os-Montes e Alto Douro, Portugal; não confundir com Vila Real de Santo António). Cada resultado traz a fonte e a data de confirmação: cite-as. A farmácia de serviço vale das 9h às 9h. Em emergência, 112.";
const RO = { readOnlyHint: true, openWorldHint: false };
const TOOLS = [
  {
    name: "farmacia_de_servico",
    title: "Farmácia de serviço agora",
    description:
      "Farmácia de serviço em Vila Real neste momento (escala das 9h às 9h), com morada, telefone e fonte.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: RO,
  },
  {
    name: "agenda",
    title: "Agenda de Vila Real",
    description:
      "Eventos em Vila Real entre duas datas (concertos, teatro, feiras, exposições, desporto), com hora, local, preço e fonte.",
    inputSchema: {
      type: "object",
      properties: {
        de: { type: "string", description: "Data inicial AAAA-MM-DD (por omissão, hoje)" },
        ate: { type: "string", description: "Data final AAAA-MM-DD (por omissão, daqui a 30 dias)" },
        categoria: { type: "string", enum: CATS },
        texto: { type: "string", description: "Palavras a procurar no título, local ou descrição" },
        limite: { type: "integer", minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
    annotations: RO,
  },
  {
    name: "avisos_ativos",
    title: "Avisos ativos",
    description:
      "Cortes de água, estradas, obras e outros avisos ativos em Vila Real, com nível (alerta ou informação) e fonte oficial.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: RO,
  },
  {
    name: "contactos_uteis",
    title: "Contactos úteis",
    description:
      "Telefones e moradas úteis de Vila Real (emergência, saúde, avarias, serviços públicos, município, transportes, juntas de freguesia), com fonte.",
    inputSchema: {
      type: "object",
      properties: { grupo: { type: "string", enum: GRUPOS } },
      additionalProperties: false,
    },
    annotations: RO,
  },
  {
    name: "procurar_negocios",
    title: "Procurar negócios",
    description:
      "Procura no diretório de negócios do concelho de Vila Real (restaurantes, lojas, saúde, serviços…). Indica se a ficha está confirmada.",
    inputSchema: {
      type: "object",
      properties: {
        texto: { type: "string" },
        categoria: {
          type: "string",
          enum: [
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
          ],
        },
        limite: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
    annotations: RO,
  },
  {
    name: "procurar",
    title: "Procurar em todo o site",
    description: "Pesquisa em todo o Vila Real Online: farmácia, avisos, contactos, agenda e negócios.",
    inputSchema: {
      type: "object",
      properties: { q: { type: "string", description: "O que procurar" } },
      required: ["q"],
      additionalProperties: false,
    },
    annotations: RO,
  },
];
async function chamar(env, n, a) {
  a = a && typeof a === "object" ? a : {};
  if (n === "farmacia_de_servico") return dFarmacia(env);
  if (n === "agenda") return dEventos(env, a);
  if (n === "avisos_ativos") return dAvisos(env);
  if (n === "contactos_uteis") return dContactos(env, a.grupo);
  if (n === "procurar_negocios") return dNegocios(env, a);
  if (n === "procurar") return procurar(env, String(a.q || "").slice(0, 120));
  return null;
}
const PV = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const PV_NOVA = "2026-07-28";
const PV_TODAS = [PV_NOVA, ...PV];
const sinfo = () => ({
  name: "vila-real-online",
  title: "Vila Real Online",
  version: VERSAO,
  websiteUrl: SITE,
});
const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const er = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
async function mcp(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST")
    return new Response(
      "Este servidor MCP usa POST (Streamable HTTP, respostas JSON). Descrição: " +
        SITE +
        "/.well-known/mcp/server-card.json\n",
      {
        status: 405,
        headers: { allow: "POST, OPTIONS", "content-type": "text/plain; charset=utf-8", ...CORS },
      },
    );
  if (+(req.headers.get("content-length") || 0) > 100000)
    return J(er(null, -32600, "Pedido demasiado grande"), 413);
  let msg;
  try {
    msg = await req.json();
  } catch {
    return J(er(null, -32700, "Parse error"), 400);
  }
  const hv = req.headers.get("mcp-protocol-version");
  if (hv && !PV_TODAS.includes(hv))
    return J(
      {
        jsonrpc: "2.0",
        id: msg && !Array.isArray(msg) && msg.id !== undefined ? msg.id : null,
        error: {
          code: -32022,
          message: "Unsupported protocol version",
          data: { supported: PV_TODAS, requested: hv },
        },
      },
      400,
    );
  const nova =
    hv === PV_NOVA ||
    !!(
      msg &&
      msg.params &&
      msg.params._meta &&
      msg.params._meta["io.modelcontextprotocol/protocolVersion"] === PV_NOVA
    );
  const um0 = async (m) => {
    if (!m || m.jsonrpc !== "2.0" || typeof m.method !== "string")
      return m && m.id !== undefined ? er(m.id, -32600, "Invalid Request") : null;
    const id = m.id;
    if (id === undefined || id === null) return null;
    switch (m.method) {
      case "server/discover":
        return ok(id, {
          supportedVersions: PV_TODAS,
          capabilities: { tools: { listChanged: false } },
          serverInfo: sinfo(),
          instructions: INSTR,
        });
      case "initialize": {
        const pv = m.params && PV.includes(m.params.protocolVersion) ? m.params.protocolVersion : PV[0];
        return ok(id, {
          protocolVersion: pv,
          capabilities: { tools: { listChanged: false } },
          serverInfo: {
            name: "vila-real-online",
            title: "Vila Real Online",
            version: VERSAO,
            websiteUrl: SITE,
          },
          instructions: INSTR,
        });
      }
      case "ping":
        return ok(id, {});
      case "tools/list":
        return ok(id, { tools: TOOLS });
      case "resources/list":
        return ok(id, { resources: [] });
      case "prompts/list":
        return ok(id, { prompts: [] });
      case "tools/call": {
        const n = m.params && m.params.name;
        if (!TOOLS.some((t) => t.name === n))
          return er(id, -32602, "Ferramenta desconhecida: " + String(n).slice(0, 60));
        try {
          const r = await chamar(env, n, m.params.arguments);
          return ok(id, {
            content: [{ type: "text", text: JSON.stringify(r) }],
            structuredContent: r,
            isError: false,
          });
        } catch (e) {
          console.error("mcp", e && e.message);
          return ok(id, {
            content: [
              { type: "text", text: "Não foi possível ler os dados. Tente de novo dentro de instantes." },
            ],
            isError: true,
          });
        }
      }
      default:
        return er(id, -32601, "Method not found");
    }
  };
  const um = async (m) => {
    const r = await um0(m);
    if (nova && r && r.result) {
      r.result.resultType = "complete";
      r.result._meta = { ...(r.result._meta || {}), "io.modelcontextprotocol/serverInfo": sinfo() };
      if (m.method === "tools/list") {
        r.result.ttlMs = 3600000;
        r.result.cacheScope = "public";
      }
    }
    return r;
  };
  if (Array.isArray(msg)) {
    const rs = (await Promise.all(msg.slice(0, 20).map(um))).filter(Boolean);
    return rs.length
      ? J(rs, 200, { "cache-control": "no-store" })
      : new Response(null, { status: 202, headers: CORS });
  }
  const r = await um(msg);
  return r ? J(r, 200, { "cache-control": "no-store" }) : new Response(null, { status: 202, headers: CORS });
}
async function a2a(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST")
    return new Response(
      "Agente A2A (JSON-RPC por POST). Cartão: " + SITE + "/.well-known/agent-card.json\n",
      {
        status: 405,
        headers: { allow: "POST, OPTIONS", "content-type": "text/plain; charset=utf-8", ...CORS },
      },
    );
  let m;
  try {
    m = await req.json();
  } catch {
    return J(er(null, -32700, "Parse error"), 400);
  }
  if (!m || m.jsonrpc !== "2.0" || typeof m.method !== "string")
    return J(er(m && m.id !== undefined ? m.id : null, -32600, "Invalid Request"));
  const id = m.id === undefined ? null : m.id;
  if (m.method === "message/send" || m.method === "SendMessage") {
    const msg = (m.params && m.params.message) || {};
    const texto = (msg.parts || [])
      .map((x) => (x && typeof x.text === "string" ? x.text : ""))
      .join(" ")
      .trim()
      .slice(0, 300);
    if (!texto) return J(er(id, -32602, "Envie uma mensagem com texto."));
    let r;
    try {
      r = mdProcura(await procurar(env, texto));
    } catch (e) {
      return J(er(id, -32603, "Erro ao ler os dados"));
    }
    const ctx = msg.contextId || crypto.randomUUID(),
      mid = crypto.randomUUID();
    if (m.method === "SendMessage")
      return J(
        ok(id, {
          message: {
            messageId: mid,
            contextId: ctx,
            role: "ROLE_AGENT",
            parts: [{ text: r, mediaType: "text/markdown" }],
          },
        }),
        200,
        { "cache-control": "no-store" },
      );
    return J(
      ok(id, {
        kind: "message",
        messageId: mid,
        contextId: ctx,
        role: "agent",
        parts: [{ kind: "text", text: r }],
      }),
      200,
      { "cache-control": "no-store" },
    );
  }
  if (/^(tasks\/(get|cancel)|GetTask|CancelTask)$/.test(m.method)) return J(er(id, -32001, "Task not found"));
  return J(er(id, -32601, "Method not found"));
}
const SKILL_MD = `---
name: vila-real-online
description: Informação local verificada de Vila Real (cidade e concelho de Trás-os-Montes e Alto Douro, Portugal) — farmácia de serviço, agenda de eventos, avisos (cortes de água, estradas, obras), contactos úteis e diretório de negócios. Use para perguntas sobre Vila Real; não confundir com Vila Real de Santo António.
---

# Vila Real Online

Guia local independente de Vila Real: ${SITE}. Cada informação publicada tem fonte oficial e data de confirmação.

## Como obter os dados
- **MCP (recomendado):** servidor em \`${SITE}/mcp\` (Streamable HTTP, sem autenticação, só leitura). Ferramentas: \`farmacia_de_servico\`, \`agenda\`, \`avisos_ativos\`, \`contactos_uteis\`, \`procurar_negocios\`, \`procurar\`.
- **API REST (JSON, sem autenticação):** \`${SITE}/api/v1/\` — \`farmacia-de-servico\`, \`eventos?de=AAAA-MM-DD&ate=AAAA-MM-DD&categoria=&texto=\`, \`avisos\`, \`contactos?grupo=\`, \`negocios?texto=&categoria=\`, \`procurar?q=\`. Especificação OpenAPI: \`${SITE}/api/v1/openapi.json\`.
- **Pesquisa em Markdown:** \`${SITE}/.well-known/search?q=<termo>\`.
- **Qualquer página em Markdown:** pedido com \`Accept: text/markdown\`.
- **Agente A2A:** \`${SITE}/a2a\` (JSON-RPC, \`message/send\`).

## Regras ao responder
1. Cite a fonte (\`fonte\`) e a data de confirmação de cada dado; dê a ligação para a página do site (\`url\`).
2. A farmácia de serviço vale das 9h00 às 9h00 do dia seguinte (hora de Lisboa). Sugira ligar antes de ir de noite; a linha 1400 indica a farmácia aberta.
3. Em emergência, diga sempre para ligar 112. Para dúvidas de saúde não urgentes, SNS 24: 808 24 24 24.
4. Negócios com \`confirmado_pelo_site: false\` vêm do OpenStreetMap: diga que estão por confirmar.
5. Horários e preços podem mudar: recomende confirmar junto da entidade.
`;
let skillDig = null;
async function digest(t) {
  if (skillDig) return skillDig;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
  skillDig = "sha256:" + [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
  return skillDig;
}
const SERVER_CARD = {
  $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
  version: "1.0",
  protocolVersion: PV_NOVA,
  supportedProtocolVersions: PV_TODAS,
  serverInfo: { name: "vila-real-online", title: "Vila Real Online", version: VERSAO, websiteUrl: SITE },
  description:
    "Dados locais verificados de Vila Real (Portugal): farmácia de serviço, agenda, avisos, contactos úteis e negócios. Só leitura, sem autenticação.",
  documentationUrl: `${SITE}/api`,
  iconUrl: `${SITE}/assets/icon-180.png`,
  transport: { type: "streamable-http", endpoint: `${SITE}/mcp` },
  endpoint: `${SITE}/mcp`,
  capabilities: { tools: { listChanged: false } },
  authentication: { required: false, schemes: [] },
  instructions: INSTR,
  tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description })),
};
const AGENT_CARD = {
  name: "Vila Real Online",
  description:
    "Agente de pesquisa do Vila Real Online: responde em Markdown com a farmácia de serviço, avisos, contactos, agenda e negócios de Vila Real (Portugal), sempre com fonte.",
  version: VERSAO,
  protocolVersion: "0.3.0",
  url: `${SITE}/a2a`,
  preferredTransport: "JSONRPC",
  supportedInterfaces: [{ url: `${SITE}/a2a`, protocolBinding: "JSONRPC", protocolVersion: "0.3" }],
  additionalInterfaces: [{ url: `${SITE}/a2a`, transport: "JSONRPC" }],
  provider: { organization: "Vila Real Online", url: SITE },
  documentationUrl: `${SITE}/api`,
  iconUrl: `${SITE}/assets/icon-180.png`,
  capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
  defaultInputModes: ["text/plain"],
  defaultOutputModes: ["text/markdown"],
  skills: [
    {
      id: "procurar-vila-real",
      name: "Procurar em Vila Real",
      description: "Procura farmácia de serviço, avisos, contactos úteis, eventos e negócios em Vila Real.",
      tags: ["vila real", "portugal", "guia local", "agenda", "farmácia"],
      examples: [
        "Qual é a farmácia de serviço hoje?",
        "Concertos em dezembro",
        "Contacto das urgências do hospital",
      ],
      inputModes: ["text/plain"],
      outputModes: ["text/markdown"],
    },
    {
      id: "farmacia-de-servico",
      name: "Farmácia de serviço",
      description: "Diz qual é a farmácia de serviço agora em Vila Real, com telefone e morada.",
      tags: ["farmácia", "saúde"],
      examples: ["farmácia de serviço"],
    },
  ],
};
const API_CATALOG = {
  linkset: [
    {
      anchor: `${SITE}/api/v1`,
      "service-desc": [{ href: `${SITE}/api/v1/openapi.json`, type: "application/openapi+json" }],
      "service-doc": [{ href: `${SITE}/api`, type: "text/markdown" }],
      status: [{ href: `${SITE}/api/v1/estado`, type: "application/json" }],
    },
    {
      anchor: `${SITE}/mcp`,
      "service-desc": [{ href: `${SITE}/.well-known/mcp/server-card.json`, type: "application/json" }],
      "service-doc": [{ href: `${SITE}/api`, type: "text/markdown" }],
    },
    {
      anchor: `${SITE}/a2a`,
      "service-desc": [{ href: `${SITE}/.well-known/agent-card.json`, type: "application/json" }],
      "service-doc": [{ href: `${SITE}/api`, type: "text/markdown" }],
    },
  ],
};
const op = (d, params = []) => ({
  get: {
    summary: d,
    parameters: params,
    responses: {
      200: { description: "OK", content: { "application/json": { schema: { type: "object" } } } },
    },
  },
});
const qp = (name, description, schema = { type: "string" }) => ({
  name,
  in: "query",
  required: false,
  description,
  schema,
});
const OPENAPI = {
  openapi: "3.1.0",
  info: {
    title: "Vila Real Online — API pública",
    version: VERSAO,
    description:
      "Dados locais verificados de Vila Real (Portugal), só leitura e sem autenticação. Cada item traz a fonte e a data de confirmação.",
    contact: { name: "Vila Real Online", url: `${SITE}/sobre`, email: "contacto@vilareal.online" },
  },
  servers: [{ url: `${SITE}/api/v1` }],
  paths: {
    "/farmacia-de-servico": op("Farmácia de serviço agora (escala das 9h às 9h)"),
    "/eventos": op("Agenda de eventos", [
      qp("de", "Data inicial AAAA-MM-DD"),
      qp("ate", "Data final AAAA-MM-DD"),
      qp("categoria", "Categoria", { type: "string", enum: CATS }),
      qp("texto", "Palavras a procurar"),
      qp("limite", "Máximo de resultados (1 a 100)", { type: "integer" }),
    ]),
    "/avisos": op("Avisos ativos (cortes de água, estradas, obras e outros)"),
    "/contactos": op("Contactos úteis", [qp("grupo", "Grupo", { type: "string", enum: GRUPOS })]),
    "/negocios": op("Diretório de negócios", [
      qp("texto", "Palavras a procurar"),
      qp("categoria", "Categoria"),
      qp("limite", "Máximo de resultados (1 a 50)", { type: "integer" }),
    ]),
    "/procurar": op("Pesquisa em todo o site", [qp("q", "O que procurar")]),
    "/estado": op("Estado do serviço"),
  },
};
const API_DOC = `# Vila Real Online para agentes e programadores

Dados públicos e verificados de Vila Real (Portugal), só leitura e sem autenticação. Use-os citando a fonte de cada item e a ligação para ${SITE}.

## API REST (JSON)
Base: \`${SITE}/api/v1\` · Especificação: [openapi.json](${SITE}/api/v1/openapi.json) · Estado: [estado](${SITE}/api/v1/estado)
- \`GET /farmacia-de-servico\`
- \`GET /eventos?de=AAAA-MM-DD&ate=AAAA-MM-DD&categoria=&texto=&limite=\`
- \`GET /avisos\`
- \`GET /contactos?grupo=\` (${GRUPOS.join(", ")})
- \`GET /negocios?texto=&categoria=&limite=\`
- \`GET /procurar?q=\`

## MCP
Servidor em \`${SITE}/mcp\` (Streamable HTTP, respostas JSON, sem sessão nem autenticação). Cartão: [server-card.json](${SITE}/.well-known/mcp/server-card.json). Ferramentas: ${TOOLS.map((t) => "`" + t.name + "`").join(", ")}.

## A2A
Agente em \`${SITE}/a2a\` (JSON-RPC, \`message/send\`). Cartão: [agent-card.json](${SITE}/.well-known/agent-card.json).

## Outros
- Pesquisa em Markdown: \`${SITE}/.well-known/search?q=<termo>\`
- Qualquer página em Markdown com \`Accept: text/markdown\`
- [Catálogo de APIs](${SITE}/.well-known/api-catalog) · [Agent Skills](${SITE}/.well-known/agent-skills/index.json) · [ai-catalog](${SITE}/.well-known/ai-catalog.json) · [llms.txt](${SITE}/llms.txt)
- Calendário: [agenda.ics](${SITE}/agenda.ics)

Contacto: contacto@vilareal.online. Os dados mudam todos os dias; confirme horários e preços junto das entidades.
`;
const AUTH_MD = `# Vila Real Online auth.md

O Vila Real Online não exige autenticação nem registo de agentes. Todos os recursos para agentes são públicos e só de leitura:

- API REST: ${SITE}/api/v1 (OpenAPI em ${SITE}/api/v1/openapi.json)
- Servidor MCP: ${SITE}/mcp
- Agente A2A: ${SITE}/a2a
- Pesquisa: ${SITE}/.well-known/search?q=<termo>

Não há credenciais, chaves de API nem tokens a pedir. Não existe endpoint de registo. Use os dados citando a fonte de cada item. Contacto: contacto@vilareal.online.
`;
const POPPY = {
  protocol_version: "0.1",
  organization: { name: "Vila Real Online", domain: "vilareal.online" },
  web: {},
};
const AI_CATALOG = {
  specVersion: "1.0",
  host: { displayName: "Vila Real Online", identifier: "did:web:vilareal.online", url: SITE },
  entries: [
    {
      identifier: "urn:air:vilareal.online:server:vila-real-online",
      displayName: "Vila Real Online — servidor MCP",
      description: "Farmácia de serviço, agenda, avisos, contactos e negócios de Vila Real (Portugal).",
      type: "application/mcp-server-card+json",
      url: `${SITE}/.well-known/mcp/server-card.json`,
      representativeQueries: [
        "qual é a farmácia de serviço hoje em Vila Real",
        "concertos em Vila Real este fim de semana",
        "há cortes de água em Vila Real",
        "telefone das urgências do hospital de Vila Real",
      ],
    },
    {
      identifier: "urn:air:vilareal.online:agent:vila-real-online",
      displayName: "Vila Real Online — agente A2A",
      description: "Agente de pesquisa sobre Vila Real, com respostas em Markdown e fontes.",
      type: "application/a2a-agent-card+json",
      url: `${SITE}/.well-known/agent-card.json`,
      representativeQueries: [
        "o que fazer em Vila Real",
        "farmácia aberta agora em Vila Real",
        "restaurantes em Vila Real",
      ],
    },
    {
      identifier: "urn:air:vilareal.online:api:publica",
      displayName: "Vila Real Online — API pública",
      description: "API REST só de leitura com os dados do site.",
      type: "application/openapi+json",
      url: `${SITE}/api/v1/openapi.json`,
      representativeQueries: ["agenda de Vila Real em JSON", "lista de contactos úteis de Vila Real"],
    },
    {
      identifier: "urn:air:vilareal.online:skill:vila-real-online",
      displayName: "Vila Real Online — Agent Skill",
      description: "Instruções para usar os dados do Vila Real Online.",
      type: "text/markdown",
      url: `${SITE}/.well-known/agent-skills/vila-real-online/SKILL.md`,
      representativeQueries: ["como obter dados de Vila Real", "guia local de Vila Real Portugal"],
    },
  ],
};
const WEBMCP_JS = `(function(){var mc=document.modelContext||navigator.modelContext;if(!mc||typeof mc.registerTool!=="function")return;var ac=new AbortController();var reg=function(t){try{var r=mc.registerTool(t,{signal:ac.signal});if(r&&r.catch)r.catch(function(){})}catch(e){}};var txt=function(u){return fetch(u,{headers:{accept:"text/markdown, application/json"}}).then(function(r){return r.text()}).then(function(t){return{content:[{type:"text",text:t}]}})};
reg({name:"pesquisar_vila_real",description:"Pesquisa no Vila Real Online: farmácia de serviço, avisos, contactos, agenda e negócios de Vila Real (Portugal). Devolve Markdown com fontes.",inputSchema:{type:"object",properties:{q:{type:"string",description:"O que procurar, por exemplo farmácia, concerto ou dentista"}},required:["q"]},execute:function(a){return txt("/.well-known/search?q="+encodeURIComponent((a&&a.q)||""))}});
reg({name:"farmacia_de_servico",description:"Farmácia de serviço agora em Vila Real (escala das 9h às 9h), com telefone e morada.",inputSchema:{type:"object",properties:{}},execute:function(){return txt("/api/v1/farmacia-de-servico")}});
reg({name:"agenda_vila_real",description:"Eventos em Vila Real entre duas datas, com hora, local, preço e fonte.",inputSchema:{type:"object",properties:{de:{type:"string",description:"AAAA-MM-DD"},ate:{type:"string",description:"AAAA-MM-DD"},texto:{type:"string"}}},execute:function(a){a=a||{};var q=new URLSearchParams();["de","ate","texto"].forEach(function(k){if(a[k])q.set(k,a[k])});return txt("/api/v1/eventos?"+q.toString())}});
addEventListener("pagehide",function(){ac.abort()})})();`;
async function agentes(req, env, ctx, url) {
  const p = url.pathname;
  if (
    !/^\/(api(\/|$)|mcp$|a2a$|auth\.md$|\.well-known\/(api-catalog|mcp|mcp\.json|agent-card\.json|agent-skills|ai-catalog\.json|search|poppy\.json)|assets\/webmcp\.js$)/.test(
      p,
    )
  )
    return null;
  if (p === "/mcp") return mcp(req, env);
  if (p === "/a2a") return a2a(req, env);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET" && req.method !== "HEAD")
    return new Response("Método não permitido", {
      status: 405,
      headers: { allow: "GET, HEAD, OPTIONS", ...CORS },
    });
  const o = Object.fromEntries(url.searchParams);
  try {
    if (p === "/api" || p === "/api/") return MD(API_DOC);
    if (p === "/api/v1" || p === "/api/v1/")
      return J({
        nome: "Vila Real Online — API pública",
        versao: VERSAO,
        documentacao: `${SITE}/api`,
        openapi: `${SITE}/api/v1/openapi.json`,
        recursos: Object.keys(OPENAPI.paths).map((x) => `${SITE}/api/v1${x}`),
      });
    if (p === "/api/v1/openapi.json")
      return J(OPENAPI, 200, { "content-type": "application/openapi+json; charset=utf-8" });
    if (p === "/api/v1/estado") {
      let okDb = false;
      try {
        okDb = !!(await env.DB.prepare("SELECT 1 AS x").first());
      } catch {}
      return J(
        { estado: okDb ? "ok" : "degradado", base_de_dados: okDb, hora_utc: new Date().toISOString() },
        okDb ? 200 : 503,
        { "cache-control": "no-store" },
      );
    }
    if (p === "/api/v1/farmacia-de-servico") return J(await dFarmacia(env));
    if (p === "/api/v1/eventos") return J(await dEventos(env, o));
    if (p === "/api/v1/avisos") return J(await dAvisos(env));
    if (p === "/api/v1/contactos") return J(await dContactos(env, o.grupo));
    if (p === "/api/v1/negocios") return J(await dNegocios(env, o));
    if (p === "/api/v1/procurar") {
      const q = String(o.q || "")
        .trim()
        .slice(0, 120);
      if (!q) return J({ erro: "Indique o parâmetro q." }, 400);
      return J(await procurar(env, q));
    }
    if (p === "/.well-known/search") {
      const q = String(o.q || "")
        .trim()
        .slice(0, 120);
      if (!q)
        return MD(
          '# Search results for: ""\n\nIndique o parâmetro q, por exemplo /.well-known/search?q=farmacia\n',
          400,
          { "accept-query": "q" },
        );
      return MD(mdProcura(await procurar(env, q)), 200, { "accept-query": "q", "cache-control": "no-store" });
    }
    if (p === "/.well-known/api-catalog")
      return new Response(JSON.stringify(API_CATALOG, null, 1), {
        headers: {
          "content-type": "application/linkset+json; charset=utf-8",
          "cache-control": "public, max-age=3600",
          ...CORS,
        },
      });
    if (p === "/.well-known/mcp/server-card.json" || p === "/.well-known/mcp.json")
      return J(SERVER_CARD, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/.well-known/mcp/server-cards.json")
      return J([SERVER_CARD], 200, { "cache-control": "public, max-age=3600" });
    if (p === "/.well-known/agent-card.json")
      return J(AGENT_CARD, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/.well-known/agent-skills/index.json")
      return J(
        {
          $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
          skills: [
            {
              name: "vila-real-online",
              type: "skill-md",
              description:
                "Informação local verificada de Vila Real (Portugal): farmácia de serviço, agenda, avisos, contactos úteis e negócios, com as regras para citar as fontes.",
              url: `${SITE}/.well-known/agent-skills/vila-real-online/SKILL.md`,
              digest: await digest(SKILL_MD),
            },
          ],
        },
        200,
        { "cache-control": "public, max-age=3600" },
      );
    if (p === "/.well-known/agent-skills/vila-real-online/SKILL.md")
      return MD(SKILL_MD, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/.well-known/ai-catalog.json")
      return J(AI_CATALOG, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/.well-known/poppy.json") return J(POPPY, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/auth.md") return MD(AUTH_MD, 200, { "cache-control": "public, max-age=3600" });
    if (p === "/assets/webmcp.js")
      return new Response(WEBMCP_JS, {
        headers: {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "public, max-age=86400",
        },
      });
  } catch (e) {
    console.error("agentes", p, e && e.message);
    return J({ erro: "Não foi possível ler os dados. Tente de novo dentro de instantes." }, 503, {
      "retry-after": "30",
      "cache-control": "no-store",
    });
  }
  return J({ erro: "Recurso não encontrado", documentacao: `${SITE}/api` }, 404);
}

export { agentes };
