// Estudantes: guia de chegada à UTAD.
import { icone } from "./icones.js";
import { caixaNewsletter, pagina } from "./layout.js";
import { ESTALT } from "./pesquisa.js";
import { GUIAFONTES } from "./util.js";

async function paginaEstudantes(env, url, a = "") {
  // Quartos retirados a 10 dez 2026: a secção fica só com o guia de chegada.
  if (a === "guia") return paginaGuiaEstudante();
  if (a) return null;
  return pagina({
    title: "Estudantes",
    desc: "Guia de chegada à UTAD para estudantes em Vila Real.",
    path: "/estudantes",
    tab: "estudantes",
    body: `<section class="sec t"><h1 class="h1">Estudantes</h1><p class="lead">Para quem chega à UTAD e para quem já cá está.</p></section>\n<section class="sec"><h2 class="h2">Guia de chegada</h2><div class="mt6">${ESTUDANTES_SECCOES.map(([h, d, p, m]) => `<a class="list-row" href="/estudantes/guia#${h}"><span class="ibox v lg">${icone(d)}</span><span class="grow"><span class="b17">${p}<span class="sr">. </span></span><span class="s15 sub">${m}</span></span>${icone("chevron-right", 20, "chev")}</a>`).join("")}</div></section>
${caixaNewsletter(void 0, "estudantes")}`,
  });
}

var ESTUDANTES_SECCOES = [
  ["alojamento", "bed", "Alojamento", "Residências, quartos e contratos"],
  ["transportes", "bus", "Transportes", "Autocarros para o campus"],
  ["saude", "cross", "Saúde", "Centro de saúde e SNS 24"],
  ["papelada", "file-text", "Papelada", "Morada, Finanças e documentos"],
  ["comer-e-sair", "users", "Comer e sair", "Cantinas, cafés e vida académica"],
];

function paginaGuiaEstudante() {
  let e = `<div class="back"><a href="/estudantes">${icone("chevron-left", 20)}<span>Estudantes</span></a></div>\n<section class="sec" style="padding-top:12px"><h1 class="h1">Guia de chegada à UTAD</h1><p class="lead">O essencial para as primeiras semanas em Vila Real.</p></section>\n<section class="sec prose">\n<h2 id="alojamento">Alojamento</h2><p>Comece a procurar cedo: antes do início das aulas a procura é grande. A UTAD tem residências universitárias geridas pelos Serviços de Ação Social; veja as condições e as candidaturas no <a href="https://www.utad.pt" rel="noopener">site da UTAD</a>.</p>\n<ul><li>Visite sempre o quarto antes de pagar qualquer valor.</li><li>Peça contrato escrito e recibo de renda. Os senhorios devem passar recibos eletrónicos no Portal das Finanças.</li><li>Confirme o que está incluído: água, luz, gás e internet.</li></ul>\n${ESTALT}\n<h2 id="transportes">Transportes</h2><p>Os autocarros urbanos ligam o centro da cidade ao campus. Veja as linhas e os horários na aplicação <strong>UrbVR</strong> dos Urbanos de Vila Real. <a href="/util/autocarros">Mais sobre os autocarros</a>.</p>\n<h2 id="saude">Saúde</h2><p>Se não for uma emergência, ligue primeiro para o <strong>SNS 24: 808 24 24 24</strong>. Em caso de emergência, ligue <strong>112</strong>. Pode inscrever-se no centro de saúde da área onde mora. <a href="/util/saude">Saúde e urgências em Vila Real</a>.</p>\n<h2 id="papelada">Papelada</h2><ul><li>Número de contribuinte (NIF): é preciso para contratos, recibos e muitas compras.</li><li>Morada: se mudar de casa, pode alterar a morada do Cartão de Cidadão online, em <a href="https://www.gov.pt" rel="noopener">gov.pt</a>.</li><li>A <a href="/util/loja-do-cidadao">Loja do Cidadão</a> junta vários serviços num só lugar.</li></ul>\n<h2 id="comer-e-sair">Comer e sair</h2><p>As cantinas e bares da UTAD têm refeições a preço social. Para cafés, restaurantes e o que se passa na cidade, veja o <a href="/negocios/categoria/restaurantes-e-cafes">diretório</a> e a <a href="/agenda">agenda</a>.</p>\n${GUIAFONTES}</section>${caixaNewsletter(void 0, "guia-estudante")}`;
  return pagina({
    title: "Guia de chegada à UTAD",
    desc: "Alojamento, transportes, saúde e papelada: o essencial para estudantes que chegam a Vila Real.",
    path: "/estudantes/guia",
    tab: "estudantes",
    body: e,
  });
}

export { paginaEstudantes };
