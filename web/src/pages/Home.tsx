import { LinkForm } from '../components/LinkForm'
import { LinksList } from '../components/LinksList'
import { Logo } from '../components/Logo'

export function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[980px] flex-col gap-6 px-3 py-8 md:gap-8 md:px-4 md:pt-22 md:pb-10">
      <Logo className="self-center md:self-start" />
      <div className="flex flex-col items-start gap-3 md:flex-row md:gap-5">
        <section className="flex w-full flex-col gap-5 rounded-lg bg-gray-100 p-6 md:w-[380px] md:shrink-0 md:gap-6 md:p-8">
          <h1 className="text-lg leading-6 font-bold">Novo link</h1>
          <LinkForm />
        </section>
        <div className="w-full md:flex-1">
          <LinksList />
        </div>
      </div>
    </main>
  )
}
