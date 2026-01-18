# Conferência de Guias — Bonecos (Vite)

Projeto pronto para subir no **GitHub** e fazer deploy na **Vercel**.

## Rodar local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy na Vercel

1. Suba este projeto para um repositório no GitHub.
2. Na Vercel: **New Project** → selecione o repositório.
3. A Vercel normalmente detecta Vite automaticamente.
   - Build Command: `npm run build`
   - Output Directory: `dist`

## GitHub Pages (opcional)

Este projeto já vem com `base: './'` no `vite.config.js`, o que ajuda em deploys estáticos.

Passos:
1. No GitHub: Settings → Pages
2. Source: GitHub Actions (recomendado) **ou** faça upload do conteúdo de `dist` num branch `gh-pages`.

Se quiser que eu ajuste para GH Actions automaticamente, eu monto o workflow para você.
