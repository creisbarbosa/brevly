import { Copy, DownloadSimple, LinkSimple, Trash } from '@phosphor-icons/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  deleteLink,
  displayShort,
  exportCsv,
  fullShortUrl,
  listLinks,
  type Link,
} from '../lib/api'
import { Button, IconButton } from './Button'

function LinkRow({ link }: { link: Link }) {
  const queryClient = useQueryClient()

  const remove = useMutation({
    mutationFn: () => deleteLink(link.shortUrl),
    onSuccess: () => {
      toast.success('Link removido.')
      queryClient.invalidateQueries({ queryKey: ['links'] })
    },
    onError: () => toast.error('Não foi possível remover o link.'),
  })

  async function copy() {
    await navigator.clipboard.writeText(fullShortUrl(link.shortUrl))
    toast.success('Link copiado com sucesso!', {
      description: `O link ${displayShort(link.shortUrl)} foi copiado para a área de transferência.`,
    })
  }

  function handleDelete() {
    if (window.confirm(`Deseja realmente excluir ${displayShort(link.shortUrl)}?`)) {
      remove.mutate()
    }
  }

  return (
    <li className="flex items-center gap-4 border-t border-gray-200 py-3 md:gap-5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <a
          href={`/${link.shortUrl}`}
          target="_blank"
          rel="noreferrer"
          className="truncate text-sm font-semibold text-blue-base"
        >
          {displayShort(link.shortUrl)}
        </a>
        <span className="truncate text-xs text-gray-500">{link.originalUrl}</span>
      </div>
      <span className="shrink-0 text-xs text-gray-500">
        {link.accessCount} {link.accessCount === 1 ? 'acesso' : 'acessos'}
      </span>
      <div className="flex shrink-0 gap-1">
        <IconButton aria-label="Copiar link" onClick={copy}>
          <Copy size={16} />
        </IconButton>
        <IconButton
          aria-label="Excluir link"
          onClick={handleDelete}
          disabled={remove.isPending}
        >
          <Trash size={16} />
        </IconButton>
      </div>
    </li>
  )
}

export function LinksList() {
  const { data: links, isLoading, isError } = useQuery({
    queryKey: ['links'],
    queryFn: listLinks,
  })

  const download = useMutation({
    mutationFn: exportCsv,
    onSuccess: (url) => {
      const a = document.createElement('a')
      a.href = url
      a.download = 'links.csv'
      a.target = '_blank'
      a.click()
    },
    onError: () => toast.error('Não foi possível gerar o relatório.'),
  })

  const isEmpty = !isLoading && !isError && links?.length === 0

  return (
    <section className="flex flex-col gap-4 rounded-lg bg-gray-100 p-6 md:gap-5 md:p-8">
      <header className="flex items-center justify-between">
        <h2 className="text-lg leading-6 font-bold">Meus links</h2>
        <Button
          variant="secondary"
          disabled={isLoading || isEmpty || isError}
          loading={download.isPending}
          onClick={() => download.mutate()}
        >
          {!download.isPending && <DownloadSimple size={16} />}
          Baixar CSV
        </Button>
      </header>

      {isLoading && (
        <div className="flex flex-col items-center gap-3 border-t border-gray-200 pt-4 pb-6">
          <div className="size-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-base" />
          <p className="text-[10px] leading-3.5 text-gray-500 uppercase">
            Carregando links...
          </p>
        </div>
      )}

      {isError && (
        <p className="border-t border-gray-200 pt-4 text-center text-xs text-danger">
          Não foi possível carregar os links.
        </p>
      )}

      {isEmpty && (
        <div className="flex flex-col items-center gap-3 border-t border-gray-200 pt-4 pb-6">
          <LinkSimple size={32} className="text-gray-400" />
          <p className="text-[10px] leading-3.5 text-gray-500 uppercase">
            Ainda não existem links cadastrados
          </p>
        </div>
      )}

      {links && links.length > 0 && (
        <ul className="-mt-1 max-h-[300px] overflow-y-auto">
          {links.map((link) => (
            <LinkRow key={link.id} link={link} />
          ))}
        </ul>
      )}
    </section>
  )
}
