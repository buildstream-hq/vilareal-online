// Páginas de texto: menu, sobre, privacidade, termos e cookies.
import { EMAIL_CONTACTO, FACEBOOK, INSTAGRAM } from "./base.js";
import { icone } from "./icones.js";
import { caixaNewsletter, pagina, redes } from "./layout.js";

function paginaMenu() {
  let o = `<h1 class="sr">Menu</h1><form class="sec t" action="/pesquisa" method="get" role="search"><div class="search-form"><input class="inp" type="search" name="q" placeholder="Pesquisar no site" aria-label="Pesquisar no site" enterkeyhint="search"><button class="btn" style="width:auto;min-width:52px" type="submit" aria-label="Pesquisar">${icone("search", 22)}</button></div></form><nav class="menu-nav" aria-label="Menu">${[
    ["/", "house", "Início"],
    ["/agenda", "calendar-days", "Agenda"],
    ["/#edicoes", "file-text", "Edições anteriores"],
    ["/util", "info", "Guia útil"],
    ["/negocios", "store", "Negócios"],
    ["/mapa", "map", "Mapa"],
    ["/estudantes", "graduation-cap", "Estudantes"],
    ["/sobre", "users", "Sobre e contacto"],
  ]
    .map(
      ([a, t, s]) =>
        `<a href="${a}">${icone(t)}<span class="grow">${s}</span>${icone("chevron-right", 20, "chev")}</a>`,
    )
    .join("")}</nav>
<div class="sec" style="padding-top:20px"><a class="btn" href="/newsletter">Receber a newsletter</a></div>
<div class="sec" style="padding-top:12px">${redes()}</div>
`;
  return pagina({
    title: "Menu",
    path: "/menu",
    body: o,
    noindex: true,
    close: true,
  });
}

var paginaTexto = (e, o, a, fim = "") =>
  pagina({
    title: e,
    path: o,
    body: `<section class="sec t"><h1 class="h1">${e}</h1></section><section class="sec prose" style="padding-top:16px">${a}</section>${fim}`,
  });

var paginaSobre = () =>
  paginaTexto(
    "Sobre e contacto",
    "/sobre",
    `<p>O <strong>Vila Real Online</strong> é uma newsletter gratuita sobre o concelho de Vila Real. Sai às quintas, com três escolhas para a semana e uma história da terra. No site estão também a agenda completa e um guia útil, com a farmácia de serviço, os contactos e os avisos.</p>\n<p>O Vila Real Online é feito por <strong>Mário Martins</strong>, responsável pelo site e pelos dados pessoais que nele são recolhidos (ver a <a href="/privacidade">política de privacidade</a>).</p>\n<p>É um projeto independente, sem ligação à Câmara Municipal, a partidos nem à associação que também se chama Vila Real Online. Não publicamos política nem polémicas: escrevemos sobre o que há para fazer e sobre histórias do concelho.</p>\n<h2>Como trabalhamos</h2><ul><li>Cada evento, aviso e ficha tem a fonte e a data em que foi verificado.</li><li>Quando a hora ou o preço não foram anunciados, dizemo-lo.</li></ul>\n<h2 id="entidades">Associações, juntas e organizadores</h2><p>Enviem a agenda e os avisos para <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>. É gratuito. Publicamos o que pudermos confirmar numa página pública da entidade, com a ligação para essa página.</p>\n<h2>Contacto</h2><p>Veja primeiro as <a href="/perguntas-frequentes">perguntas frequentes</a>. Para sugestões, correções ou parcerias: <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>.</p><p>Também estamos no <a href="${INSTAGRAM}" rel="noopener" target="_blank">Instagram</a> e no <a href="${FACEBOOK}" rel="noopener" target="_blank">Facebook</a>.</p>`,
    caixaNewsletter(void 0, "sobre"),
  );

