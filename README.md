<div align="center">

<img src="frontend/public/brand/barranquilla-coat.svg" width="70" alt="Escudo de Barranquilla">

# SafeCity

**Reportes ciudadanos y seguimiento de incidentes urbanos en Barranquilla**

[Guía local](#inicio-local) · [Probar la API](#prueba-un-reporte) · [Diseños](docs/design/mockups/README.md) · [Arquitectura](docs/architecture/architecture.md)

</div>

Un hueco en la carrera 43 puede fotografiarse en segundos. ¿Cómo sabe quien lo reportó si alguien lo atendió? SafeCity reúne la ubicación, la evidencia y el historial bajo un código de seguimiento. El ciudadano puede consultar qué ocurrió y el equipo de atención puede dejar constancia de la reparación.

> Proyecto integrador de **Riwi** en Barranquilla, Colombia. Los funcionarios y las áreas de atención son simulados. SafeCity no tiene vínculo oficial con la Alcaldía ni atiende emergencias.

## Del reporte a la solución

[![Diseño de las pantallas para crear un reporte, consultar los reportes propios y seguir un caso](docs/design/mockups/04-reportes.png)](docs/design/mockups/04-reportes.png)

| Etapa | Qué sucede |
| --- | --- |
| **1. Reportar** | El ciudadano elige una categoría, describe el incidente y señala su ubicación. Recibe un código único y puede adjuntar fotografías mientras el caso esté pendiente. |
| **2. Revisar** | Un funcionario revisa el caso y la sugerencia de área y prioridad. Si lo rechaza, debe justificar la decisión. |
| **3. Atender** | El administrador asigna a un funcionario o el funcionario toma un caso libre en revisión. Solo puede haber una asignación activa por reporte. |
| **4. Resolver y cerrar** | El responsable o el administrador registra una foto de la solución durante la atención. El administrador verifica el resultado y cierra el caso. El propietario conserva el historial. |

<details>
<summary><strong>Ver el panel de funcionarios y el detalle del caso</strong></summary>

![Propuesta del panel de funcionarios](docs/design/mockups/07-panel.png)

![Propuesta de gestión de un reporte](docs/design/mockups/08-gestion.png)

</details>

Los [ocho mockups](docs/design/mockups/README.md) son propuestas generadas con IA. Los datos y mapas son ilustrativos. La aplicación web aún está en desarrollo.

## Estado del proyecto

| Componente | Alcance |
| --- | --- |
| [API REST](backend/README.md) | Registro, autenticación JWT, permisos por rol, categorías, reportes, fotografías protegidas, prioridades, asignaciones e historial. |
| [Avisos e indicadores · SC-020](https://github.com/safecity-riwi/safecity/pull/40) | En revisión para `v0.1.0`. Incluye avisos internos por cambios de estado e indicadores por estado y categoría. Los reportes figuran como «Sin clasificar» hasta definir las zonas. |
| [Aplicación web](frontend/README.md) | Navegación, diseños base y diagnóstico de conexión. Los formularios y paneles funcionales siguen pendientes de integración. |

El piloto cubre huecos, daños en vías, alumbrado público, basuras, drenajes y señalización vial. Una sugerencia de área orienta al funcionario. No envía una solicitud a una entidad externa.

## Inicio local

Necesitas **Git, Node.js 24 con npm, Docker con Compose** y credenciales de desarrollo de **Cloudinary** para iniciar la API. Los comandos usan PowerShell.

### 1. Preparar el entorno

Para una instalación nueva, clona la rama de integración. Si ya trabajas en el repositorio, conserva tu copia local.

```powershell
git clone --branch develop https://github.com/safecity-riwi/safecity.git
Set-Location safecity
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

En el archivo `.env` de la raíz completa los siguientes valores antes de iniciar Docker.

| Variable | Valor local |
| --- | --- |
| `DATABASE_PASSWORD` | Contraseña de PostgreSQL para el primer inicio del volumen |
| `JWT_SECRET` | Secreto aleatorio de al menos 32 caracteres |
| `SEED_DEMO_PASSWORD` | Contraseña de al menos 12 caracteres para las cuentas de demostración |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credenciales de un mismo entorno de Cloudinary |

Mantén `NODE_ENV=development` para usar los datos de demostración. Guarda las credenciales solo en el entorno local del servidor. Las variables `VITE_*` son visibles en el navegador.

### 2. Iniciar PostgreSQL y la API

Desde la raíz, con Docker en ejecución, inicia la base y espera a que esté disponible.

```powershell
docker compose --env-file .env -f infrastructure/compose.yaml up -d --wait
Set-Location backend
npm ci
npm run migration:run
npm run seed
npm run start:dev
```

El comando `seed` carga roles, categorías y usuarios de demostración. Comprueba que [la API](http://localhost:3000/api/v1/health) responde con `status: ok` y abre [Swagger](http://localhost:3000/docs).

### 3. Iniciar la web

Abre una segunda terminal en la raíz del repositorio.

```powershell
Set-Location frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Abre [SafeCity](http://localhost:5173) y usa [Comprobar conexión](http://localhost:5173/health-check) en desarrollo. Si Vite cambia de puerto, revisa `CORS_ORIGIN` en la raíz y `VITE_API_URL` en el [entorno del frontend](frontend/.env.example).

## Prueba un reporte

En [Swagger](http://localhost:3000/docs), usa `POST /auth/login` con la cuenta indicada y la contraseña de demostración. Copia el valor de `accessToken` en **Authorize**. Cambia el token al cambiar de rol. Las rutas de la tabla usan el prefijo `/api/v1`.

| Cuenta de prueba | Recorrido |
| --- | --- |
| `citizen@example.com` | Consulta `GET /categories`, usa una categoría en `POST /reports` y guarda el `id` de la respuesta. |
| `admin@example.com` | Pasa el caso a `in_review` con `PATCH /reports/{id}/status`. Consulta `GET /users/operators` y envía el `operatorId` a `POST /reports/{id}/assignments`. |
| `operator@example.com` | Si eres el asignado, pasa a `in_progress`, adjunta una imagen de prueba de tipo `resolution` en `POST /reports/{id}/evidence` y cambia el estado a `resolved`. |
| `admin@example.com` | Verifica la evidencia y cambia el estado a `closed`. |
| `citizen@example.com` | Consulta `GET /reports/{id}/history` y comprueba los seis movimientos desde `pending` hasta `closed`. |

Usa el UUID del reporte en `{id}`. El código de seguimiento identifica el caso para el ciudadano. La carga de imágenes usa Cloudinary, así que utiliza fotografías de prueba sin información personal.

## Arquitectura y tecnologías

![NestJS](https://img.shields.io/badge/NestJS_12-B91C45?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-245FA3?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-315B7D?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React_19-172A3A?logo=react&logoColor=61DAFB)
![Docker](https://img.shields.io/badge/Docker-1261A0?logo=docker&logoColor=white)

El backend es un **monolito modular**. Cada módulo separa las reglas de dominio, los casos de uso, la persistencia y los controladores HTTP. La API autoriza cada operación según el rol y su relación con el reporte.

```mermaid
flowchart LR
    Web["React · Vite · Tailwind CSS"] -->|HTTP| API["API NestJS"]
    Swagger["Swagger UI"] -->|HTTP| API
    API -->|TypeORM| DB[("PostgreSQL")]
    API -->|Fotografías| Cloud["Cloudinary"]
```

| Para explorar | Documentación |
| --- | --- |
| Producto | [Reglas de negocio](docs/requirements/business-rules.md) · [Historias de usuario](docs/requirements/user-stories.md) |
| Diseño técnico | [Módulos](docs/architecture/module-design.md) · [Decisiones de arquitectura](docs/adr/) |
| API | [Contratos REST](docs/architecture/api-contracts.md) · [OpenAPI](docs/architecture/openapi.yaml) |
| Base de datos | [Diagrama entidad-relación](docs/database/erd.md) · [Diccionario de datos](docs/database/data-dictionary.md) · [Docker Compose](infrastructure/README.md) |

## Equipo y colaboración

**SafeCity Riwi · Barranquilla** · [Organización](https://github.com/safecity-riwi) · [Contribuciones](https://github.com/safecity-riwi/safecity/graphs/contributors)

El equipo trabaja en ramas por tarea y envía los cambios a `develop` mediante pull requests. Las versiones estables se integran en `main` después de la revisión.

[Guía para contribuir](CONTRIBUTING.md) · [Registro del uso de IA](docs/ai-usage/) · [Créditos de los símbolos de Barranquilla](frontend/README.md#créditos)
