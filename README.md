# Brev.ly

Encurtador de URLs full-stack, desenvolvido como **Desafio Prático da Fase 1** da pós-graduação Tech Developer 360º (Rocketseat). Cadastre links encurtados, liste, copie, remova, acompanhe a contagem de acessos, exporte um relatório em CSV e seja redirecionado automaticamente ao link original.

> O enunciado completo está em [desafio.md](./desafio.md) e o resumo do layout do Figma em [design.md](./design.md).

## Sumário

- [Visão geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar localmente](#como-rodar-localmente)
- [Back-end (`server`)](#back-end-server)
- [Front-end (`web`)](#front-end-web)
- [Decisões de projeto](#decisões-de-projeto)
- [Checklist do desafio](#checklist-do-desafio)

## Visão geral

```
┌────────────┐   HTTP/JSON   ┌────────────┐   SQL   ┌──────────┐
│  web       │ ────────────► │  server    │ ──────► │ Postgres │
│  React SPA │               │  Fastify   │         └──────────┘
└────────────┘               │            │  S3 API ┌──────────────┐
                             │            │ ──────► │ Cloudflare R2│ ◄── download do CSV (URL pública)
                             └────────────┘         └──────────────┘
```

Fluxo de um link: o usuário cadastra `https://exemplo.com/pagina-muito-longa` com o código `abc`. Ao abrir `<site>/abc`, o front consulta a API, incrementa o contador de acessos e redireciona para a URL original.

## Tecnologias

| Camada | Stack |
| --- | --- |
| Back-end | Node.js, TypeScript, Fastify 5, Zod (validação e tipos), Drizzle ORM, PostgreSQL |
| Armazenamento | Cloudflare R2 (API compatível com S3) via `@aws-sdk/client-s3` |
| Front-end | React 19, Vite, TypeScript, Tailwind CSS 4, React Router, TanStack Query, React Hook Form + Zod, Phosphor Icons, Sonner (toasts) |
| DevOps | Docker (`Dockerfile` multi-stage) e Docker Compose (Postgres local) |

## Estrutura do repositório

```
brevly/
├── server/                 # API (Back-end + DevOps)
│   ├── src/
│   │   ├── db/             # schema Drizzle, conexão e migrations
│   │   ├── routes/links.ts # todas as rotas
│   │   ├── app.ts          # montagem do Fastify (CORS, validação, erros)
│   │   ├── server.ts       # inicialização
│   │   ├── env.ts          # leitura/validação das variáveis de ambiente
│   │   └── storage.ts      # upload do CSV para o R2
│   ├── Dockerfile
│   ├── docker-compose.yml  # Postgres para desenvolvimento
│   ├── drizzle.config.ts
│   └── .env.example
├── web/                    # SPA React
│   ├── src/
│   │   ├── components/     # Button, Input, Logo, LinkForm, LinksList
│   │   ├── pages/          # Home, Redirect, NotFound
│   │   └── lib/api.ts      # cliente HTTP e helpers
│   └── .env.example
├── desafio.md              # enunciado do desafio
└── design.md               # tokens e telas extraídos do Figma
```

## Como rodar localmente

### Pré-requisitos

- Node.js 22+ e npm
- Docker Desktop (para o Postgres)
- Uma conta Cloudflare com um bucket R2 (necessário **apenas** para a exportação de CSV)

### 1. Back-end

```bash
cd server
cp .env.example .env        # preencha os valores (veja abaixo)
docker compose up -d db     # sobe o Postgres em localhost:5432
npm install
npm run db:migrate          # cria as tabelas
npm run dev                 # API em http://localhost:3333
```

Variáveis de ambiente (`server/.env`):

| Variável | Descrição |
| --- | --- |
| `PORT` | Porta da API (ex.: `3333`) |
| `DATABASE_URL` | Conexão Postgres (com o compose: `postgresql://docker:docker@localhost:5432/brevly`) |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare |
| `CLOUDFLARE_ACCESS_KEY_ID` | Access Key ID do token do R2 (32 caracteres) |
| `CLOUDFLARE_SECRET_ACCESS_KEY` | Secret Access Key do token do R2 (64 caracteres) |
| `CLOUDFLARE_BUCKET` | Nome do bucket |
| `CLOUDFLARE_PUBLIC_URL` | URL pública do bucket (ex.: `https://pub-xxxx.r2.dev`) |

> Ao criar o token do R2, o Cloudflare mostra três valores. Use o **Access Key ID** e o **Secret Access Key**, não o "Token value".

### 2. Front-end

```bash
cd web
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

| Variável | Descrição |
| --- | --- |
| `VITE_FRONTEND_URL` | URL pública do front (usada ao copiar o link curto), ex.: `http://localhost:5173` |
| `VITE_BACKEND_URL` | URL da API, ex.: `http://localhost:3333` |

### 3. Docker (imagem da API)

```bash
cd server
docker build -t brevly-server .
docker run --env-file .env -p 3333:3333 brevly-server
```

Dentro do container, use um `DATABASE_URL` alcançável a partir dele (por exemplo `host.docker.internal` em vez de `localhost`). As migrations são executadas à parte com `npm run db:migrate`.

## Back-end (`server`)

### Modelo de dados

Tabela `links`:

| Coluna | Tipo | Observação |
| --- | --- | --- |
| `id` | `uuid` | chave primária (UUID v7) |
| `original_url` | `text` | URL de destino |
| `short_url` | `text` | código curto, **único** |
| `access_count` | `integer` | começa em 0 |
| `created_at` | `timestamptz` | data de criação |

### Endpoints

O identificador usado em todas as operações é a **URL encurtada** (`shortUrl`), de forma consistente.

| Método | Rota | Descrição | Respostas |
| --- | --- | --- | --- |
| `POST` | `/links` | Cria um link. Body: `{ "originalUrl": "https://...", "shortUrl": "abc" }` | `201`, `400` (dados inválidos), `409` (código já existe) |
| `GET` | `/links` | Lista todos os links (mais recentes primeiro) | `200` |
| `GET` | `/links/:shortUrl` | Obtém o link (e a URL original) pelo código | `200`, `404` |
| `PATCH` | `/links/:shortUrl/access` | Incrementa em 1 a contagem de acessos | `200`, `404` |
| `DELETE` | `/links/:shortUrl` | Remove o link | `204`, `404` |
| `POST` | `/links/export` | Gera o CSV, envia ao R2 e devolve `{ "reportUrl": "https://..." }` | `200` |
| `GET` | `/health` | Verificação de saúde | `200` |

Regras de validação:

- `originalUrl` precisa ser uma URL válida.
- `shortUrl` aceita apenas letras, números, `-` e `_` (sem espaços ou caracteres especiais), de 1 a 50 caracteres.
- Duplicidade é garantida pelo banco (índice único + `ON CONFLICT DO NOTHING`), o que evita condição de corrida entre duas requisições simultâneas.

### Exportação de CSV

`POST /links/export`:

1. Lê os links do banco **em lotes de 1.000** (paginação), sem carregar tudo em memória.
2. Gera o CSV em *streaming* com as colunas: `URL original`, `URL encurtada`, `Contagem de acessos`, `Data de criação`.
3. Envia o stream ao R2 por *multipart upload*, com nome aleatório e único (`downloads/<uuid>.csv`).
4. Devolve a URL pública do arquivo (CDN do R2).

### Outros pontos

- **CORS** habilitado.
- **Validação** com Zod integrada ao Fastify (`fastify-type-provider-zod`): os mesmos schemas validam a entrada, tipam o código e serializam as respostas.
- **Erros** de validação retornam `400` com os detalhes; erros inesperados retornam `500` sem vazar informações internas.
- **Migrations** versionadas em `server/src/db/migrations`; o script `npm run db:migrate` as aplica. Para gerar novas após mudar o schema: `npm run db:generate`.
- **Dockerfile** multi-stage: compila o TypeScript em um estágio, instala só dependências de produção em outro e roda como usuário não-root (`node`) na imagem final.

## Front-end (`web`)

### Páginas

| Rota | Página | O que faz |
| --- | --- | --- |
| `/` | Home | Formulário "Novo link" + lista "Meus links" |
| `/:shortUrl` | Redirect | Busca o link na API, incrementa o acesso e redireciona para a URL original |
| qualquer outra | NotFound | "Link não encontrado" (rota inexistente ou código que não existe) |

### Funcionalidades

- **Criar link**: validação no formulário (React Hook Form + Zod). A URL original aceita sem `https://` (o protocolo é adicionado automaticamente). O botão fica desabilitado enquanto os campos estão vazios e mostra um spinner durante o envio. Erros do servidor (como código duplicado) aparecem no campo.
- **Listar**: dados via TanStack Query, com estado de carregamento, estado de erro e *empty state*.
- **Copiar**: copia a URL completa (`VITE_FRONTEND_URL/<código>`) e mostra um toast.
- **Excluir**: pede confirmação e atualiza a lista.
- **Baixar CSV**: chama a API de exportação, mostra loading e abre a URL pública do arquivo. O botão fica desabilitado sem links.
- **Redirecionamento**: o acesso é contado uma única vez (mesmo com o `StrictMode` do React) e o usuário é enviado ao destino após cerca de 1 segundo. Há um link "Acesse aqui" como alternativa.
- **Responsivo e mobile first**: cards empilhados no celular e lado a lado no desktop, seguindo o Figma (paleta, tipografia Open Sans, raios, estados de hover/foco/erro/desabilitado).

## Decisões de projeto

- **Identificador pelo código curto**: deletar e incrementar usam `shortUrl` em vez do `id`, mantendo o padrão em toda a API e no front (o enunciado deixa livre, desde que haja consistência).
- **Contagem atômica**: o incremento é feito no banco (`access_count = access_count + 1`), sem ler e regravar, o que evita perda de contagem sob concorrência.
- **CSV em streaming**: a exportação funciona com muitos registros sem estourar memória.
- **Sem toast/loading no Figma**: esses elementos não existem no layout; foram criados seguindo o mesmo estilo visual.

## Checklist do desafio

**Back-end**
- [x] Criar link (URL curta mal formatada ou já existente é rejeitada)
- [x] Deletar link
- [x] Obter URL original pela URL encurtada
- [x] Listar links
- [x] Incrementar acessos
- [x] Exportar CSV, acessível por CDN (R2), com nome único e listagem performática
- [x] `.env.example`, script `db:migrate`, `Dockerfile`, CORS
- [x] TypeScript, Fastify, Drizzle e Postgres

**Front-end**
- [x] SPA React com Vite e TypeScript
- [x] Criar, listar, deletar, copiar, contar acessos e baixar CSV
- [x] Páginas `/`, `/:url-encurtada` e não encontrado
- [x] Empty state, loading, bloqueio de ações e responsividade
- [x] `.env.example`

## Deploy (observações)

- Em produção, o front precisa servir `index.html` para qualquer rota (*SPA fallback*), senão `/:shortUrl` retorna 404 do servidor de hospedagem.
- Defina `VITE_BACKEND_URL` e `VITE_FRONTEND_URL` com as URLs públicas antes de gerar o build (`npm run build`).
