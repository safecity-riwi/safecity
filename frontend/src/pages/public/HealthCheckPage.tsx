import { useState } from 'react'
import { CheckCircle } from 'lucide-react'

import { getHealth } from '../../shared/api/health.api'
import type { HealthResponse } from '../../shared/types/health'

import Button from '../../shared/components/Button'
import Card from '../../shared/components/Card'
import LoadingState from '../../shared/components/LoadingState'
import ErrorState from '../../shared/components/ErrorState'

export default function HealthCheckPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  async function checkConnection() {
    setLoading(true)
    setError(false)
    setHealth(null)

    try {
      const data = await getHealth()
      setHealth(data)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold text-city-dark">
        Diagnóstico de conexión
      </h1>

      <Card className="mt-6">
        <Button
          onClick={checkConnection}
          disabled={loading}
        >
          Comprobar conexión
        </Button>

        {loading && (
          <LoadingState message="Conectando con SafeCity API..." />
        )}

        {error && (
          <div className="mt-5">
            <ErrorState
              message="No se pudo verificar la conexión con el servidor."
              onRetry={checkConnection}
            />
          </div>
        )}

        {health && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5"
          >
            <div className="flex items-center gap-2 font-semibold text-city-primary">
              <CheckCircle size={22} />
              Conexión exitosa
            </div>

            <dl className="mt-4 space-y-2 wrap-anywhere text-sm text-city-ink">
              <dt className="font-semibold">Servicio</dt>
              <dd>{health.service}</dd>

              <dt className="font-semibold">Estado</dt>
              <dd>{health.status}</dd>

              <dt className="font-semibold">Fecha y hora del servidor</dt>
              <dd><time dateTime={health.timestamp}>{health.timestamp}</time></dd>

              <dt className="font-semibold">Tiempo de actividad</dt>
              <dd>{health.uptime} segundos</dd>
            </dl>
          </div>
        )}
      </Card>
    </section>
  )
}
