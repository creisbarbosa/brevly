import axios from 'axios'

export const FRONTEND_URL: string =
  import.meta.env.VITE_FRONTEND_URL ?? window.location.origin

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3333',
})

export type Link = {
  id: string
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: string
}

/** Texto exibido para o link curto, ex.: "brev.ly/abc". */
export const displayShort = (shortUrl: string) => `brev.ly/${shortUrl}`

/** URL completa que é copiada para a área de transferência. */
export const fullShortUrl = (shortUrl: string) =>
  `${FRONTEND_URL.replace(/\/$/, '')}/${shortUrl}`

export const normalizeUrl = (value: string) =>
  /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`

export const listLinks = async () =>
  (await api.get<{ links: Link[] }>('/links')).data.links

export const createLink = async (data: { originalUrl: string; shortUrl: string }) =>
  (await api.post<Link>('/links', data)).data

export const deleteLink = async (shortUrl: string) => {
  await api.delete(`/links/${encodeURIComponent(shortUrl)}`)
}

export const getLink = async (shortUrl: string) =>
  (await api.get<Link>(`/links/${encodeURIComponent(shortUrl)}`)).data

export const incrementAccess = async (shortUrl: string) =>
  (await api.patch<Link>(`/links/${encodeURIComponent(shortUrl)}/access`)).data

export const exportCsv = async () =>
  (await api.post<{ reportUrl: string }>('/links/export')).data.reportUrl
