import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { createLink, normalizeUrl } from '../lib/api'
import { Button } from './Button'
import { Input } from './Input'

const schema = z.object({
  originalUrl: z
    .string()
    .trim()
    .min(1, 'Informe uma url válida.')
    .refine((v) => {
      try {
        const u = new URL(normalizeUrl(v))
        return u.hostname.includes('.')
      } catch {
        return false
      }
    }, 'Informe uma url válida.'),
  shortUrl: z
    .string()
    .trim()
    .min(1, 'Informe uma url minúscula e sem espaço/caracter especial.')
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Informe uma url minúscula e sem espaço/caracter especial.'
    ),
})

type FormData = z.infer<typeof schema>

export function LinkForm() {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { originalUrl: '', shortUrl: '' },
  })

  const values = watch()
  const empty = !values.originalUrl || !values.shortUrl

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      createLink({ ...data, originalUrl: normalizeUrl(data.originalUrl) }),
    onSuccess: () => {
      reset()
      toast.success('Link salvo com sucesso!')
      queryClient.invalidateQueries({ queryKey: ['links'] })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        setError('shortUrl', { message: 'Essa URL encurtada já existe.' })
        return
      }
      toast.error('Não foi possível salvar o link. Tente novamente.')
    },
  })

  return (
    <form
      onSubmit={handleSubmit((data) => mutation.mutate(data))}
      className="flex flex-col gap-4 md:gap-5"
      noValidate
    >
      <Input
        label="Link original"
        placeholder="www.exemplo.com.br"
        error={errors.originalUrl?.message}
        {...register('originalUrl')}
      />
      <Input
        label="Link encurtado"
        prefix="brev.ly/"
        error={errors.shortUrl?.message}
        {...register('shortUrl')}
      />
      <Button type="submit" disabled={empty} loading={mutation.isPending}>
        Salvar link
      </Button>
    </form>
  )
}
