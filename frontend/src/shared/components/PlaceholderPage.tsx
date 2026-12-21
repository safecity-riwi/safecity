import { Construction } from 'lucide-react'

type PlaceholderPageProps = {
  title: string
}

export default function PlaceholderPage({
  title,
}: PlaceholderPageProps) {
  return (
    <section className="mx-auto max-w-7xl p-6">
      <h1 className="text-3xl font-bold text-city-dark">
        {title}
      </h1>

      <div className="mt-6 flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-city-border bg-white p-8 text-center">
        <div className="rounded-full bg-city-yellow/20 p-4">
          <Construction size={32} className="text-city-dark" />
        </div>

        <h2 className="text-lg font-semibold text-city-dark">
          En construcción
        </h2>

        <p className="text-sm text-slate-500">
          Funcionalidad pendiente de implementación.
        </p>
      </div>
    </section>
  )
}