import { CircleNotch } from '@phosphor-icons/react'
import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  loading,
  disabled,
  children,
  className = '',
  ...rest
}: Props) {
  const base =
    'inline-flex items-center justify-center font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'
  const styles =
    variant === 'primary'
      ? 'h-12 w-full gap-3 rounded-lg bg-blue-base px-5 text-sm text-white enabled:hover:bg-blue-dark'
      : 'h-8 gap-1.5 rounded px-2 text-xs bg-gray-200 text-gray-500 border border-transparent enabled:hover:border-blue-base [&_svg]:text-gray-600'

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${styles} ${className}`}
      {...rest}
    >
      {loading && <CircleNotch size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function IconButton({
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`flex size-8 items-center justify-center rounded border border-transparent bg-gray-200 text-gray-600 transition enabled:hover:border-blue-base disabled:opacity-50 ${className}`}
      {...rest}
    />
  )
}
