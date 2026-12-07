# HomeTrack

Protótipo da plataforma web da **HomeTrack**, empresa de administração e gestão de imóveis arrendados em Maputo.

> Delegue a gestão, não o controlo.

Projecto académico (Empreendedorismo e Gestão de Empresas, ISUTC). Todos os dados são fictícios; não existe autenticação, pagamentos nem documentos reais.

## Funcionalidades

**Portal do proprietário**
- Dashboard com imóveis, rendas, valor líquido transferido e ocorrências abertas
- Detalhe do imóvel: visão geral, rendas, despesas, manutenção, inspecções e documentos
- Decomposição da renda: renda recebida, comissão de 10%, IVA de 16% sobre a comissão e valor transferido
- Ocorrências com estados (Aberta → Em andamento → Concluída), cronologia e limite de autorização
- Prestadores avaliados com histórico de desempenho
- Inspecções com checklist, observações e imagens
- Documentos e relatório mensal

**Área do gestor HomeTrack**
- Dashboard da carteira, registo de pagamentos e de novas ocorrências
- Actualização do estado das ocorrências, visível no portal do proprietário

## Tecnologia

React 19, TypeScript, Vite e React Router (HashRouter, compatível com GitHub Pages).

## Executar localmente

```bash
npm install
npm run dev
```

## Deploy

Cada `push` para `main` gera o build e publica no GitHub Pages através de `.github/workflows/deploy.yml`.
Em **Settings → Pages**, a origem deve estar definida como **GitHub Actions**.

## Estrutura

```
src/
  data.ts           dados fictícios e tipos
  lib.tsx           formatação em MT, ícones, badges e ilustrações
  store.tsx         estado da demonstração (ocorrências, pagamentos, janelas)
  components.tsx    componentes partilhados (cartões, tabelas, fluxo da renda)
  shell.tsx         layout, menu lateral, janelas e notificações
  pages/owner.tsx   portal do proprietário
  pages/admin.tsx   área do gestor
```
