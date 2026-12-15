import { Warning } from '@phosphor-icons/react'
import { forwardRef, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  prefix?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, prefix, error, id, ...rest },
  ref
) {
  const inputId = id ?? label
  return (
    <div className="group flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className={`text-[10px] leading-3.5 uppercase transition-colors ${
          error ? 'text-danger' : 'text-gray-500 group-focus-within:text-blue-base'
        }`}
      >
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-0.5 rounded-lg px-4 text-sm outline-none ${
          error
            ? 'border-[1.5px] border-danger'
            : 'border border-gray-300 focus-within:border-[1.5px] focus-within:border-blue-base'
        }`}
      >
        {prefix && <span className="text-gray-400 select-none">{prefix}</span>}
        <input
          ref={ref}
          id={inputId}
          className="h-full min-w-0 flex-1 bg-transparent text-gray-600 outline-none placeholder:text-gray-400"
          {...rest}
        />
      </div>
      {error && (
        <p className="flex items-center gap-2 text-xs text-gray-500">
          <Warning size={16} className="shrink-0 text-danger" />
          {error}
        </p>
      )}
    </div>
  )
})
