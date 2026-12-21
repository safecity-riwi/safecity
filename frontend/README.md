# SafeCity · Frontend

Proyecto académico de Riwi sobre reportes ciudadanos en Barranquilla. No tiene vínculo oficial con la Alcaldía.

## Inicio local

Usa Node.js 24 y npm. Desde la raíz del repositorio, ejecuta en PowerShell lo siguiente.

```powershell
cd frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Abre http://localhost:5173. Mantén ese puerto para que coincida con el origen permitido por NestJS. La navegación funciona sin iniciar el backend.

En `.env`, define `VITE_API_URL=http://localhost:3000/api/v1`. Reinicia Vite si cambias el valor. El cliente usa esa misma dirección local por defecto. Git ignora el archivo. Las variables `VITE_*` son públicas en el navegador y deben estar libres de secretos.

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia Vite con recarga automática |
| `npm run build` | Comprueba TypeScript y genera `dist/` |
| `npm run lint` | Revisa el código con Oxlint |
| `npm run preview` | Sirve la última compilación local |

## Estructura y convenciones

- `src/main.tsx` monta React 19 y `App.tsx` carga React Router DOM desde `src/app/router/`.
- `src/layouts/` contiene el diseño público y el de los portales. Cada portal entrega su menú a `PortalLayout`. React Router muestra la página hija en `Outlet`.
- `src/pages/` agrupa pantallas públicas, ciudadanas y de funcionarios. Se reserva `src/features/` para auth, reports, notifications y statistics. Git omite las carpetas vacías.
- `src/shared/` agrupa componentes, tipos y acceso a la API. Añade hooks y utilidades cuando sean necesarios.
- `src/index.css` define la paleta de Tailwind CSS 4 con `@theme`. Reutiliza clases como `bg-city-primary` y componentes como `Button` y `Card`. Usa Lucide React para iconos, `src/assets/` para recursos importados y `public/brand/` para los símbolos locales.
- Vite procesa Tailwind mediante `@tailwindcss/vite`. La lista explícita de plugins de PostCSS vacía evita cargar configuraciones externas de carpetas superiores.
- Usa componentes funcionales, tipos explícitos para contratos, nombres técnicos en inglés y textos visibles en español.

## Rutas

| Área | Direcciones |
| --- | --- |
| Pública | `/`, `/login`, `/register` |
| Ciudadanía | `/citizen`, `/citizen/reports/new`, `/citizen/reports`, `/citizen/notifications` |
| Funcionarios | `/operator`, `/operator/reports`, `/operator/statistics` |
| Solo desarrollo | `/health-check` |
| Ruta desconocida | Página 404 con enlace al inicio |

La navegación es provisional. Las páginas de negocio están en construcción y las rutas aún son públicas. El backend deberá validar los permisos.

## Diagnóstico de NestJS

Inicia la API siguiendo el [README del backend](../backend/README.md). En desarrollo, abre [Diagnóstico](http://localhost:5173/health-check) y pulsa **Comprobar conexión**. Axios solicita `GET /api/v1/health` con un límite de 10 segundos y respuesta JSON. La pantalla muestra servicio, estado, fecha y tiempo de actividad. Si falla, comprueba la dirección y el origen CORS y pulsa **Reintentar**. En producción esta ruta muestra la página 404.

## Créditos

- [Escudo de Barranquilla](https://commons.wikimedia.org/wiki/File:Escudo_de_Barranquilla.svg), Milenioscuro, Wikimedia Commons, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Bandera de Barranquilla](https://commons.wikimedia.org/wiki/File:Flag_of_Barranquilla.svg), Fibonacci, basada en el trabajo de Carlos E. Thompson, Wikimedia Commons, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
