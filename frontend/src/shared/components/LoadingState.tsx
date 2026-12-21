import { LoaderCircle } from 'lucide-react'

type LoadingStateProps = {
  message?: string
}

export default function LoadingState({
  message = 'Cargando información...',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 p-8"
    >
      <LoaderCircle className="size-8 animate-spin text-city-primary" />

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  )
}