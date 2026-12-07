-- Esquema da base de dados D1 do Vila Real Online (só estrutura, sem dados).
-- Criar com: npx wrangler d1 execute <nome-da-base> --file=schema.sql

CREATE TABLE admin_log (id INTEGER PRIMARY KEY AUTOINCREMENT, quando TEXT NOT NULL DEFAULT (datetime('now')), acao TEXT NOT NULL, tabela TEXT, registo_id INTEGER, ip TEXT, pais TEXT, ua TEXT, antes TEXT);

CREATE TABLE avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, titulo TEXT NOT NULL, descricao TEXT, inicio TEXT, fim TEXT, local TEXT, fonte_url TEXT NOT NULL, verificado INTEGER NOT NULL DEFAULT 0, publicado INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')), quando TEXT, lat REAL, lng REAL, verificado_em TEXT, exemplo INTEGER NOT NULL DEFAULT 0);

CREATE TABLE config (k TEXT PRIMARY KEY, v TEXT NOT NULL);

CREATE TABLE contactos (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo TEXT NOT NULL, nome TEXT NOT NULL, descricao TEXT, telefone TEXT, morada TEXT, horario TEXT, site TEXT, lat REAL, lng REAL, fonte_url TEXT, verificado_em TEXT, ordem INTEGER NOT NULL DEFAULT 100, publicado INTEGER NOT NULL DEFAULT 1, criado_em TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE correcoes (id INTEGER PRIMARY KEY AUTOINCREMENT, pagina TEXT NOT NULL, texto TEXT NOT NULL, fonte TEXT, contacto TEXT, estado TEXT NOT NULL DEFAULT 'novo', nota TEXT, criado_em TEXT NOT NULL DEFAULT (datetime('now')), tratado_em TEXT);

CREATE TABLE edicoes (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL UNIQUE, titulo TEXT NOT NULL, html TEXT, broadcast_id TEXT, publicado INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, inicio TEXT NOT NULL, fim TEXT, hora TEXT, local TEXT, preco TEXT, categoria TEXT, descricao TEXT, fonte_url TEXT NOT NULL, verificado INTEGER NOT NULL DEFAULT 0, destaque INTEGER NOT NULL DEFAULT 0, publicado INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')), slug TEXT, lat REAL, lng REAL, bilhetes TEXT, verificado_em TEXT, exemplo INTEGER NOT NULL DEFAULT 0, programa TEXT, horario TEXT, fonte_nome TEXT, via TEXT, UNIQUE(titulo, inicio));

CREATE TABLE farmacias_servico (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL, nome TEXT NOT NULL, morada TEXT, telefone TEXT, ate TEXT, lat REAL, lng REAL, fonte_url TEXT, atualizado_em TEXT DEFAULT (datetime('now')), UNIQUE(data, nome));

CREATE TABLE grok_reports (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, prompt TEXT, response TEXT NOT NULL, claude_reply TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE incidentes (id INTEGER PRIMARY KEY AUTOINCREMENT, quando TEXT NOT NULL DEFAULT (datetime('now')), caminho TEXT, estado INTEGER, erro TEXT, alertado INTEGER NOT NULL DEFAULT 0);

CREATE TABLE metricas (dia TEXT NOT NULL, tipo TEXT NOT NULL, alvo TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, tipo, alvo));

CREATE TABLE neg_cache (parte INTEGER PRIMARY KEY, versao TEXT NOT NULL, json TEXT NOT NULL, feito_em TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE negocios (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, categoria TEXT, morada TEXT, freguesia TEXT, lat REAL, lng REAL, telefone TEXT, site TEXT, horario TEXT, descricao TEXT, novidade TEXT, fonte_url TEXT, verificado INTEGER NOT NULL DEFAULT 0, destaque INTEGER NOT NULL DEFAULT 0, publicado INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')), slug TEXT, email TEXT, origem TEXT NOT NULL DEFAULT 'manual', pedido_destaque INTEGER NOT NULL DEFAULT 0, rejeitado INTEGER NOT NULL DEFAULT 0, verificado_em TEXT, exemplo INTEGER NOT NULL DEFAULT 0, tentativa_em TEXT, tentativas INTEGER NOT NULL DEFAULT 0, confirmado_dono_em TEXT, UNIQUE(nome, morada));

CREATE TABLE parceiros (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE, site TEXT, o_que TEXT, desde TEXT, autorizado_em TEXT, publicado INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE quartos (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL, preco INTEGER NOT NULL, zona TEXT, disponivel TEXT, despesas INTEGER NOT NULL DEFAULT 0, mobilado INTEGER NOT NULL DEFAULT 0, wc_privativo INTEGER NOT NULL DEFAULT 0, perto_utad INTEGER NOT NULL DEFAULT 0, descricao TEXT, contacto_nome TEXT, contacto_tel TEXT, contacto_email TEXT, lat REAL, lng REAL, publicado INTEGER NOT NULL DEFAULT 0, rejeitado INTEGER NOT NULL DEFAULT 0, destaque INTEGER NOT NULL DEFAULT 0, exemplo INTEGER NOT NULL DEFAULT 0, criado_em TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE subscribers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, perfil TEXT, interesses TEXT, consent INTEGER NOT NULL, consent_text TEXT, source TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), unsubscribed_at TEXT, token TEXT, confirmado_em TEXT, confirm_enviado_em TEXT, boasvindas_em TEXT, lembrete_em TEXT, canal TEXT, origem_ref TEXT, origem_utm TEXT, entrada TEXT, pagina TEXT, formulario TEXT);

CREATE TABLE tarefas (id INTEGER PRIMARY KEY AUTOINCREMENT, origem TEXT NOT NULL DEFAULT 'grok', descricao TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendente', resultado TEXT, criado_em TEXT NOT NULL DEFAULT (datetime('now')), feito_em TEXT);

CREATE INDEX contactos_grupo_ordem ON contactos(grupo, ordem, nome);

CREATE INDEX contactos_ordem ON contactos(ordem, nome);

CREATE INDEX eventos_cat_inicio ON eventos(categoria, inicio);

CREATE INDEX eventos_fim_ef ON eventos(COALESCE(fim,inicio));

CREATE INDEX eventos_inicio_hora ON eventos(inicio, hora);

CREATE UNIQUE INDEX eventos_slug ON eventos(slug);

CREATE INDEX grok_reports_kind_criado ON grok_reports(kind, created_at);

CREATE INDEX incidentes_quando ON incidentes(quando);

CREATE UNIQUE INDEX negocios_slug ON negocios(slug);

CREATE UNIQUE INDEX subscribers_token ON subscribers(token);

CREATE TRIGGER negocios_versao_del AFTER DELETE ON negocios WHEN OLD.publicado=1 BEGIN UPDATE config SET v=CAST(CAST(v AS INTEGER)+1 AS TEXT) WHERE k='neg_versao'; END;

CREATE TRIGGER negocios_versao_ins AFTER INSERT ON negocios WHEN NEW.publicado=1 BEGIN UPDATE config SET v=CAST(CAST(v AS INTEGER)+1 AS TEXT) WHERE k='neg_versao'; END;

CREATE TRIGGER negocios_versao_upd AFTER UPDATE OF nome,categoria,freguesia,morada,telefone,site,horario,descricao,novidade,destaque,exemplo,lat,lng,verificado,verificado_em,fonte_url,confirmado_dono_em,publicado,slug ON negocios WHEN NEW.publicado=1 OR OLD.publicado=1 BEGIN UPDATE config SET v=CAST(CAST(v AS INTEGER)+1 AS TEXT) WHERE k='neg_versao'; END;

