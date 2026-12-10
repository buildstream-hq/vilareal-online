// Formulários públicos: subscrever, adicionar negócio, anunciar quarto, Turnstile e confirmação.
import {
  CATEGORIAS_EVENTOS,
  CATEGORIAS_NEGOCIOS,
  EMAIL_CONTACTO,
  FREGUESIAS,
  SITE,
  TEXTO_CONSENTIMENTO,
  dbPrimeira,
  escHtml,
  metrica,
  porSlug,
  porSlugAntigo,
  rndTok,
  safeUrl,
  slugify,
} from "./base.js";
import { pagina, respostaHtml, respostaJson } from "./layout.js";
import { origem, origem2, posConfirm } from "./newsletter.js";

var PERFIS = {
  residente: 1,
  estudante: 1,
  negocio: 1,
  visitante: 1,
};

var INTERESSES = {
  agenda: 1,
  util: 1,
  negocios: 1,
  estudantes: 1,
};

async function lerFormulario(req) {
  try {
    return await req.formData();
  } catch {
    return null;
  }
}

var querJson = (e) => (e.headers.get("accept") || "").includes("application/json");

var sucesso = (e, o) =>
  querJson(e)
    ? respostaJson({
        ok: true,
        next: o,
      })
    : Response.redirect(new URL(o, e.url), 303);

var respostaErro = (e, o, st = 400) =>
  querJson(e)
    ? respostaJson(
        {
          ok: false,
          error: o,
        },
        st,
      )
    : respostaHtml(
        pagina({
          title: "Erro",
          noindex: true,
          body: `<section class="sec t stack"><p>${escHtml(o)}</p><a class="btn o" href="/" data-back>Voltar</a></section>`,
        }),
        st,
      );

var campo = (e, o, a = 300) => (e.get(o) || "").toString().trim().slice(0, a) || null;

var emailValido = (e) => e && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

async function subscrever(e, env, cx) {
  let a = await lerFormulario(e);
  if (!a) return respostaErro(e, "Pedido inválido.");
  if ((a.get("website") || "").toString().trim()) return sucesso(e, "/obrigado");
  let g1 = await guard(env, e, a);
  if (g1) return g1;
  let t = (a.get("email") || "").toString().trim().toLowerCase();
  if (!emailValido(t)) return respostaErro(e, "Indique um email válido.");
  if (a.get("consent") !== "1")
    return respostaErro(e, "Para receber emails, tem de aceitar a caixa de consentimento.");
  let s = (a.get("perfil") || "").toString(),
    r = PERFIS[s] ? s : null,
    n =
      a
        .getAll("interesses")
        .map(String)
        .filter((c) => INTERESSES[c])
        .join(",") || null,
    i = origem(a, e),
    og = origem2(a, e);
  let ex = await dbPrimeira(
      env,
      "SELECT id, confirmado_em, unsubscribed_at, confirm_enviado_em FROM subscribers WHERE email=?1",
      t,
    ),
    tk = rndTok();
  if (ex && ex.confirmado_em && !ex.unsubscribed_at) {
    await env.DB.prepare(
      "UPDATE subscribers SET perfil=COALESCE(?2, perfil), interesses=COALESCE(?3, interesses) WHERE id=?1",
    )
      .bind(ex.id, r, n)
      .run();
    return sucesso(e, "/obrigado");
  }
  if (
    ex &&
    ex.confirm_enviado_em &&
    Date.parse(String(ex.confirm_enviado_em).replace(" ", "T") + "Z") > Date.now() - 6e5
  )
    return sucesso(e, "/obrigado");
  ex
    ? await env.DB.prepare(
        "UPDATE subscribers SET perfil=COALESCE(?2, perfil), interesses=COALESCE(?3, interesses), consent=1, consent_text=?4, token=?5, confirmado_em=NULL, confirm_enviado_em=NULL, canal=COALESCE(canal, ?6), origem_ref=COALESCE(origem_ref, ?7), origem_utm=COALESCE(origem_utm, ?8), entrada=COALESCE(entrada, ?9), pagina=COALESCE(pagina, ?10), formulario=COALESCE(formulario, ?11) WHERE id=?1",
      )
        .bind(
          ex.id,
          r,
          n,
          TEXTO_CONSENTIMENTO,
          tk,
          og.canal,
          og.ref,
          og.utm,
          og.entrada,
          og.pagina,
          og.formulario,
        )
        .run()
    : await env.DB.prepare(
        "INSERT INTO subscribers (email, perfil, interesses, consent, consent_text, source, token, canal, origem_ref, origem_utm, entrada, pagina, formulario) VALUES (?1, ?2, ?3, 1, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
      )
        .bind(
          t,
          r,
          n,
          TEXTO_CONSENTIMENTO,
          i,
          tk,
          og.canal,
          og.ref,
          og.utm,
          og.entrada,
          og.pagina,
          og.formulario,
        )
        .run();
  if (env.RESEND_KEY) {
    let p2 = sendConfirm(env, t, tk)
      .then(
        (ok) =>
          ok &&
          env.DB.prepare("UPDATE subscribers SET confirm_enviado_em=datetime('now') WHERE token=?1")
            .bind(tk)
            .run(),
      )
      .catch((x) => console.error("confirmacao", x));
    cx && cx.waitUntil ? cx.waitUntil(p2) : await p2;
  }
  return sucesso(e, "/obrigado");
}

