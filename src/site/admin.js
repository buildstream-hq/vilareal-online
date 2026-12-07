// Área de administração (/admin): sessão, revisão, edição e importação.
import { dataLisboa, dbPrimeira, dbTodas, escHtml, slugify } from "./base.js";
import { icone } from "./icones.js";
import { pagina } from "./layout.js";

var COOKIE_ADMIN = "vr_admin";

var codificador = new TextEncoder();

async function alog(env, req, acao, tabela = null, id = null, antes = null) {
  console.log(
    JSON.stringify({
      admin: acao,
      tabela,
      id,
    }),
  );
  try {
    await env.DB.prepare(
      "INSERT INTO admin_log (acao, tabela, registo_id, ip, pais, ua, antes) VALUES (?1,?2,?3,?4,?5,?6,?7)",
    )
      .bind(
        String(acao).slice(0, 60),
        tabela,
        id,
        req.headers.get("cf-connecting-ip") || null,
        (req.cf && req.cf.country) || null,
        (req.headers.get("user-agent") || "").slice(0, 160),
        antes,
      )
      .run();
  } catch (x) {
    console.error("admin_log", x);
  }
}

async function sGen(env) {
  try {
    return String((await dbPrimeira(env, "SELECT v FROM config WHERE k='sessao_geracao'"))?.v || "1");
  } catch {
    return "1";
  }
}

var sKey = (env) => env.SESSION_KEY || env.ADMIN_PASSWORD;

async function hmac(e, o) {
  let a = await crypto.subtle.importKey(
    "raw",
    codificador.encode(e),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", a, codificador.encode(o)))]
    .map((t) => t.toString(16).padStart(2, "0"))
    .join("");
}

function igualSeguro(e, o) {
  if (e.length !== o.length) return false;
  let a = 0;
  for (let t = 0; t < e.length; t++) a |= e.charCodeAt(t) ^ o.charCodeAt(t);
  return a === 0;
}

async function sessaoAdminValida(e, env) {
  if (!env.ADMIN_PASSWORD) return false;
  let a = (e.headers.get("cookie") || "").split(/;\s*/).find((r) => r.startsWith(COOKIE_ADMIN + "="));
  if (!a) return false;
  let [t, gn, s] = a.slice(COOKIE_ADMIN.length + 1).split(".");
  if (!t || !gn || !s || +t < Date.now() || +t > Date.now() + 864e5) return false;
  if (gn !== (await sGen(env))) return false;
  return igualSeguro(s, await hmac(sKey(env), "admin:" + t + ":" + gn));
}

var respostaAdmin = (e, o = 200, a = {}) =>
  new Response(e, {
    status: o,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
      "x-frame-options": "DENY",
      ...a,
    },
  });

var redirecionar = (e, o = {}) =>
  new Response(null, {
    status: 303,
    headers: {
      location: e,
      "cache-control": "no-store",
      ...o,
    },
  });

var paginaAdmin = (e, o) =>
  respostaAdmin(
    pagina({
      title: e,
      path: "/admin",
      body: `<div style="padding-bottom:40px">${o}</div>`,
      noindex: true,
      bare: true,
    }).replace("<body>", '<body style="padding-bottom:0">'),
  );

