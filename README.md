# Luiz Antonio Ribeiro de Santana — Página Pessoal Acadêmica

Site pessoal acadêmico do **Prof. Dr. Luiz Antonio Ribeiro de Santana** (Departamento de Matemática — DMAT, Universidade Federal do Paraná — UFPR), mantido de forma independente dos servidores institucionais em **`https://lars29-ufpr.github.io/`**.

## Estrutura de Arquivos

```text
lars29-ufpr.github.io/
├── index.html              # Estrutura semântica, SEO, Open Graph e JSON-LD
├── css/style.css           # Sistema visual dark editorial ("laboratório matemático")
├── js/
│   ├── app.js              # Renderização dinâmica, filtros, BibTeX e contador GoatCounter
│   ├── i18n.js             # Detecção automática de locale + 12 idiomas (fallback inglês)
│   └── phase-hero.js       # Retrato de fase 2D (RK4) interativo no Canvas
├── data/
│   ├── links.json          # E-mail, perfis acadêmicos (Lattes, ORCID, Scholar) e analytics
│   ├── software.json       # Vitrine da Suíte EDO (dfieldX, pplaneX, dplane, Palantir) e arquivados (Retrat)
│   └── publications.json   # Artigos, submissões, livro e registros BibTeX
├── i18n/                   # 12 idiomas completos (pt-br, en, es, fr, de, it, ca, ru, bg, uk, ja, zh-cn)
└── assets/                 # Retrato otimizado (avatar.webp/jpg), ícones, favicon.svg e og-card.png
```

## Como Atualizar Sem Mexer no Layout

Você pode editar qualquer arquivo JSON abaixo diretamente pelo navegador no GitHub (botão de lápis **Edit**) e fazer commit na branch `main` — o GitHub Pages publica a atualização automaticamente em cerca de 1 minuto.

### 1. Adicionar Lattes, ORCID, Google Scholar ou redes opcionais
Edite [`data/links.json`](data/links.json) substituindo os placeholders:
- `[INSERIR_URL_LATTES]` → link do seu Currículo Lattes
- `[INSERIR_URL_ORCID]` → link do seu ORCID (ex.: `https://orcid.org/0000-0000-0000-0000`)
- `[INSERIR_URL_SCHOLAR]` → link do seu Google Scholar
- `[OPCIONAL]` → links opcionais de LinkedIn / ResearchGate (ficam ocultos automaticamente enquanto não preenchidos)

### 2. Atualizar ou adicionar publicações
Edite [`data/publications.json`](data/publications.json):
- Para atualizar o manuscrito da **C.Q.D.**, preencha os campos `"title"`, `"url"` e `"bibtex"` do item `cqd-2026-submission`.
- Para novos trabalhos, basta duplicar um bloco dentro de `"publications"` com `"type": "article" | "submission" | "book"`.

### 3. Atualizar softwares (ex.: Palantir Dynamica)
Edite [`data/software.json`](data/software.json) alterando `"status"` de `"development"` para `"live"` e preenchendo `"webUrl"` e `"repoUrl"`.

### 4. Ativar o contador discreto de visitas (GoatCounter)
O rodapé já vem pronto para o **GoatCounter** (gratuito, open-source e sem cookies, o mesmo usado no `suite-edo`):
1. Acesse [goatcounter.com](https://www.goatcounter.com/) e crie o site com o código `lars29-ufpr` (ou outro nome e atualize `"goatcounterSite"` em [`data/links.json`](data/links.json)).
2. Em **Settings → Site**, marque **Allow adding visitor counts on your website**.
3. Caso o visitante use adblocker ou o contador ainda não esteja ativo, ele permanece oculto silenciosamente sem quebrar o layout.

### 5. Atualizar traduções (12 idiomas)
Os textos de cada idioma ficam isolados em `i18n/<codigo>.json`. O site detecta automaticamente `navigator.languages` / `navigator.language`, aceita `?lang=en` (ou qualquer um dos 12 códigos) na URL, salva escolhas manuais em `localStorage` e usa inglês (`en`) como fallback padrão.

## Visualização Local

```bash
python3 -m http.server 8080
# Abra http://localhost:8080
```
