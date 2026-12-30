# Vila Real Online

O código do [Vila Real Online](https://vilareal.online), a [newsletter gratuita do concelho de Vila Real](https://vilareal.online/newsletter), com [agenda de eventos](https://vilareal.online/agenda) e guia útil (farmácia de serviço, contactos e avisos).

O guia é gratuito e independente, sem ligação à Câmara Municipal nem a partidos. Abrimos o código por três razões:

1. **Confiança.** Quem usa o guia pode ver como ele funciona por dentro.
2. **Ideias de fora.** Qualquer pessoa pode propor melhorias, apontar erros e sugerir conteúdo.
3. **Replicar.** Qualquer concelho pode pôr o seu próprio guia no ar a partir deste código.

> **English summary.** This is the source code of vilareal.online, a free local guide for the municipality of Vila Real, Portugal. It runs as a single Cloudflare Worker with a D1 database, and it is built and maintained with AI agents under human review. The code is AGPL-3.0, so any town can run its own guide from it. Issues and pull requests are welcome in Portuguese or English.

## A regra da casa: só conteúdo verificado

Cada evento, aviso ou negócio só é publicado como verificado depois de confirmado numa fonte, e a fonte fica à vista na página. Nada é inventado e o site não usa conteúdo de exemplo. A linha editorial é útil e positiva, sem política nem crime.

Esta regra vale também para as contribuições: uma proposta sem fonte que se possa confirmar não é publicada.

## O que o código faz

- Páginas geradas no servidor: Início, Agenda, Guia útil, Negócios, Estudantes, pesquisa e fichas de evento e de negócio.
- Newsletter com dupla confirmação, enviada com o [Resend](https://resend.com).
- Formulários protegidos com o Cloudflare Turnstile e limites de pedidos.
- Mapa com [MapLibre](https://maplibre.org) e [OpenFreeMap](https://openfreemap.org), e previsão do tempo do [IPMA](https://www.ipma.pt).
- Dados estruturados, sitemap, `llms.txt` e uma interface para agentes de IA (API pública só de leitura, MCP e A2A).
- Área de administração para rever o que chega pelos formulários antes de publicar.
- Alerta por email quando o site dá erro e cópia guardada das páginas para quando a base de dados falha.

## Como está organizado

| Ficheiro | O que é |
| --- | --- |
| `src/seo.js` | Módulo principal do Worker: segurança, cache, SEO, Markdown para agentes, alertas e correções. |
| `src/agentes.js` | API pública, MCP, A2A e documentos de descoberta. |
| `src/worker.js` | Rotas do site: recebe cada pedido e encaminha-o para a página certa. |
| `src/site/base.js` | Utilitários: datas no fuso de Lisboa, horários, consultas à base de dados. |
| `src/site/layout.js` | Moldura das páginas e peças reutilizadas. |
| `src/site/agenda.js`, `util.js`, `negocios.js`, `estudantes.js`, `mapa.js`, `inicio.js` | As secções do site. |
| `src/site/newsletter.js`, `formularios.js` | Newsletter e formulários públicos. |
| `src/site/pesquisa.js` | Pesquisa, com tolerância a gralhas. |
| `src/site/admin.js` | Área de administração. |
| `src/site/estilos.js`, `scripts-cliente.js`, `icones.js`, `assets.js` | CSS, JavaScript do navegador, ícones e ficheiros estáticos. |
| `schema.sql` | Estrutura da base de dados D1, sem dados. |
| `wrangler.example.jsonc` | Configuração de exemplo para publicar na Cloudflare. |

Uma nota honesta: o site nasceu como um ficheiro único e comprimido. Foi reorganizado em módulos, com nomes legíveis nas funções, e confirmámos que produz exatamente as mesmas páginas que a versão anterior. Muitas variáveis dentro das funções ainda têm nomes de uma letra. Melhorá-los é uma boa primeira contribuição.

## O que não está aqui

Este repositório tem o código e não os dados. A base de dados de produção, os inscritos na newsletter, os contactos recebidos e todos os segredos ficam fora do GitHub e nunca vão ser publicados.

## Pôr a correr

Precisa de Node.js 20 ou mais recente e de uma conta Cloudflare (o plano gratuito chega).

```sh
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler d1 create o-meu-guia              # copie o database_id para o wrangler.jsonc
npx wrangler d1 execute o-meu-guia --local --file=schema.sql
cp .dev.vars.example .dev.vars                 # preencha os segredos de desenvolvimento
npx wrangler dev
```

Para publicar, guarde cada segredo com `npx wrangler secret put <NOME>` e corra `npx wrangler deploy`. Os segredos estão descritos em `.dev.vars.example`.

## Replicar noutro concelho

O guia [docs/replicar-noutro-concelho.md](docs/replicar-noutro-concelho.md) explica o que mudar para servir outro concelho. O nome «Vila Real Online», o logótipo e o domínio não fazem parte da licença: escolha um nome e uma imagem seus.

## Contribuir

Há duas formas de ajudar, e a primeira não exige saber programar:

- **Conteúdo:** proponha um evento, um negócio ou uma correção em [Issues](../../issues/new/choose), sempre com a fonte. No próprio site, sem conta no GitHub, também pode adicionar um negócio e apontar correções.
- **Código:** leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir um pull request.

Falhas de segurança não se reportam em público: veja o [SECURITY.md](SECURITY.md).

## Licença

- Código: [GNU AGPL-3.0](LICENSE). Pode usar, alterar e pôr online; se puser uma versão alterada ao serviço do público, tem de abrir também as suas alterações.
- Textos escritos pelo Vila Real Online: [CC BY-SA 4.0](LICENSE-CONTEUDO.md).
- Componentes de terceiros: [NOTICE.md](NOTICE.md).

Feito em Vila Real por Mário Martins. Contacto: contacto@vilareal.online
