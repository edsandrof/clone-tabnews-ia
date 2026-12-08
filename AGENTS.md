# AGENTS.md

Guia de contexto do projeto para agentes de IA (OpenCode, Claude Code e similares).

## O que é este projeto

**`ia-next`** — um clone do [TabNews](https://www.tabnews.com.br) sendo construído
**usando agentes de IA** (repo original: `github.com/edsandrof/clone-tabnews-ia`).
É um projeto de estudo, no estilo do curso.dev, onde o código é escrito/evoluído
com auxílio de agentes.

## Stack

- **Next.js** (App Router, diretório `app/`)
- **React**
- **JavaScript** (sem TypeScript)
- Gerenciador de pacotes: **npm**

## Comandos

```bash
npm run dev     # servidor de desenvolvimento
npm run build   # build de produção
npm start       # rodar build de produção
npm test        # build + testes de integração (Vitest), desliga o servidor no fim
```

## Convenções e observações

- Idioma do projeto: **português** (UI, mensagens, commits podem ser em PT-BR).
- Todo o código fica sob `app/` (App Router). Novas páginas = novos `page.jsx`
  em subpastas; APIs = `route.js` em `app/api/...`.
- Estilos: CSS global em `app/globals.css` (sem Tailwind, sem CSS Modules).
- Branch principal: `main`, remoto: `origin/main`.
- Ambiente: Windows (PowerShell). Preferir caminhos com `\`.