var TABELAS_ADMIN = {
  eventos: {
    label: "Eventos",
    cols: [
      "titulo",
      "inicio",
      "fim",
      "hora",
      "local",
      "preco",
      "categoria",
      "descricao",
      "bilhetes",
      "lat",
      "lng",
      "fonte_url",
      "verificado",
      "verificado_em",
      "destaque",
      "publicado",
      "exemplo",
    ],
    show: (e) => `${e.inicio} · ${e.titulo}`,
    slug: (e) => `${e.inicio}-${slugify(e.titulo)}`,
    url: (e) => `/agenda/${e.slug}`,
  },
  negocios: {
    label: "Negócios",
    cols: [
      "nome",
      "categoria",
      "morada",
      "freguesia",
      "telefone",
      "email",
      "site",
      "horario",
      "descricao",
      "novidade",
      "lat",
      "lng",
      "fonte_url",
      "verificado",
      "verificado_em",
      "destaque",
      "publicado",
      "exemplo",
    ],
    show: (e) => `${e.nome} · ${e.categoria || ""}`,
    slug: (e) => slugify(e.nome),
    url: (e) => `/negocios/${e.slug}`,
  },
  avisos: {
    label: "Avisos",
    cols: [
      "tipo",
      "titulo",
      "quando",
      "descricao",
      "inicio",
      "fim",
      "local",
      "lat",
      "lng",
      "fonte_url",
      "verificado",
      "verificado_em",
      "publicado",
      "exemplo",
    ],
    show: (e) => `${e.inicio || ""} · ${e.titulo}`,
  },
  quartos: {
    label: "Quartos",
    cols: [
      "titulo",
      "preco",
      "zona",
      "disponivel",
      "despesas",
      "mobilado",
      "wc_privativo",
      "perto_utad",
      "descricao",
      "contacto_nome",
      "contacto_tel",
      "contacto_email",
      "publicado",
      "exemplo",
    ],
    show: (e) => `${e.preco} € · ${e.titulo}`,
  },
  contactos: {
    label: "Contactos úteis",
    cols: [
      "grupo",
      "nome",
      "descricao",
      "telefone",
      "morada",
      "horario",
      "site",
      "lat",
      "lng",
      "fonte_url",
      "verificado_em",
      "ordem",
      "publicado",
    ],
    show: (e) => `${e.grupo} · ${e.nome}`,
  },
  farmacias_servico: {
    label: "Farmácias de serviço",
    cols: ["data", "nome", "morada", "telefone", "ate", "lat", "lng", "fonte_url", "atualizado_em"],
    show: (e) => `${e.data} · ${e.nome}`,
  },
  edicoes: {
    label: "Edições da newsletter",
    cols: ["data", "titulo", "html", "broadcast_id", "publicado"],
    show: (e) => `${e.data} · ${e.titulo}`,
  },
};

var CAMPOS_TEXTO_LONGO = new Set(["descricao", "html", "horario", "novidade"]);

var CAMPOS_SIM_NAO = new Set([
  "verificado",
  "destaque",
  "publicado",
  "exemplo",
  "despesas",
  "mobilado",
  "wc_privativo",
  "perto_utad",
]);

var CAMPOS_NUMERO = new Set(["lat", "lng", "preco", "ordem"]);

