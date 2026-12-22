import { NavLink, Outlet } from 'react-router-dom'
import Brand from '../shared/components/Brand'

type NavigationItem = {
  label: string
  to: string
}

type PortalLayoutProps = {
  title: string
  navigation: NavigationItem[]
}

export default function PortalLayout({
  title,
  navigation,
}: PortalLayoutProps) {
  return (
    <div className="min-h-screen bg-city-surface lg:flex">
      <aside className="flex flex-col bg-city-dark text-white lg:min-h-screen lg:w-64 lg:shrink-0">
        <div className="city-stripe" />

        <div className="p-5">
          <Brand inverse />

          <p className="mt-8 border-t border-white/20 pt-5 text-sm font-medium text-green-100">
            {title}
          </p>

          <nav
            aria-label="Navegación del portal"
            className="mt-4 flex flex-wrap gap-2 lg:flex-col"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `rounded-lg border-l-4 px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-city-yellow bg-white/15 text-white'
                      : 'border-transparent text-green-100 hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <footer className="mt-auto border-t border-white/20 p-5 text-xs text-green-100">
          Proyecto académico de Riwi sin vínculo oficial con la Alcaldía de Barranquilla.
        </footer>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  )
}
