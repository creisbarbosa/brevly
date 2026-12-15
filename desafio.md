# Desafio Prático: Brev.ly (Rocketseat FTR – Fase 1)

URL: https://ftr.rocketseat.com.br/projects/td-360-desafio-pratico-da-fase-1-brev-ly
Figma: https://www.figma.com/community/file/1477335071553579816
Exemplo final: https://www.youtube.com/watch?v=asZn42mUOmw
Referência (Upload Widget): https://github.com/rocketseat-education/ftr-pos-360-upload-widget-web e https://github.com/rocketseat-education/ftr-pos-360-upload-widget-server

Aplicação FullStack de encurtador de URL: cadastro, listagem e remoção de links, relatório de acessos (CSV) e redirecionamento. Áreas: Frontend, Backend, DevOps.

## Back-end (pasta `server`)
- Criar link
  - Não permitir URL encurtada mal formatada
  - Não permitir URL encurtada já existente
- Deletar link
- Obter URL original a partir da encurtada
- Listar todas as URLs
- Incrementar acessos de um link
- Exportar links em CSV
  - Acessível via CDN (S3, Cloudflare R2, etc.)
  - Nome aleatório e único para o arquivo
  - Listagem performática
  - Campos: URL original, URL encurtada, contagem de acessos, data de criação
- Banco: Postgres
- Usar `id` OU URL encurtada para deletar/incrementar, mas de forma consistente (impacta o front)
- `.env.example` obrigatório:
  ```env
  PORT=
  DATABASE_URL=

  CLOUDFLARE_ACCOUNT_ID=""
  CLOUDFLARE_ACCESS_KEY_ID=""
  CLOUDFLARE_SECRET_ACCESS_KEY=""
  CLOUDFLARE_BUCKET=""
  CLOUDFLARE_PUBLIC_URL=""
  ```
- Script com a chave exata `db:migrate` que executa as migrations
- `Dockerfile` seguindo boas práticas
- Habilitar CORS
- Obrigatório: TypeScript, Fastify, Drizzle, Postgres

## Front-end (pasta `web`)
- Mesmas funcionalidades (criar, validar formato, não duplicar, deletar, obter original, listar, incrementar acessos, baixar CSV)
- SPA React com Vite (sem framework), TypeScript
- Seguir o Figma fielmente; começar pela aba Style Guide; mobile first
- UX: empty state, ícones de loading, bloqueio de ações conforme estado
- Responsivo (desktop e celular)
- Páginas:
  - `/`: formulário de cadastro + listagem
  - `/:url-encurtada`: busca na API e redireciona
  - Qualquer outra rota / URL inexistente: página de não encontrado
- `.env.example`:
  ```env
  VITE_FRONTEND_URL=
  VITE_BACKEND_URL=
  ```
- Opcionais: TailwindCSS, React Query, React Hook Form, Zod

## Entrega
- Repositório GitHub público com as subpastas `web` e `server` (server = Back-end + DevOps)
- Código obrigatório na branch principal; extras (SSR, OpenGraph, upload de imagem, interface otimista) em outra branch
- Enviar o link do repositório na plataforma
