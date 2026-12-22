
import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export default function Input({
  label,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="text-sm font-semibold text-city-ink"
      >
        {label}
      </label>

      <input
        {...props}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`rounded-lg border bg-white px-4 py-3 text-sm outline-none transition-colors focus:ring-2 focus:ring-city-primary/20 ${
          error
            ? 'border-city-red'
            : 'border-city-border focus:border-city-primary'
        } ${className}`}
      />

      {error && (
        <p
          id={`${inputId}-error`}
          className="text-sm text-city-red"
        >
          {error}
        </p>
      )}
    </div>
  )
}
