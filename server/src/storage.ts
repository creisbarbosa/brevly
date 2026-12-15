import { S3Client } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { randomUUID } from 'node:crypto'
import { PassThrough, type Readable } from 'node:stream'
import { env } from './env.js'

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
})

/** Faz upload de um stream CSV para o R2 e devolve a URL pública. */
export async function uploadCsv(stream: Readable) {
  const key = `downloads/${randomUUID()}.csv`
  const pass = new PassThrough()
  const upload = new Upload({
    client: r2,
    params: {
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: key,
      Body: pass,
      ContentType: 'text/csv',
    },
  })
  stream.pipe(pass)
  await upload.done()
  return `${env.CLOUDFLARE_PUBLIC_URL.replace(/\/$/, '')}/${key}`
}
