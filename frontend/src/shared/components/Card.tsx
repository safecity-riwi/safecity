import type { HTMLAttributes } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement>

export default function Card({
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={`rounded-xl border border-city-border bg-white p-6 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}