async function rotasAdmin(req, env, url) {
  let t = url.pathname.replace(/\/+$/, "") || "/admin";
  if (req.method === "POST") {
    let r = req.headers.get("origin");
    if (r && r !== url.origin)
      return new Response("Origem inválida", {
        status: 403,
      });
  }
  if (t === "/admin/entrar" && req.method === "POST") {
    let ip = req.headers.get("cf-connecting-ip") || "";
    if (env.RL_LOGIN) {
      let lr = null;
      try {
        lr = await env.RL_LOGIN.limit({
          key: "login:" + ip,
        });
      } catch {}
      if (lr && !lr.success) {
        await alog(env, req, "login_bloqueado");
        return redirecionar("/admin?erro=2");
      }
    }
    let r = await req.formData(),
      n = String(r.get("password") || "").slice(0, 256);
    await new Promise((i) => setTimeout(i, 400));
    if (
      env.ADMIN_PASSWORD &&
      igualSeguro(await hmac(sKey(env), "pw:" + n), await hmac(sKey(env), "pw:" + env.ADMIN_PASSWORD))
    ) {
      let i = Date.now() + 432e5,
        gn = await sGen(env);
      await alog(env, req, "login_ok");
      return redirecionar("/admin", {
        "set-cookie": `${COOKIE_ADMIN}=${i}.${gn}.${await hmac(sKey(env), "admin:" + i + ":" + gn)}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`,
      });
    }
    await alog(env, req, "login_falhou");
    return redirecionar("/admin?erro=1");
  }
  if (!(await sessaoAdminValida(req, env)))
    return paginaAdmin(
      "Entrar",
      `<section class="sec t"><h1 class="h1">Gestão</h1><form class="form-card mt16" method="post" action="/admin/entrar">\n${url.searchParams.get("erro") === "2" ? '<p class="msg err">Demasiadas tentativas. Espere um minuto e tente de novo.</p>' : url.searchParams.get("erro") ? '<p class="msg err">Palavra-passe errada.</p>' : ""}<div class="f"><label for="pw">Palavra-passe</label><input class="inp" id="pw" name="password" type="password" required autocomplete="current-password"></div><button class="btn" type="submit">Entrar</button></form></section>`,
    );
  if (t === "/admin/sair")
    return (
      await alog(env, req, "sair"),
      redirecionar("/", {
        "set-cookie": `${COOKIE_ADMIN}=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict`,
      })
    );
  if (t === "/admin/sessoes" && req.method === "POST") {
    await env.DB.prepare(
      "INSERT INTO config (k, v) VALUES ('sessao_geracao','2') ON CONFLICT(k) DO UPDATE SET v=CAST(CAST(v AS INTEGER)+1 AS TEXT)",
    ).run();
    await alog(env, req, "terminar_sessoes");
    return redirecionar("/admin");
  }
  if (t === "/admin/subscritores.csv") {
    await alog(env, req, "exportar_csv");
    let r = await dbTodas(
        env,
        "SELECT email, perfil, interesses, source, canal, created_at, confirmado_em, unsubscribed_at FROM subscribers ORDER BY id",
      ),
      n = (c) => {
        let s2 = String(c ?? "");
        /^[=+\-@\t\r]/.test(s2) && (s2 = "'" + s2);
        return `"${s2.replace(/"/g, '""')}"`;
      },
      i =
        `﻿email,perfil,interesses,origem,canal,subscrito_em,confirmado_em,saiu_em\n` +
        r.map((c) =>
          [
            c.email,
            c.perfil,
            c.interesses,
            c.source,
            c.canal,
            c.created_at,
            c.confirmado_em,
            c.unsubscribed_at,
          ]
            .map(n)
            .join(","),
        ).join(`
`);
    return new Response(i, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="subscritores-${dataLisboa()}.csv"`,
        "cache-control": "no-store",
      },
    });
  }
  if (t === "/admin/rever" && req.method === "POST") {
    let r = await req.formData(),
      n = r.get("t"),
      i = +r.get("id"),
      c = r.get("acao");
    ["negocios", "quartos"].includes(n) && (await alog(env, req, "rever_" + String(c).slice(0, 20), n, i));
    return (
      ["negocios", "quartos"].includes(n) &&
        (c === "aprovar"
          ? await env.DB.prepare(
              `UPDATE ${n} SET publicado=1, rejeitado=0${n === "negocios" ? ", verificado=1, verificado_em=date('now')" : ""} WHERE id=?1`,
            )
              .bind(i)
              .run()
          : c === "rejeitar" &&
            (await env.DB.prepare(`UPDATE ${n} SET rejeitado=1, publicado=0 WHERE id=?1`).bind(i).run())),
      redirecionar("/admin")
    );
  }
  if (t === "/admin/importar" && req.method === "POST") return importarFicheiro(req, env);
  let s = t.match(/^\/admin\/(\w+)(?:\/(novo|\d+))?$/);
  return s && Object.hasOwn(TABELAS_ADMIN, s[1])
    ? s[2]
      ? editarAdmin(req, env, s[1], s[2])
      : listaAdmin(env, s[1], url)
    : painelAdmin(env, url);
}

async function painelAdmin(env, url) {
  let lg = await dbTodas(
      env,
      "SELECT quando, acao, tabela, registo_id, ip, pais FROM admin_log ORDER BY id DESC LIMIT 15",
    ).catch(() => []),
    a = async (m) => (await dbPrimeira(env, m))?.n ?? 0,
    [t, s, r, n, i, c, h] = await Promise.all([
      a("SELECT COUNT(*) n FROM subscribers WHERE unsubscribed_at IS NULL"),
      a("SELECT COUNT(*) n FROM eventos WHERE publicado=1 AND exemplo=0"),
      a("SELECT COUNT(*) n FROM negocios WHERE publicado=1 AND exemplo=0"),
      a("SELECT COUNT(*) n FROM avisos WHERE publicado=1 AND exemplo=0"),
      a("SELECT COUNT(*) n FROM quartos WHERE publicado=1 AND exemplo=0"),
      a("SELECT COUNT(*) n FROM edicoes"),
      dbTodas(
        env,
        "SELECT 'negocios' t, id, nome || CASE WHEN morada LIKE '%[atualiza%' THEN ' (pedido de atualização: copie os dados para a ficha original e rejeite este pedido)' ELSE '' END titulo, criado_em FROM negocios WHERE origem='formulario' AND publicado=0 AND rejeitado=0 UNION ALL SELECT 'quartos' t, id, titulo || ', ' || preco || ' €' titulo, criado_em FROM quartos WHERE publicado=0 AND rejeitado=0 AND exemplo=0 ORDER BY criado_em DESC LIMIT 200",
      ),
    ]),
    d = (m, f) =>
      `<div class="card" style="padding:14px"><span class="s15 sub">${m}</span><br><span class="preco">${f}</span></div>`,
    p = `<section class="sec t row-h"><h1 class="h1">Painel de gestão</h1><a class="chip" href="/admin/sair">${icone("log-out", 18)}Sair</a></section>
<section class="sec" style="padding-top:10px"><p>${h.length ? `<strong>${h.length} ${h.length === 1 ? "pedido" : "pedidos"} à espera de revisão</strong>` : "Não há pedidos por rever."}</p>${url.searchParams.get("imp") ? `<p class="alert-box mt10">${escHtml(url.searchParams.get("imp"))}</p>` : ""}</section>
<section class="sec tiles" style="padding-top:14px">${d("Subscritores", t)}${d("Por rever", h.length)}${d("Eventos publicados", s)}${d("Negócios publicados", r)}</section>
${
  h.length
    ? `<section class="sec"><h2 class="h2">Por rever</h2><div class="stack mt14">${h
        .map(
          (
            m,
          ) => `<div class="card" style="padding:14px;display:flex;flex-direction:column;gap:8px"><span class="s14 sub">${m.t === "negocios" ? "Negócio novo" : "Quarto para estudantes"}</span><h3 class="b17">${escHtml(m.titulo)}</h3><span class="s15 sub">Enviado ${escHtml(m.criado_em)}</span>
<form method="post" action="/admin/rever" class="btns" style="grid-template-columns:repeat(3,minmax(0,1fr))"><input type="hidden" name="t" value="${m.t}"><input type="hidden" name="id" value="${m.id}"><button class="btn sm" name="acao" value="aprovar">Aprovar</button><button class="btn sm o" name="acao" value="rejeitar">Rejeitar</button><a class="btn sm o" href="/admin/${m.t}/${m.id}">Ver</a></form></div>`,
        )
        .join("")}</div></section>`
    : ""
}\n<section class="sec"><h2 class="h2">Conteúdo</h2><div class="mt6">${[
      ["eventos", s],
      ["negocios", r],
      ["avisos", n],
      ["quartos", i],
      ["contactos", ""],
      ["farmacias_servico", ""],
      ["edicoes", c],
    ]
      .map(
        ([m, f]) =>
          `<a class="list-row" href="/admin/${m}"><span class="grow b17">${TABELAS_ADMIN[m].label}</span><span class="sub">${f}</span>${icone("chevron-right", 20, "chev")}</a>`,
      )
      .join(
        "",
      )}<a class="list-row" href="/admin/subscritores.csv"><span class="grow b17">Subscritores</span><span class="sub">${t}</span>${icone("download", 20, "chev")}</a></div></section>\n<section class="sec"><h2 class="h2">Segurança</h2><p class="s15 sub mt6">Últimas entradas e alterações no painel (hora UTC).</p><div class="mt10">${lg.length ? lg.map((x) => `<div class="list-row" style="min-height:48px"><span class="grow"><span class="s15" style="font-weight:600">${escHtml(x.acao)}${x.tabela ? " · " + escHtml(x.tabela) + (x.registo_id ? " #" + escHtml(x.registo_id) : "") : ""}</span><span class="s14 sub">${escHtml(x.quando)} · ${escHtml(x.ip || "")} ${escHtml(x.pais || "")}</span></span></div>`).join("") : '<p class="empty">Sem registos.</p>'}</div><form method="post" action="/admin/sessoes" class="mt14" data-confirm="Terminar todas as sessões abertas, incluindo esta?"><button class="btn o" type="submit">Terminar todas as sessões</button></form></section>\n<section class="sec"><h2 class="h2">Importar e exportar</h2>\n<form class="form-card mt14" method="post" action="/admin/importar" enctype="multipart/form-data"><h3 class="b17">Importar eventos, negócios ou avisos</h3>\n<div class="f"><label for="imp-t">Tipo</label><select class="inp" id="imp-t" name="t"><option value="eventos">Eventos</option><option value="negocios">Negócios</option><option value="avisos">Avisos</option><option value="contactos">Contactos úteis</option><option value="farmacias_servico">Farmácias de serviço</option></select></div>\n<div class="f"><label for="imp-f">Ficheiro JSON ou CSV</label><input class="inp" style="padding-top:12px" id="imp-f" type="file" name="ficheiro" accept=".json,.csv,application/json,text/csv" required></div>\n<span class="hint">As colunas têm os mesmos nomes da base de dados (por exemplo: titulo, inicio, hora, local, preco, categoria, fonte_url). Linhas repetidas são atualizadas.</span><button class="btn" type="submit">${icone("upload", 20)}Importar</button></form>
<a class="btn o mt14" href="/admin/subscritores.csv">${icone("download", 20)}Exportar a lista de emails (CSV)</a></section>`;
  return paginaAdmin("Painel de gestão", p);
}

async function listaAdmin(env, o, url) {
  let t = TABELAS_ADMIN[o],
    qp = url && url.searchParams ? url.searchParams : new URLSearchParams(),
    aq = (qp.get("q") || "").trim().slice(0, 60),
    apg = Math.max(1, parseInt(qp.get("p")) || 1),
    sc = t.cols.filter((c) =>
      ["nome", "titulo", "morada", "local", "freguesia", "categoria", "grupo", "data"].includes(c),
    ),
    s = aq
      ? await dbTodas(
          env,
          `SELECT * FROM ${o} WHERE ${sc.length ? sc.map((c) => c + " LIKE ?1").join(" OR ") : "1=0"} ORDER BY id DESC LIMIT 300`,
          "%" + aq + "%",
        )
      : await dbTodas(env, `SELECT * FROM ${o} ORDER BY id DESC LIMIT 300 OFFSET ${(apg - 1) * 300}`),
    r = `<div class="back"><a href="/admin">${icone("chevron-left", 20)}<span>Painel</span></a></div><section class="sec row-h" style="padding-top:8px"><h1 class="h1" style="font-size:28px">${t.label}</h1><a class="chip" href="/admin/${o}/novo">${icone("plus", 18)}Novo</a></section>
<section class="sec" style="padding-top:8px"><form method="get" role="search" style="margin-bottom:12px"><label class="sr" for="aq">Procurar</label><input class="inp" id="aq" type="search" name="q" value="${escHtml(aq)}" placeholder="Procurar por nome, morada, freguesia…"></form>${s.length ? s.map((n) => `<a class="list-row" href="/admin/${o}/${n.id}"><span class="grow"><span class="b17">${escHtml(t.show(n))}</span><span class="s14 sub">${"publicado" in n ? (n.publicado ? "Publicado" : n.rejeitado ? "Rejeitado" : "Não publicado") : ""}${n.exemplo ? " · Exemplo" : ""}${n.verificado ? " · Verificado" : ""}</span></span>${icone("pencil", 18, "chev")}</a>`).join("") : '<p class="empty">Ainda não há registos.</p>'}${!aq && s.length === 300 ? `<a class="btn o mt14" href="?p=${apg + 1}">Ver mais antigos</a>` : ""}${!aq && apg > 1 ? `<a class="btn o mt14" href="?p=${apg - 1}">Ver mais recentes</a>` : ""}</section>`;
  return paginaAdmin(t.label, r);
}

async function editarAdmin(req, env, a, t) {
  let s = TABELAS_ADMIN[a],
    r = t === "novo";
  if (req.method === "POST") {
    let d = await req.formData();
    let antes = r ? null : await dbPrimeira(env, `SELECT * FROM ${a} WHERE id=?1`, +t);
    if (d.get("apagar") === "1" && !r)
      return (
        await alog(env, req, "apagar", a, +t, JSON.stringify(antes)),
        await env.DB.prepare(`DELETE FROM ${a} WHERE id=?1`).bind(+t).run(),
        redirecionar(`/admin/${a}`)
      );
    let p = {};
    for (let f of s.cols) {
      let b = d.get(f);
      (CAMPOS_SIM_NAO.has(f)
        ? (b = b ? 1 : 0)
        : b === null || b === ""
          ? (b = null)
          : CAMPOS_NUMERO.has(f) && (b = +b),
        (p[f] = b));
    }
    (s.slug && (p.slug = d.get("slug") || s.slug(p)),
      a === "eventos" && !p.fonte_url && (p.fonte_url = ""),
      a === "avisos" && ((p.tipo ||= "aviso"), (p.fonte_url ||= "")));
    let m = Object.keys(p);
    await alog(env, req, r ? "novo" : "editar", a, r ? null : +t, antes ? JSON.stringify(antes) : null);
    return (
      r
        ? await env.DB.prepare(
            `INSERT INTO ${a} (${m.join(",")}) VALUES (${m.map((f, b) => "?" + (b + 1)).join(",")})`,
          )
            .bind(...m.map((f) => p[f]))
            .run()
        : await env.DB.prepare(
            `UPDATE ${a} SET ${m.map((f, b) => `${f}=?${b + 1}`).join(",")} WHERE id=?${m.length + 1}`,
          )
            .bind(...m.map((f) => p[f]), +t)
            .run(),
      redirecionar(`/admin/${a}`)
    );
  }
  let n = r ? {} : await dbPrimeira(env, `SELECT * FROM ${a} WHERE id=?1`, +t);
  if (!n) return redirecionar(`/admin/${a}`);
  let i = (d) =>
      CAMPOS_SIM_NAO.has(d)
        ? `<label class="check"><input type="checkbox" name="${d}" value="1"${n[d] ? " checked" : ""}><span>${d}</span></label>`
        : CAMPOS_TEXTO_LONGO.has(d)
          ? `<div class="f"><label for="f-${d}">${d}</label><textarea class="inp" id="f-${d}" name="${d}" ${d === "html" ? 'style="min-height:300px;font-family:monospace;font-size:13px"' : ""}>${escHtml(n[d])}</textarea>${d === "horario" ? '<span class="hint">JSON com 7 entradas, de segunda a domingo: ["08:00-19:00","08:00-19:00","08:00-19:00","08:00-19:00","08:00-19:00","09:00-13:00",""]. Ou texto livre.</span>' : ""}</div>`
          : `<div class="f"><label for="f-${d}">${d}</label><input class="inp" id="f-${d}" name="${d}" value="${escHtml(n[d])}"${["inicio", "fim", "data"].includes(d) ? ' type="date"' : ""}></div>`,
    c =
      n.email || n.contacto_email
        ? `<p class="alert-box">Contacto privado: <a href="mailto:${escHtml(n.email || n.contacto_email)}">${escHtml(n.email || n.contacto_email)}</a>${n.origem ? ` · origem: ${escHtml(n.origem)}` : ""}${n.pedido_destaque ? " · quer saber de destaques" : ""}</p>`
        : "",
    h = `<div class="back"><a href="/admin/${a}">${icone("chevron-left", 20)}<span>${s.label}</span></a></div><section class="sec" style="padding-top:8px"><h1 class="h1" style="font-size:26px">${r ? "Novo" : escHtml(s.show(n))}</h1>${!r && s.url && n.publicado ? `<a class="more" href="${s.url(n)}" target="_blank">${icone("eye", 18)} Ver no site</a>` : ""}</section>
<section class="sec" style="padding-top:12px">${c}<form class="form-card mt10" method="post">${s.slug ? `<div class="f"><label for="f-slug">slug (endereço)</label><input class="inp" id="f-slug" name="slug" value="${escHtml(n.slug)}"><span class="hint">Deixe em branco para criar automaticamente.</span></div>` : ""}${s.cols.map(i).join("")}<button class="btn" type="submit">Guardar</button></form>
${r ? "" : `<form method="post" class="mt14" data-confirm="Apagar este registo? Não dá para desfazer."><input type="hidden" name="apagar" value="1"><button class="btn o" type="submit">Apagar</button></form>`}</section>`;
  return paginaAdmin(s.label, h);
}

function lerCsv(e) {
  let o = [],
    a = [],
    t = "",
    s = false;
  for (let i = 0; i < e.length; i++) {
    let c = e[i];
    s
      ? c === '"'
        ? e[i + 1] === '"'
          ? ((t += '"'), i++)
          : (s = false)
        : (t += c)
      : c === '"'
        ? (s = true)
        : c === "," || c === ";"
          ? (a.push(t), (t = ""))
          : c ===
                `
` || c === "\r"
            ? (c === "\r" &&
                e[i + 1] ===
                  `
` &&
                i++,
              a.push(t),
              o.push(a),
              (a = []),
              (t = ""))
            : (t += c);
  }
  (t || a.length) && (a.push(t), o.push(a));
  let [r, ...n] = o.filter((i) => i.some((c) => c.trim()));
  return n.map((i) => Object.fromEntries(r.map((c, h) => [c.trim().replace(/^﻿/, ""), i[h]])));
}

async function importarFicheiro(req, o) {
  let a = await req.formData(),
    t = String(a.get("t")),
    s = Object.hasOwn(TABELAS_ADMIN, t) ? TABELAS_ADMIN[t] : null,
    r = a.get("ficheiro");
  if (!s || !r || typeof r == "string")
    return redirecionar("/admin?imp=" + encodeURIComponent("Ficheiro em falta."));
  let n = await r.text(),
    i;
  try {
    i = n.trim().startsWith("[") || n.trim().startsWith("{") ? [].concat(JSON.parse(n)) : lerCsv(n);
  } catch {
    return redirecionar("/admin?imp=" + encodeURIComponent("Não consegui ler o ficheiro."));
  }
  let c = await importarLinhas(o, t, i);
  await alog(o, req, "importar:" + c.ok, t);
  return redirecionar(
    "/admin?imp=" +
      encodeURIComponent(`Importados ${c.ok} de ${i.length}.${c.err ? ` ${c.err} com erro.` : ""}`),
  );
}

async function importarLinhas(env, o, a) {
  let t = TABELAS_ADMIN[o],
    s = 0,
    r = 0,
    n = [];
  for (let i of a) {
    let c = {};
    for (let p of t.cols)
      i[p] !== void 0 &&
        i[p] !== "" &&
        (c[p] = CAMPOS_SIM_NAO.has(p)
          ? /^(1|true|sim)$/i.test(String(i[p]))
            ? 1
            : 0
          : CAMPOS_NUMERO.has(p)
            ? +i[p]
            : String(i[p]));
    if (
      (t.slug && !c.slug && (c.slug = i.slug || t.slug(c)),
      (o === "eventos" || o === "avisos") && !c.fonte_url)
    ) {
      r++;
      continue;
    }
    o === "avisos" && (c.tipo ||= "aviso");
    let h = Object.keys(c);
    if (!h.length) {
      r++;
      continue;
    }
    let d =
      o === "eventos"
        ? "ON CONFLICT(titulo, inicio) DO UPDATE SET " + h.map((p) => `${p}=excluded.${p}`).join(",")
        : o === "negocios"
          ? "ON CONFLICT(nome, morada) DO UPDATE SET " + h.map((p) => `${p}=excluded.${p}`).join(",")
          : "";
    n.push(
      env.DB.prepare(
        `INSERT INTO ${o} (${h.join(",")}) VALUES (${h.map((p, m) => "?" + (m + 1)).join(",")}) ${d}`,
      ).bind(...h.map((p) => c[p])),
    );
  }
  for (let i = 0; i < n.length; i += 50)
    try {
      (await env.DB.batch(n.slice(i, i + 50)), (s += Math.min(50, n.length - i)));
    } catch {
      r += Math.min(50, n.length - i);
    }
  return {
    ok: s,
    err: r,
  };
}

export { rotasAdmin };
