# ServerCatalog

## Contexto

Evaluación final individual de un curso de Cursor. Aplicación web sencilla para administrar un catálogo de servidores informáticos. Todos los datos son ficticios.

## Objetivo

Registrar, listar, buscar, editar y eliminar servidores, con persistencia en un archivo JSON y pruebas automatizadas.

## Tecnologías

- Node.js 26
- Express
- JavaScript
- HTML y CSS
- Persistencia en archivo JSON
- Pruebas con `node:test` y `node:assert`
- Git y GitHub
- Windows con PowerShell
- npm mediante `npm.cmd`

## Restricciones

- Arquitectura simple, con responsabilidades separadas y sin dependencias innecesarias.
- Implementar solo el alcance autorizado en cada tarea.
- Validar los datos en el backend.
- Usar únicamente datos ficticios. No almacenar credenciales ni información institucional real.
- En PowerShell, invocar `npm.cmd`.
- No modificar políticas de seguridad del sistema operativo.
- Ejecutar las pruebas después de cada implementación funcional e informar el resultado obtenido.
- Revisar los cambios con Git antes de cada commit.
- No crear commits ni publicar en GitHub sin autorización.
- Mantener la documentación técnica alineada con el código.
- Responder en español y con brevedad.

## Metodología

1. Leer el alcance de la tarea y el estado del directorio antes de editar.
2. Hacer el cambio mínimo en la capa que corresponde: rutas, validación, persistencia o interfaz.
3. Validar en el backend antes de persistir.
4. Si el cambio es funcional, ejecutar `node --test` y reportar la salida real.
5. Actualizar la documentación afectada.
6. Mostrar el estado de Git y esperar autorización antes de commit o publicación.
