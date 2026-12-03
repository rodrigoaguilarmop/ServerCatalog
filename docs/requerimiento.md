# Requerimientos — ServerCatalog

## Objetivo

Aplicación web local para administrar un catálogo de servidores informáticos con datos exclusivamente ficticios. Debe poder demostrarse en el curso: listar, registrar, editar, eliminar, buscar y filtrar por ambiente.

## Alcance

- Interfaz en español, sencilla y usable en pantallas distintas.
- API REST en Node.js y Express, escuchando en `127.0.0.1:3000`.
- Persistencia en un archivo JSON local, de modo que los datos sobrevivan a un reinicio.
- Validación y reglas de negocio en el backend.
- Pruebas automatizadas con `node:test` y `node:assert`.

## Fuera de alcance

Autenticación, bases de datos externas, Docker, microservicios, integraciones, monitoreo real, credenciales y despliegue en producción.

## Requerimientos funcionales

| ID | Requerimiento |
| --- | --- |
| RF-01 | Listar los servidores registrados. |
| RF-02 | Registrar un nuevo servidor. |
| RF-03 | Editar un servidor existente. |
| RF-04 | Eliminar un servidor solo después de confirmar en la interfaz. |
| RF-05 | Buscar por nombre o dirección IP. |
| RF-06 | Filtrar por ambiente: Todos, Desarrollo, QA o Producción. Se puede combinar con la búsqueda. |

## Reglas de negocio

- Cada servidor tiene un `id` generado por el sistema.
- Obligatorios: `nombre`, `ip`, `sistemaOperativo`, `ambiente` y `estado`.
- `nombre`: texto no vacío, recortado, de 1 a 80 caracteres.
- `ip`: IPv4 válida (cuatro octetos de 0 a 255).
- `sistemaOperativo`: Windows, Linux u Otro.
- `ambiente`: Desarrollo, QA o Producción.
- `estado`: Operativo, Mantención o Fuera de servicio.
- El nombre no se puede repetir, sin distinguir mayúsculas.
- La IP no se puede repetir.
- Un valor fuera de las opciones permitidas se rechaza.
- Los errores de validación se responden en español, con mensajes claros.
- Solo se usan datos ficticios de demostración.

## Criterios de aceptación

- CA-01. `GET /api/servidores` responde 200 y un arreglo. La interfaz muestra esos servidores.
- CA-02. Un alta válida responde 201, incluye `id` y sigue presente después de reiniciar el proceso.
- CA-03. Editar un servidor cambia solo los campos enviados válidos y conserva su `id`.
- CA-04. Cancelar la confirmación no llama a eliminar. Confirmar elimina el servidor y deja de aparecer en el listado.
- CA-05. Buscar por una parte del nombre (sin distinguir mayúsculas) o de la IP devuelve solo las coincidencias. Sin texto, se listan todos.
- CA-06. Nombre vacío, IP inválida, opción no permitida, nombre duplicado o IP duplicada responden error, con mensaje en español, y no modifican el archivo.
- CA-07. El catálogo de demostración no contiene credenciales ni datos institucionales reales.
- CA-08. El filtro de ambiente limita el listado y puede combinarse con la búsqueda. Todos, o no enviar `ambiente`, muestra todos. Un ambiente no permitido responde 400 en español y no modifica el archivo. Los indicadores siguen contando el catálogo completo.
