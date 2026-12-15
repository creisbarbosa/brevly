import { LinkSimple } from '@phosphor-icons/react'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 text-blue-base ${className}`}>
      <LinkSimple size={24} weight="bold" />
      <span className="text-xl leading-6 font-bold">brev.ly</span>
    </div>
  )
}

export function LogoIcon() {
  return <LinkSimple size={48} weight="bold" className="text-blue-base" />
}