var paginaPrivacidade = () =>
  paginaTexto(
    "Política de privacidade",
    "/privacidade",
    `<p><strong>Responsável pelo tratamento dos dados:</strong> Mário Martins, que mantém o Vila Real Online (vilareal.online). Contacto: <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>.</p>\n<h2>Que dados recolhemos</h2><ul><li><strong>Newsletter:</strong> o seu email e, se os indicar, o seu perfil (residente, estudante, negócio ou visitante) e a origem da subscrição. Enviamos-lhe um email para confirmar a subscrição: só recebe a newsletter depois de confirmar.</li><li><strong>Adicionar um negócio:</strong> os dados do negócio e um email de contacto, que não é publicado.</li><li><strong>Pesquisas e toques em telefones:</strong> contamos, por dia, os termos pesquisados no site e os toques nos números de telefone públicos (por exemplo, o de uma farmácia), sem guardar quem os fez.</li><li><strong>Proteção contra abusos:</strong> nos formulários, o endereço IP é usado no momento para travar envios em massa e não fica guardado. Usamos também o Cloudflare Turnstile, que verifica que o envio é feito por uma pessoa.</li></ul>\n<h2>Para quê</h2><p>Enviar a newsletter semanal e informação útil sobre Vila Real, rever e publicar as fichas enviadas, e responder-lhe.</p>\n<h2>Base legal</h2><p>O seu consentimento (artigo 6.º, n.º 1, alínea a) do RGPD), que pode retirar a qualquer momento.</p>\n<h2>Partilha</h2><p>Não vendemos nem cedemos os seus dados. Os dados são guardados na Cloudflare (alojamento do site) e o email da newsletter no Resend (serviço de envio de emails).</p><p>As páginas com mapa carregam as imagens do mapa do OpenFreeMap, que recebe o endereço IP do seu dispositivo para as enviar. As visitas são contadas com o Cloudflare Web Analytics, sem cookies nem dados pessoais.</p>\n<h2>Conservação</h2><p>Enquanto mantiver a subscrição ou enquanto a ficha estiver publicada. Se sair da newsletter, deixamos de lhe enviar emails de imediato e guardamos apenas o email e a data em que saiu, para não voltar a enviar sem nova confirmação. Se pedir para apagar, apagamos todos os seus dados. As subscrições que não forem confirmadas são apagadas ao fim de 30 dias.</p>\n<h2>Os seus direitos</h2><p>Acesso, retificação, apagamento, limitação, portabilidade e retirada do consentimento: escreva para <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a> ou use a ligação «sair» em qualquer email. Pode também apresentar reclamação à CNPD (<a href="https://www.cnpd.pt" rel="noopener">www.cnpd.pt</a>).</p>`,
  );

var paginaTermos = () =>
  paginaTexto(
    "Termos de utilização",
    "/termos",
    `<p>O Vila Real Online é uma newsletter gratuita, com um site onde estão a agenda e um guia útil. Fazemos o possível para que a informação esteja certa e atualizada, e indicamos sempre a fonte, mas horários, preços e eventos podem mudar: confirme junto da entidade responsável antes de se deslocar.</p>\n<h2>Conteúdo enviado pelos leitores</h2><p>Quem envia um negócio garante que os dados são verdadeiros e que tem o direito de os publicar. Podemos editar, recusar ou retirar qualquer conteúdo, sem aviso.</p>\n<h2>Ligações</h2><p>Não somos responsáveis pelo conteúdo de sites externos para onde apontamos.</p><p>Contacto: <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>.</p>`,
  );

var paginaCookies = () =>
  paginaTexto(
    "Cookies",
    "/cookies",
    `<p>Este site <strong>não usa cookies de publicidade nem de seguimento</strong>. Por isso não lhe mostramos nenhum aviso de cookies.</p>\n<p>Para contar visitas usamos o Cloudflare Web Analytics, que não usa cookies nem guarda dados pessoais.</p><p>Quando chega ao site, o seu navegador guarda, só durante a visita (armazenamento de sessão, que não é uma cookie), o site de onde veio, a primeira página que abriu e, se chegou por um anúncio ou por uma publicação nossa, o nome dessa campanha. Se subscrever a newsletter, essa origem é enviada com a subscrição, como explica a <a href="/privacidade">política de privacidade</a>. Estes dados apagam-se quando fecha o separador. Ao subscrever, o navegador guarda também o email que escreveu, só até o mostrar na página seguinte, para confirmar que está certo.</p><p>A única cookie que existe é a da área de gestão, usada apenas pela equipa para iniciar sessão.</p>\n<p>Os mapas usam a biblioteca MapLibre e mapas do OpenFreeMap, com dados do OpenStreetMap, sem cookies. Só são carregados nas páginas que têm mapa, e o OpenFreeMap recebe o endereço IP do seu dispositivo para enviar as imagens.</p>`,
  );

export { paginaCookies, paginaMenu, paginaPrivacidade, paginaSobre, paginaTermos };
