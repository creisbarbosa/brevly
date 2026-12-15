import { desc, eq, sql } from 'drizzle-orm'
import { stringify } from 'csv-stringify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { Readable } from 'node:stream'
import { z } from 'zod'
import { db, links } from '../db/index.js'
import { uploadCsv } from '../storage.js'

const shortUrlSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[a-zA-Z0-9_-]+$/, 'URL encurtada mal formatada')

const linkSchema = z.object({
  id: z.string(),
  originalUrl: z.string(),
  shortUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
})

const messageSchema = z.object({ message: z.string() })
const paramsSchema = z.object({ shortUrl: z.string() })

export const linksRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/links',
    {
      schema: {
        body: z.object({
          originalUrl: z.string().url(),
          shortUrl: shortUrlSchema,
        }),
        response: { 201: linkSchema, 409: messageSchema },
      },
    },
    async (request, reply) => {
      const { originalUrl, shortUrl } = request.body
      const [created] = await db
        .insert(links)
        .values({ originalUrl, shortUrl })
        .onConflictDoNothing({ target: links.shortUrl })
        .returning()

      if (!created) {
        return reply.status(409).send({ message: 'URL encurtada já existe' })
      }
      return reply.status(201).send(created)
    }
  )

  app.get(
    '/links',
    { schema: { response: { 200: z.object({ links: z.array(linkSchema) }) } } },
    async () => ({
      links: await db.select().from(links).orderBy(desc(links.createdAt)),
    })
  )

  // Exportação (declarada antes das rotas com :shortUrl)
  app.post(
    '/links/export',
    { schema: { response: { 200: z.object({ reportUrl: z.string() }) } } },
    async () => {
      const csv = stringify({
        header: true,
        columns: {
          originalUrl: 'URL original',
          shortUrl: 'URL encurtada',
          accessCount: 'Contagem de acessos',
          createdAt: 'Data de criação',
        },
      })

      // Cursor em lotes: não carrega tudo em memória
      async function* rows() {
        const pageSize = 1000
        for (let offset = 0; ; offset += pageSize) {
          const page = await db
            .select()
            .from(links)
            .orderBy(links.createdAt, links.id)
            .limit(pageSize)
            .offset(offset)
          for (const l of page) {
            yield {
              originalUrl: l.originalUrl,
              shortUrl: l.shortUrl,
              accessCount: l.accessCount,
              createdAt: l.createdAt.toISOString(),
            }
          }
          if (page.length < pageSize) return
        }
      }

      Readable.from(rows()).pipe(csv)
      const reportUrl = await uploadCsv(csv)
      return { reportUrl }
    }
  )

  app.get(
    '/links/:shortUrl',
    {
      schema: {
        params: paramsSchema,
        response: { 200: linkSchema, 404: messageSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .select()
        .from(links)
        .where(eq(links.shortUrl, request.params.shortUrl))
      if (!link) return reply.status(404).send({ message: 'Link não encontrado' })
      return link
    }
  )

  app.patch(
    '/links/:shortUrl/access',
    {
      schema: {
        params: paramsSchema,
        response: { 200: linkSchema, 404: messageSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .update(links)
        .set({ accessCount: sql`${links.accessCount} + 1` })
        .where(eq(links.shortUrl, request.params.shortUrl))
        .returning()
      if (!link) return reply.status(404).send({ message: 'Link não encontrado' })
      return link
    }
  )

  app.delete(
    '/links/:shortUrl',
    {
      schema: {
        params: paramsSchema,
        response: { 204: z.null(), 404: messageSchema },
      },
    },
    async (request, reply) => {
      const deleted = await db
        .delete(links)
        .where(eq(links.shortUrl, request.params.shortUrl))
        .returning({ id: links.id })
      if (deleted.length === 0) {
        return reply.status(404).send({ message: 'Link não encontrado' })
      }
      return reply.status(204).send(null)
    }
  )
}
