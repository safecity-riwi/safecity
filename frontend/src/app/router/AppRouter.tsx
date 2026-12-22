import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'

import PublicLayout from '../../layouts/PublicLayout'
import CitizenLayout from '../../layouts/CitizenLayout'
import OperatorLayout from '../../layouts/OperatorLayout'
import PlaceholderPage from '../../shared/components/PlaceholderPage'
import HealthCheckPage from '../../pages/public/HealthCheckPage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route
            index
            element={
              <section className="mx-auto max-w-7xl px-6 py-20">
                <h1 className="max-w-3xl text-4xl font-bold text-city-dark sm:text-5xl">
                  Construyamos una mejor Barranquilla.
                </h1>

                <p className="mt-5 max-w-xl text-lg text-slate-600">
                  Reporta problemas urbanos y realiza seguimiento a su solución.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/citizen"
                    className="rounded-lg bg-city-primary px-5 py-3 font-semibold text-white hover:bg-city-dark"
                  >
                    Explorar portal ciudadano
                  </Link>

                  <Link
                    to="/operator"
                    className="rounded-lg border border-city-primary px-5 py-3 font-semibold text-city-dark"
                  >
                    Explorar panel funcionario
                  </Link>
                </div>
              </section>
            }
          />

          {import.meta.env.DEV && (
            <Route path="health-check" element={<HealthCheckPage />} />
          )}

          <Route
            path="login"
            element={<PlaceholderPage title="Iniciar sesión" />}
          />

          <Route
            path="register"
            element={<PlaceholderPage title="Crear cuenta" />}
          />
        </Route>

        <Route path="/citizen" element={<CitizenLayout />}>
          <Route
            index
            element={<PlaceholderPage title="Portal ciudadano" />}
          />

          <Route
            path="reports/new"
            element={<PlaceholderPage title="Nuevo reporte" />}
          />

          <Route
            path="reports"
            element={<PlaceholderPage title="Mis reportes" />}
          />

          <Route
            path="notifications"
            element={<PlaceholderPage title="Notificaciones" />}
          />
        </Route>

        <Route path="/operator" element={<OperatorLayout />}>
          <Route
            index
            element={<PlaceholderPage title="Panel de funcionarios" />}
          />

          <Route
            path="reports"
            element={<PlaceholderPage title="Gestionar reportes" />}
          />

          <Route
            path="statistics"
            element={<PlaceholderPage title="Estadísticas" />}
          />
        </Route>

        <Route
          path="*"
          element={
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-city-surface">
              <h1 className="text-6xl font-bold text-city-dark">404</h1>
              <p>Página no encontrada</p>

              <Link to="/" className="font-semibold text-city-primary underline">
                Volver al inicio
              </Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
