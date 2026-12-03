# Arquitectura — ServerCatalog

## Propuesta

Una sola aplicación Node.js. Express expone la API y sirve la interfaz estática. El navegador no accede al archivo JSON: toda escritura pasa por validación y reglas de negocio.

La dependencia de ejecución es Express. Las pruebas usan `node:test` y `node:assert/strict`, incluidos en Node.js. El código es CommonJS.

El proceso escucha solo en `127.0.0.1:3000`.

## Estructura de directorios

```text
server.js                          Arranque y enlace a 127.0.0.1:3000
src/app.js                         Express, JSON y archivos estáticos
src/routes/servidores.js           HTTP: códigos y forma de la respuesta
src/services/servidores.js         Unicidad, altas, edición y bajas
src/validation/servidor.js         Campos obligatorios, IPv4 y opciones
src/persistence/servidores.js      Lectura y escritura del JSON
public/index.html                  Interfaz
public/styles.css                  Presentación adaptable
public/app.js                      Listado, formulario, búsqueda, filtro y confirmación
data/servidores.example.json       Catálogo ficticio versionado
data/servidores.json               Datos de ejecución (no se versiona)
test/                              Pruebas unitarias y de integración
```

## Responsabilidades

| Módulo | Hace | No hace |
| --- | --- | --- |
| Rutas | Traducir HTTP y delegar | Validar reglas ni escribir el archivo |
| Validación | Revisar forma y opciones; devolver mensajes | Consultar duplicados ni persistir |
| Servicio | Aplicar unicidad y coordinar el caso de uso | Conocer `req` o `res` |
| Persistencia | Leer y escribir el arreglo completo | Decidir si el dato es válido |
| `public/` | Mostrar, buscar, filtrar por ambiente y pedir confirmación al eliminar | Ser la fuente de la validación |

Si `data/servidores.json` no existe, la persistencia lo crea a partir del ejemplo. Las pruebas usan un archivo temporal y lo restauran al terminar.

## Modelo de datos

```json
{
  "id": "uuid",
  "nombre": "srv-web-01",
  "ip": "10.0.0.11",
  "sistemaOperativo": "Linux",
  "ambiente": "Desarrollo",
  "estado": "Operativo"
}
```

`id` es un UUID generado con `crypto.randomUUID()`. En un alta o una edición se ignora el `id` enviado por el cliente. No hay otros campos.

Datos iniciales de demostración, cuatro registros ficticios. La inicialización los copia solo si aún no existe el archivo de ejecución:

| nombre | ip | sistemaOperativo | ambiente | estado |
| --- | --- | --- | --- | --- |
| srv-web-01 | 10.0.0.11 | Linux | Desarrollo | Operativo |
| srv-qa-01 | 10.0.1.21 | Windows | QA | Mantención |
| srv-db-01 | 10.0.2.31 | Linux | Producción | Fuera de servicio |
| srv-app-01 | 10.0.3.41 | Otro | Desarrollo | Operativo |

## Endpoints REST

Base: `/api/servidores`. Respuestas JSON. Error de validación: `400` y `{ "errores": ["mensaje en español"] }`. Duplicado: `409` con el mismo formato. Identificador inexistente: `404`.

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/servidores` | Listar. `q` filtra por nombre o IP. `ambiente` opcional limita a Desarrollo, QA o Producción; ausente devuelve todos. Un valor no permitido responde 400. |
| GET | `/api/servidores/:id` | Obtener uno. |
| POST | `/api/servidores` | Crear. Responde 201 y el servidor con su `id`. |
| PUT | `/api/servidores/:id` | Reemplazar los campos editables. Conserva el `id`. |
| DELETE | `/api/servidores/:id` | Eliminar. Responde 204. |

La confirmación de RF-04 ocurre en el navegador, antes de invocar `DELETE`.

## Flujo de información

1. La interfaz pide el catálogo completo para los indicadores y, si hay búsqueda o ambiente, otra lista con `q` y `ambiente`.
2. La ruta entrega el caso al servicio. El servicio rechaza un ambiente fuera de las opciones antes de filtrar.
3. En altas y ediciones, la validación revisa obligatorios, IPv4 y opciones.
4. El servicio compara nombre e IP con el resto del catálogo.
5. Solo entonces la persistencia reescribe `data/servidores.json`.
6. La ruta responde el recurso, la lista o el error. La interfaz actualiza el listado.