async function adicionarNegocio(e, env) {
  let a = await lerFormulario(e);
  if (!a) return respostaErro(e, "Pedido inválido.");
  if (campo(a, "website")) return sucesso(e, "/negocios/adicionar?ok=1");
  let g2 = await guard(env, e, a);
  if (g2) return g2;
  let t = campo(a, "nome", 120),
    s = (campo(a, "email", 254) || "").toLowerCase();
  if (!t) return respostaErro(e, "Indique o nome do negócio.");
  if (!emailValido(s)) return respostaErro(e, "Indique um email de contacto válido.");
  if (a.get("consent") !== "1")
    return respostaErro(
      e,
      "Tem de confirmar que é responsável pelo negócio e aceitar a política de privacidade.",
    );
  let r = CATEGORIAS_NEGOCIOS.includes(campo(a, "categoria")) ? campo(a, "categoria") : "Outra",
    n = FREGUESIAS.includes(campo(a, "freguesia")) ? campo(a, "freguesia") : null,
    i = campo(a, "site");
  i && !/^https?:\/\//i.test(i) && (i = "https://" + i);
  i = i ? safeUrl(i) || null : null;
  let c = campo(a, "atualizar", 100),
    h = (campo(a, "morada", 200) || "") + (c ? ` [atualização: ${c}]` : "");
  let sqlN = `INSERT INTO negocios (nome, categoria, morada, freguesia, telefone, email, site, horario, descricao, origem, pedido_destaque, slug, publicado, exemplo, fonte_url) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,'formulario',?10,?11,0,0,'formulário do site')\n    ON CONFLICT(nome, morada) DO UPDATE SET telefone=excluded.telefone, email=excluded.email, site=excluded.site, horario=excluded.horario, descricao=excluded.descricao, pedido_destaque=excluded.pedido_destaque, rejeitado=0 WHERE negocios.publicado=0 AND negocios.origem='formulario'`,
    run2 = (hh) =>
      env.DB.prepare(sqlN)
        .bind(
          t,
          r,
          hh,
          n,
          campo(a, "telefone", 30),
          s,
          i,
          campo(a, "horario", 400),
          campo(a, "descricao", 600),
          a.get("destaque") ? 1 : 0,
          slugify(t) + "-" + Math.random().toString(36).slice(2, 8),
        )
        .run(),
    ch = (rr) => !!(rr && rr.meta && rr.meta.changes > 0);
  if (!ch(await run2(h)) && !ch(await run2(h + " [atualização]")))
    await run2(h + " [atualização " + Math.random().toString(36).slice(2, 6) + "]");
  return sucesso(e, "/negocios/adicionar?ok=1");
}

