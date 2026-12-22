import { Link, Outlet } from 'react-router-dom'
import Brand from '../shared/components/Brand'

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-city-surface">
      <header className="border-b border-city-border bg-white">
        <div className="city-stripe" />

        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Brand />

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-city-dark hover:text-city-primary"
            >
              Iniciar sesión
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-city-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-city-dark"
            >
              Registrarse
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-city-border bg-white px-6 py-6 text-center text-sm text-slate-600">
        SafeCity · Proyecto académico de Riwi sin vínculo oficial con la Alcaldía de Barranquilla.
        {import.meta.env.DEV && (
          <Link to="/health-check" className="ml-2 text-city-primary underline">
            Diagnóstico
          </Link>
        )}
      </footer>
    </div>
  )
}
