import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { LogoIcon } from '../components/Logo'
import { getLink, incrementAccess } from '../lib/api'
import { NotFound } from './NotFound'

export function Redirect() {
  const { shortUrl = '' } = useParams()
  const [originalUrl, setOriginalUrl] = useState<string>()
  const [notFound, setNotFound] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    // evita contar o acesso duas vezes (StrictMode)
    if (started.current) return
    started.current = true

    getLink(shortUrl)
      .then(async (link) => {
        setOriginalUrl(link.originalUrl)
        await incrementAccess(shortUrl).catch(() => undefined)
        setTimeout(() => window.location.replace(link.originalUrl), 1000)
      })
      .catch(() => setNotFound(true))
  }, [shortUrl])

  if (notFound) return <NotFound />

  return (
    <main className="flex min-h-screen items-center justify-center px-3">
      <div className="flex w-full max-w-[580px] flex-col items-center gap-6 rounded-lg bg-gray-100 px-5 py-12 text-center md:px-12 md:py-16">
        <LogoIcon />
        <h1 className="text-2xl leading-8 font-bold">Redirecionando...</h1>
        <div className="flex flex-col gap-1 text-sm leading-[18px] font-semibold text-gray-500">
          <p className="font-normal">
            O link será aberto automaticamente em alguns instantes.
          </p>
          <p className="font-normal">
            Não foi redirecionado?{' '}
            {originalUrl ? (
              <a href={originalUrl} className="text-blue-base underline">
                Acesse aqui
              </a>
            ) : (
              <span className="text-blue-base underline">Acesse aqui</span>
            )}
          </p>
        </div>
      </div>
    </main>
  )
}