async function anunciarQuarto(e, env) {
  let a = await lerFormulario(e);
  if (!a) return respostaErro(e, "Pedido inválido.");
  if (campo(a, "website")) return sucesso(e, "/estudantes/quartos/anunciar?ok=1");
  let g3 = await guard(env, e, a);
  if (g3) return g3;
  let t = campo(a, "titulo", 100),
    s = parseInt(a.get("preco"), 10),
    r = (campo(a, "contacto_email", 254) || "").toLowerCase();
  return t
    ? s >= 50 && s <= 2e3
      ? emailValido(r)
        ? a.get("consent") !== "1"
          ? respostaErro(e, "Tem de confirmar os dados e aceitar a política de privacidade.")
          : (await env.DB.prepare(
              "INSERT INTO quartos (titulo, preco, zona, disponivel, despesas, mobilado, wc_privativo, perto_utad, descricao, contacto_nome, contacto_tel, contacto_email, publicado, exemplo) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,0,0)",
            )
              .bind(
                t,
                s,
                campo(a, "zona", 120),
                campo(a, "disponivel", 60),
                a.get("despesas") ? 1 : 0,
                a.get("mobilado") ? 1 : 0,
                a.get("wc_privativo") ? 1 : 0,
                a.get("perto_utad") ? 1 : 0,
                campo(a, "descricao", 800),
                campo(a, "contacto_nome", 80),
                campo(a, "contacto_tel", 30),
                r,
              )
              .run(),
            sucesso(e, "/estudantes/quartos/anunciar?ok=1"))
        : respostaErro(e, "Indique um email válido.")
      : respostaErro(e, "Indique o preço por mês, em euros.")
    : respostaErro(e, "Indique um título.");
}

async function eMetrica(e, o, cx) {
  let f = await lerFormulario(e);
  if (f) {
    let t = String(f.get("t") || ""),
      a = String(f.get("a") || "");
    t === "ligar" && /^\+?\d{3,15}$/.test(a) && (await metrica(o, "ligar", a, cx));
  }
  return new Response(null, {
    status: 204,
    headers: {
      "cache-control": "no-store",
    },
  });
}

async function guard(env, e, a) {
  let ip = e.headers.get("cf-connecting-ip") || "";
  if (env.RL_FORM) {
    let lr = null;
    try {
      lr = await env.RL_FORM.limit({
        key: "f:" + ip,
      });
    } catch {}
    if (lr && !lr.success)
      return respostaErro(e, "Demasiados envios seguidos. Espere um minuto e tente de novo.", 429);
  }
  if (env.TURNSTILE_SECRET) {
    let tk = String(a.get("cf-turnstile-response") || ""),
      ok = false;
    if (tk && tk.length <= 2048) {
      try {
        let fd = new FormData();
        fd.append("secret", env.TURNSTILE_SECRET);
        fd.append("response", tk);
        ip && fd.append("remoteip", ip);
        let j = await (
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
      return respostaErro(
        e,
        "Não conseguimos confirmar que o envio é de uma pessoa. Atualize a página e tente de novo.",
      );
  }
  return null;
}

async function sendConfirm(env, to, tk, sj) {
  let u2 = SITE + "/confirmar?t=" + tk,
    r2 = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: "Bearer " + env.RESEND_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: "Vila Real Online <newsletter@vilareal.online>",
        to: [to],
        reply_to: EMAIL_CONTACTO,
        subject: sj || "Confirme a sua subscrição do Vila Real Online",
        text: `Olá!\n\nPara receber o Vila Real Online todas as quintas-feiras, confirme a subscrição nesta ligação:\n${u2}\n\nSe não pediu esta subscrição, ignore este email: não volta a receber nada.\n\nVila Real Online · vilareal.online`,
        html: `<div style="background:#faf6f0;padding:24px;font-family:Arial,sans-serif;color:#2b2a29"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><div style="background:#6d1f2c;color:#faf6f0;padding:16px 20px;font-family:Georgia,serif;font-size:20px;font-weight:bold">Vila Real Online</div><div style="padding:20px;font-size:16px;line-height:1.5"><p>Olá!</p><p>Para receber o Vila Real Online todas as quintas-feiras, confirme a sua subscrição:</p><p><a href="${u2}" style="display:inline-block;background:#6d1f2c;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Confirmar subscrição</a></p><p style="font-size:14px;color:#5e5a55">Se não pediu esta subscrição, ignore este email: não volta a receber nada.</p></div></div></div>`,
      }),
    });
  if (!r2.ok) console.error("resend", r2.status, (await r2.text()).slice(0, 300));
  return r2.ok;
}

