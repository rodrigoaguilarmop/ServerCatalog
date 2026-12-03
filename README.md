# ServerCatalog

Aplicación web local para registrar, listar, buscar, filtrar, editar y eliminar servidores informáticos. Los datos son ficticios.

## Objetivo académico

Evaluación final individual de un curso de Cursor. El proyecto muestra un desarrollo asistido por el editor, con una arquitectura pequeña, pruebas automatizadas y documentación alineada con el código.

## Funcionalidades

- Listar los servidores registrados.
- Registrar, editar y eliminar un servidor. La eliminación pide confirmación.
- Buscar por nombre o dirección IP.
- Filtrar por ambiente (Todos, Desarrollo, QA o Producción) y combinar ese filtro con la búsqueda.
- Ver el total de servidores, los operativos y los que están en mantención.
- Conservar el catálogo en un archivo JSON después de reiniciar la aplicación.

## Tecnologías

- Node.js 26
- Express 5
- JavaScript
- HTML y CSS
- Persistencia en archivo JSON
- Pruebas con `node:test` y `node:assert`
- Windows y PowerShell, con npm mediante `npm.cmd`

## Requisitos

- Node.js 26 o superior.
- npm, invocado como `npm.cmd` en PowerShell.
- El archivo `package-lock.json` del proyecto.

## Instalación y ejecución

Desde la carpeta del proyecto:

```powershell
npm.cmd ci
npm.cmd start
```

La aplicación queda en [http://127.0.0.1:3000](http://127.0.0.1:3000) y solo escucha en `127.0.0.1`.

Para ejecutar las pruebas:

```powershell
npm.cmd test
```

## Estructura

```text
server.js                     Arranque en 127.0.0.1:3000
src/app.js                    Express, JSON y archivos estáticos
src/routes/servidores.js      Traducción HTTP
src/services/servidores.js    Reglas de negocio
src/validation/servidor.js    Campos, IPv4 y opciones
src/persistence/servidores.js Lectura y escritura del JSON
public/                       Interfaz en español
data/servidores.example.json  Catálogo ficticio de partida
test/                         Pruebas unitarias y de integración
docs/                         Requerimientos, arquitectura y revisiones
AGENTS.md                     Contexto de trabajo para el agente
.cursor/rules/                Reglas persistentes del proyecto
```

`node_modules/` y `data/servidores.json` no forman parte de lo que se versiona. El segundo lo crea la aplicación al iniciarse.

## API REST

Base: `/api/servidores`. Los errores usan `{ "errores": ["mensaje en español"] }`.

| Método | Ruta | Respuesta |
| --- | --- | --- |
| GET | `/api/servidores` | 200 y el arreglo. `q` busca por nombre o IP. `ambiente` puede ser Desarrollo, QA o Producción. |
| GET | `/api/servidores/:id` | 200, o 404 si no existe. |
| POST | `/api/servidores` | 201 y el servidor creado. 400 si la validación falla. 409 si el nombre o la IP ya existen. |
| PUT | `/api/servidores/:id` | 200 con el registro actualizado y el mismo `id`. |
| DELETE | `/api/servidores/:id` | 204, o 404 si no existe. |

El detalle del contrato está en [docs/arquitectura.md](docs/arquitectura.md).

## Datos ficticios

Si `data/servidores.json` no existe, se copia desde [data/servidores.example.json](data/servidores.example.json). El ejemplo trae cuatro servidores: `srv-web-01`, `srv-qa-01`, `srv-db-01` y `srv-app-01`. Si el archivo de ejecución ya existe, no se sobrescribe.

El archivo de ejecución está excluido por [.gitignore](.gitignore). Las pruebas usan archivos temporales y no lo modifican.

## Desarrollo con Cursor

El trabajo siguió [AGENTS.md](AGENTS.md): leer el alcance, cambiar solo la capa necesaria, validar en el backend, ejecutar las pruebas y mantener la documentación.

Las reglas persistentes están en [.cursor/rules/convenciones.mdc](.cursor/rules/convenciones.mdc), [.cursor/rules/api.mdc](.cursor/rules/api.mdc) y [.cursor/rules/pruebas.mdc](.cursor/rules/pruebas.mdc).

Documentos de referencia:

- [docs/requerimiento.md](docs/requerimiento.md)
- [docs/arquitectura.md](docs/arquitectura.md)
- [docs/plan-implementacion.md](docs/plan-implementacion.md)
- [docs/solicitud-cambio-001.md](docs/solicitud-cambio-001.md), filtro por ambiente (SC-001)
- [docs/revision-seguridad.md](docs/revision-seguridad.md)

## Pruebas

En esta revisión, `npm.cmd test` ejecutó 35 pruebas: 35 aprobadas y 0 fallidas. `npm.cmd audit` informó 0 vulnerabilidades.

Esas pruebas cubren los criterios CA-01 a CA-08 de [docs/requerimiento.md](docs/requerimiento.md): listado, alta y persistencia, edición conservando el `id`, eliminación, búsqueda, rechazos de validación y duplicados, datos ficticios y filtro por ambiente.

## Alcance y limitaciones

Incluye una interfaz local, una API REST y un archivo JSON. No incluye autenticación, base de datos externa, Docker, integraciones, monitoreo real ni despliegue. Cualquier persona que pueda llamar al proceso local puede usar la API. El detalle está en [docs/revision-seguridad.md](docs/revision-seguridad.md).
