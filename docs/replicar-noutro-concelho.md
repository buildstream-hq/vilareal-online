# Replicar noutro concelho

Este código foi feito para Vila Real, mas serve de base ao guia de qualquer concelho. Estes são os pontos a mudar.

## 1. Nome, domínio e imagem

O nome «Vila Real Online», o logótipo e o domínio não fazem parte da licença. Escolha os seus e substitua:

- as constantes `SITE`, `BRAND` e `FB` no início de `src/seo.js`, e `SITE` e `EMAIL_CONTACTO` em `src/site/base.js`;
- as imagens `og.png` e `icon-180.png`;
- os endereços de email de envio e de contacto (procure por `vilareal.online` no código).

## 2. Textos próprios do concelho

Os títulos e as descrições das páginas (`META` em `src/seo.js`), as perguntas frequentes (`FAQ_ITENS`, também em `src/seo.js`) e os textos de `src/site/util.js`, `src/site/estudantes.js` e `src/site/textos.js` falam de Vila Real. Reescreva-os para o seu concelho, só com factos que consiga confirmar.

## 3. Dados locais

- **Tempo:** a previsão vem do IPMA com o identificador de Vila Real (`1171400`, em `src/site/inicio.js`). Troque pelo do seu concelho.
- **Mapa:** mude as coordenadas do centro do mapa em `src/site/scripts-cliente.js`.
- **Chave IndexNow:** gere uma chave sua e substitua `INDEXNOW_KEY`.
- **Resend:** o identificador do segmento de contactos em `contactoResend` (`src/site/newsletter.js`) é o nosso. Ponha o seu ou retire essa função.

## 4. Base de dados

Crie a base com `schema.sql`. Ela começa vazia: os eventos, os negócios, os contactos úteis e os avisos são seus para recolher e verificar. Os nossos dados não são distribuídos.

## 5. A regra que pedimos que mantenha

Publique só o que confirmou numa fonte e mostre a fonte. É o que faz um guia local merecer confiança.

## 6. Licença

O código é AGPL-3.0. Se puser online uma versão alterada, tem de disponibilizar o código das suas alterações a quem usa o seu site. Um agradecimento com ligação para este repositório é bem-vindo.
