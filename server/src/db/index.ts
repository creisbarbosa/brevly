import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { env } from '../env.js'
import { links } from './schema.js'

export const pool = new Pool({ connectionString: env.DATABASE_URL })
export const db = drizzle(pool, { schema: { links } })
export { links }
