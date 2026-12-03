# Plan de implementación — ServerCatalog

Plan incremental. Cada fase deja el proyecto ejecutable o cubierto por pruebas antes de pasar a la siguiente. No se agregan dependencias fuera de Express.

Después de cada fase con código funcional se ejecuta `node --test` y se informa el resultado real. Los commits y la publicación quedan para cuando se autoricen. En PowerShell se usa `npm.cmd`.

## Fases

| Fase | Entrega | Verificación |
| --- | --- | --- |
| 1. Base | `package.json`, Express, `server.js` en `127.0.0.1:3000` y estáticos mínimos | El proceso responde en local y no escucha en otras interfaces |
| 2. Persistencia | Lectura, copia del ejemplo de cuatro servidores sin pisar datos existentes, y escritura del JSON | Pruebas unitarias con archivo temporal |
| 3. Validación | Obligatorios, IPv4, opciones y mensajes en español | Pruebas unitarias de casos válidos e inválidos |
| 4. Servicio | Alta, edición, baja, listado, búsqueda y unicidad | Pruebas unitarias de duplicados y de búsqueda |
| 5. API | Rutas REST y códigos 200, 201, 204, 400, 404 y 409 | Pruebas de integración sobre la app, sin red externa |
| 6. Interfaz | Listado, formulario, búsqueda, filtro por ambiente, edición y confirmación de borrado, en español y adaptable | Recorrido manual de RF-01 a RF-06 |
| 7. Cierre | Revisión de seguridad y documentación de uso | `node --test` completo y criterios CA-01 a CA-08 |

## Pruebas

- Unitarias: validación, servicio y persistencia, aisladas del archivo real.
- Integración: HTTP contra la aplicación Express con un JSON temporal.
- Deben cubrir alta, listado, búsqueda, edición, eliminación y al menos un rechazo de validación.
- Cada prueba deja el archivo como lo encontró.
- La interfaz se comprueba de forma manual en un navegador, en ancho de escritorio y de teléfono.

## Revisión de seguridad

- Escucha limitada a `127.0.0.1`.
- Sin credenciales, secretos ni datos institucionales en código, ejemplo o documentación.
- Ruta del JSON fija, no tomada del cliente.
- Cuerpo JSON con límite de tamaño. Los errores al cliente no incluyen la pila.
- Campos ajenos al modelo rechazados. Duplicados e IPv4 inválidas no se escriben.
- Dependencia de ejecución única: Express. Sin servicios externos.

## Documentación

- Si cambia el modelo, un endpoint o una regla, se actualizan `docs/requerimiento.md` y `docs/arquitectura.md` en la misma fase.
- El uso del proyecto está en `README.md`. La revisión de seguridad está en `docs/revision-seguridad.md`.
- No se documentan funciones fuera de alcance.
