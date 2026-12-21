import { CircleAlert } from 'lucide-react'
import Button from './Button'

type ErrorStateProps = {
  message?: string
  onRetry?: () => void
}

export default function ErrorState({
  message = 'No fue posible cargar la información.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-xl border border-red-200 bg-red-50 p-6 text-center"
    >
      <CircleAlert className="size-8 text-city-red" />

      <p className="text-sm text-city-red">
        {message}
      </p>

      {onRetry && (
        <Button onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}