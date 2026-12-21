
import { Link } from 'react-router-dom'

type BrandProps = {
  inverse?: boolean
}

export default function Brand({ inverse = false }: BrandProps) {
  const baseUrl = import.meta.env.BASE_URL

  return (
    <Link to="/" className="inline-flex items-center gap-3">
      <div className="flex size-12 items-center justify-center rounded-xl bg-white p-1.5">
        <img
          src={`${baseUrl}brand/barranquilla-coat.svg`}
          alt="Escudo de Barranquilla"
          className="h-full w-full object-contain"
        />
      </div>

      <div>
        <span
          className={`block text-2xl font-bold tracking-tight ${
            inverse ? 'text-white' : 'text-city-dark'
          }`}
        >
          SafeCity
        </span>

        <div className="flex items-center gap-2">
          <img
            src={`${baseUrl}brand/barranquilla-flag.svg`}
            alt="Bandera de Barranquilla"
            className="w-5 rounded-sm"
          />

          <span
            className={`text-xs ${
              inverse ? 'text-green-100' : 'text-slate-600'
            }`}
          >
            Barranquilla
          </span>
        </div>
      </div>
    </Link>
  )
}