function confGet(url) {
  let t2 = (url.searchParams.get("t") || "").replace(/[^a-f0-9]/g, "").slice(0, 64);
  return pagina({
    title: "Confirmar subscrição",
    path: "/confirmar",
    noindex: true,
    body: t2
      ? `<section class="sec t stack"><h1 class="h1">A confirmar a sua subscrição…</h1><p>Só um instante.</p><form method="post" action="/confirmar" data-autoconfirm><input type="hidden" name="t" value="${t2}"><p>Se esta página não mudar dentro de alguns segundos, carregue no botão:</p><button class="btn" type="submit">Confirmar subscrição</button></form></section>`
      : '<section class="sec t stack"><h1 class="h1">Ligação incompleta</h1><p>Abra a ligação completa que recebeu por email.</p><a class="btn o" href="/newsletter">Ir para a newsletter</a></section>',
  });
}

async function confPost(e, env, cx) {
  let f2 = await lerFormulario(e),
    t2 = String((f2 && f2.get("t")) || "")
      .replace(/[^a-f0-9]/g, "")
      .slice(0, 64),
    ok = false;
  if (t2.length === 48) {
    let r2 = await env.DB.prepare(
      "UPDATE subscribers SET confirmado_em=datetime('now'), unsubscribed_at=NULL, token=NULL WHERE token=?1 AND (confirm_enviado_em IS NULL OR confirm_enviado_em>=datetime('now','-14 days')) RETURNING id, email, perfil",
    )
      .bind(t2)
      .all();
    let rw = r2.results && r2.results[0];
    ok = !!rw;
    if (rw) {
      let pw = posConfirm(env, rw);
      cx && cx.waitUntil ? cx.waitUntil(pw) : await pw;
    }
  }
  return respostaHtml(
    pagina({
      title: ok ? "Subscrição confirmada" : "Ligação inválida",
      path: "/confirmar",
      noindex: true,
      body: ok
        ? '<section class="sec t stack"><h1 class="h1">Está dentro!</h1><p>A subscrição está confirmada. Vai receber o Vila Real Online todas as quintas-feiras.</p><a class="btn" href="/">Voltar ao início</a></section>'
        : '<section class="sec t stack"><h1 class="h1">Esta ligação já não é válida</h1><p>Pode já ter sido usada ou ter expirado. Se ainda não recebe a newsletter, subscreva de novo.</p><a class="btn" href="/newsletter">Subscrever</a></section>',
    }),
    ok ? 200 : 400,
  );
}

async function cspReport(e, env) {
  try {
    let ip = e.headers.get("cf-connecting-ip") || "";
    if (env.RL_FORM) {
      let lr = await env.RL_FORM.limit({
        key: "csp:" + ip,
      });
      if (!lr.success)
        return new Response(null, {
          status: 204,
        });
    }
    console.log("csp-report", (await e.text()).slice(0, 4e3));
  } catch {}
  return new Response(null, {
    status: 204,
    headers: {
      "cache-control": "no-store",
    },
  });
}

function legado(url) {
  let t = url.pathname,
    m = t.match(/^\/(negocios|agenda)\/categoria\/([^/]+)$/);
  if (m) {
    let L = m[1] === "negocios" ? CATEGORIAS_NEGOCIOS : CATEGORIAS_EVENTOS;
    if (!porSlug(L, m[2])) {
      let c = porSlugAntigo(L, m[2]);
      if (c) return new URL(`/${m[1]}/categoria/${slugify(c)}${url.search}`, url).toString();
    }
  }
  let q = url.searchParams.get("categoria");
  if (q && t.startsWith("/agenda") && !porSlug(CATEGORIAS_EVENTOS, q)) {
    let c = porSlugAntigo(CATEGORIAS_EVENTOS, q);
    if (c) {
      let n = new URL(url.toString());
      return (n.searchParams.set("categoria", slugify(c)), n.toString());
    }
  }
  return null;
}

export {
  adicionarNegocio,
  anunciarQuarto,
  confGet,
  confPost,
  cspReport,
  eMetrica,
  legado,
  sendConfirm,
  subscrever,
};
