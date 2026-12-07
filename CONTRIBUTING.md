# Contribuir para o Vila Real Online

Obrigado por querer ajudar. O projeto é mantido por uma pessoa, por isso as contribuições pequenas, claras e fáceis de rever são as que entram mais depressa.

## Contribuir com conteúdo

Não precisa de saber programar. Em [Issues](../../issues/new/choose) pode:

- propor um evento;
- propor ou corrigir um negócio;
- apontar um erro numa página.

Regras do conteúdo:

1. **Fonte obrigatória.** Indique a página oficial, a publicação do organizador ou outro sítio onde a informação se possa confirmar. Sem fonte, a proposta não é publicada.
2. **Útil e positivo.** O guia não publica política nem crime.
3. **Só o concelho de Vila Real.**
4. **Sem dados pessoais.** Não escreva números de telefone ou emails de particulares numa issue, que é pública. Para isso use o formulário do site ou o email contacto@vilareal.online.

Cada proposta é verificada antes de entrar no site. Propor não garante a publicação.

## Contribuir com código

1. Para mudanças que não sejam triviais, abra primeiro uma issue a descrever a ideia. Evita trabalho que depois não entra.
2. Faça um fork, crie um ramo e abra o pull request para `main`.
3. Um pull request trata de um só assunto e explica o porquê, o que muda e como testou.
4. Teste localmente com `npx wrangler dev` e uma base D1 local (veja o README).

O que um pull request tem de respeitar:

- **Nunca** inclua ficheiros `.dev.vars`, `wrangler.jsonc`, chaves, tokens, palavras-passe ou dados reais de pessoas. Nos exemplos use valores fictícios como `nome@exemplo.pt`.
- O site tem uma política de segurança de conteúdo (CSP) imposta: nada de `<script>` dentro do HTML nem atributos `onclick`. Um domínio externo novo tem de ser acrescentado à constante `CSP` em `src/seo.js`.
- Uma página pública não deve ler tabelas inteiras da base de dados a cada visita.
- Os textos do site são em português de Portugal.

Pode usar ferramentas de IA para escrever código, como nós usamos. Quem abre o pull request responde por ele: leia, teste e perceba o que está a propor.

## Licença das contribuições

Ao contribuir, aceita que o seu código fica licenciado com a AGPL-3.0 e os seus textos com a CC BY-SA 4.0, como o resto do projeto.

## Segurança

Não abra issues públicas sobre falhas de segurança. Veja o [SECURITY.md](SECURITY.md).

## Contacto

contacto@vilareal.online
