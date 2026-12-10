# Hospedagem de cães

Página pública, em português, que explica a hospedagem. O contato fica no WhatsApp. Quem cuida da casa cadastra tutor e cão em outra página, neste computador. Não há login de tutor.

## Rodar

É preciso Node 20 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://127.0.0.1:5173

A página pública fica na raiz. O cadastro fica em http://127.0.0.1:5173/casa

Os nomes e telefones ficam em `data/cadastro.json`, só nesta máquina. Essa pasta não entra no git.

## WhatsApp

O número da casa fica em `src/contato.ts`, só os dígitos, com DDD. Com o campo vazio, a página explica o contato e o botão não abre conversa nenhuma. Não coloque um número inventado.

## Fora deste corte

Preços editáveis, solicitação, calendário, capacidade calculada e Pix.
