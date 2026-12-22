# SafeCity — Infrastructure

Configuración de infraestructura local para el desarrollo de SafeCity.

## Tecnologías

- Docker.
- Docker Compose.
- PostgreSQL 16.

## Requisitos

- Docker Desktop o una instalación equivalente de Docker con Compose.
- Archivo `.env` configurado desde `.env.example` en la raíz del repositorio.

## Iniciar PostgreSQL

Desde la raíz del proyecto, ejecutar:

```powershell
docker compose --env-file .env -f infrastructure/compose.yaml up -d
```

## Verificar el servicio

```powershell
docker ps
docker logs safecity-db --tail 30
```

El contenedor debe estar en estado healthy.

## Configuración de desarrollo

| Propiedad | Valor |
|---|---|
| Contenedor | safecity-db |
| Motor | PostgreSQL 16 |
| Host | localhost |
| Puerto predeterminado | 5432 |
| Base de datos | safecity |
| Volumen | safecity_postgres_data |

Las credenciales se configuran mediante variables de entorno.

## Detener el servicio

```powershell
docker compose --env-file .env -f infrastructure/compose.yaml down
```

El volumen conserva los datos después de detener o recrear el contenedor.

No utilizar `down -v` salvo que se desee eliminar intencionalmente los datos.

## Seguridad

- No versionar el archivo `.env`.
- No almacenar contraseñas directamente en Compose.
- El puerto de PostgreSQL se publica únicamente en la interfaz local.
- Esta configuración está destinada al desarrollo, no a producción.

## Issue relacionada

SC-015 — Configuración de base de datos, Docker y migraciones.
