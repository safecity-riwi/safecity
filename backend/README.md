
# SafeCity API

Backend de SafeCity, una plataforma de reportes ciudadanos desarrollada como proyecto integrador de Riwi.

## Tecnologías

- Node.js 24
- NestJS 12
- TypeScript
- Zod
- Swagger / OpenAPI
- Oxlint
- Prettier

PostgreSQL, TypeORM y JWT se incorporarán en las próximas etapas del proyecto.

## Requisitos previos

- Node.js 24.
- npm.
- Git.
- Visual Studio Code (opcional).

Docker se utilizará posteriormente para la infraestructura y base de datos.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/safecity-riwi/safecity.git
cd safecity
git switch develop
```

La configuración descrita estará disponible en develop después de integrar el Pull Request de SC-013.

Instalar las dependencias:

```bash
cd backend
npm ci
```

## Variables de entorno

Desde la raíz del repositorio, crear una copia de `.env.example` con el nombre `.env`.

Windows PowerShell:

```powershell
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Linux o macOS:

```bash
test -f .env || cp .env.example .env
```

| Variable | Valor de desarrollo | Descripción |
|---|---|---|
| NODE_ENV | development | Entorno de ejecución |
| APP_NAME | SafeCity API | Nombre de la aplicación |
| PORT | 3000 | Puerto del servidor |
| API_PREFIX | api/v1 | Prefijo global de la API |
| CORS_ORIGIN | http://localhost:5173 | Origen autorizado del frontend |

Las variables DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USER, DATABASE_PASSWORD y JWT_SECRET están reservadas para futuras integraciones.

La aplicación valida las variables de entorno mediante Zod.

Nunca se debe versionar el archivo `.env` ni publicar credenciales.

## Ejecutar el backend

Desde la carpeta backend:

```bash
npm run start:dev
```

URL de la API:

http://localhost:3000/api/v1

Documentación Swagger:

http://localhost:3000/docs

Swagger se encuentra habilitado en entornos distintos de producción.

## Scripts principales

| Comando | Descripción |
|---|---|
| npm run start | Ejecutar la aplicación |
| npm run start:dev | Ejecutar en modo desarrollo |
| npm run build | Compilar TypeScript |
| npm run lint | Analizar la calidad del código |
| npm run format | Formatear el código |

El proyecto conserva las herramientas de pruebas generadas inicialmente. Las pruebas unitarias no forman parte de la entrega actual y las pruebas de integración se incorporarán según el alcance acordado.

## Estructura del backend

```text
src/
├── common/
│   └── filters/
├── config/
│   ├── schemas/
│   └── validators/
├── modules/
│   ├── auth/
│   ├── users/
│   ├── reports/
│   ├── categories/
│   ├── evidence/
│   ├── notifications/
│   └── statistics/
├── app.controller.ts
├── app.module.ts
├── app.service.ts
└── main.ts
```

El proyecto adopta un monolito modular con Clean Architecture como propuesta de diseño.

Los módulos funcionales se encuentran inicializados. Sus reglas de negocio se desarrollarán en las issues correspondientes.

## Health endpoint

```http
GET /api/v1/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "service": "safecity-api",
  "timestamp": "2026-12-19T19:06:09.409Z",
  "uptime": 11
}
```

El timestamp corresponde a la fecha y hora UTC de la solicitud.

El uptime representa los segundos de ejecución del proceso.

Este endpoint no verifica todavía la disponibilidad de la base de datos.

## Manejo de errores

El backend utiliza un filtro global de excepciones.

Ejemplo de respuesta HTTP 404:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Cannot GET /api/v1/not-found",
  "timestamp": "2026-12-19T19:06:09.657Z",
  "path": "/api/v1/not-found",
  "method": "GET"
}
```

Los errores internos no exponen detalles sensibles al cliente.

## Validaciones

Para verificar el código:

```bash
npm run format
npm run build
npm run lint
```

Con el servidor iniciado:

```bash
curl -i http://localhost:3000/api/v1/health
curl -i http://localhost:3000/api/v1/not-found
```

En Windows PowerShell se puede utilizar curl.exe.

Resultados esperados:

- Compilación exitosa.
- Lint sin errores.
- Health endpoint con HTTP 200.
- Ruta inexistente con HTTP 404.
- Swagger disponible en desarrollo.

## Convenciones de desarrollo

- Utilizar nombres técnicos en inglés.
- Aplicar principios SOLID.
- Mantener las responsabilidades separadas por módulo.
- Utilizar importaciones compatibles con ESM y NodeNext.
- Trabajar en ramas independientes.
- Crear commits siguiendo Conventional Commits.
- Solicitar revisión antes de integrar cambios a develop.

## Estado del proyecto

Configuración inicial del backend.

Issue: SC-013 — Inicializar backend NestJS y configuración base.

La autenticación, persistencia, reportes ciudadanos y demás funcionalidades se implementarán progresivamente.
