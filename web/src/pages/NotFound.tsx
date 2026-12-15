import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-3">
      <div className="flex w-full max-w-[580px] flex-col items-center gap-6 rounded-lg bg-gray-100 px-5 py-12 text-center md:px-12 md:py-16">
        <span
          aria-label="404"
          className="text-[88px] leading-[85px] font-bold tracking-tighter text-blue-base"
          style={{ textShadow: '3px 0 #b12c4d' }}
        >
          404
        </span>
        <h1 className="text-2xl leading-8 font-bold">Link não encontrado</h1>
        <p className="text-sm leading-[18px] text-gray-500">
          O link que você está tentando acessar não existe, foi removido ou é uma URL
          inválida. Saiba mais em{' '}
          <Link to="/" className="text-blue-base underline">
            brev.ly
          </Link>
          .
        </p>
      </div>
    </main>
  )
}
