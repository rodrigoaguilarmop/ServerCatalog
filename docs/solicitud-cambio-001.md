# SC-001 — Filtro de servidores por ambiente

## Descripción

El listado podrá limitarse a un ambiente: Desarrollo, QA o Producción. La opción Todos muestra el catálogo completo. El filtro se combina con la búsqueda por nombre o IP. Los indicadores superiores siguen contando todos los servidores.

## Justificación

Facilitar la administración del catálogo permitiendo identificar rápidamente los servidores de cada ambiente.

## Análisis de impacto

- `GET /api/servidores` acepta `ambiente` como query opcional. Sin ese parámetro, la respuesta sigue siendo el listado completo.
- Un valor distinto de Desarrollo, QA o Producción responde 400 con `{ "errores": ["El ambiente debe ser Desarrollo, QA o Producción."] }` y no escribe el archivo.
- La interfaz agrega un selector junto al buscador. No cambia altas, ediciones, bajas ni el diseño general.
- Los indicadores se calculan con el listado sin filtros.

## Criterios de aceptación

- CA-SC-01. Ambiente Desarrollo, QA o Producción devuelve solo los servidores de ese ambiente.
- CA-SC-02. Todos, o la ausencia del parámetro, devuelve el catálogo sin filtrar por ambiente.
- CA-SC-03. `q` y `ambiente` se aplican a la vez.
- CA-SC-04. Un ambiente no permitido responde 400, en español, y no modifica el archivo.
- CA-SC-05. Si no hay coincidencias, la API responde 200 y un arreglo vacío. La interfaz informa que no hay resultados.
- CA-SC-06. Los indicadores no cambian al filtrar.

## Plan de implementación

1. Documentar RF-06, el query `ambiente` y esta solicitud.
2. Validar y aplicar el filtro en el servicio. La ruta solo traduce HTTP.
3. Agregar el selector en la barra existente y conservar la carga del catálogo completo para los indicadores.
4. Cubrir los casos con `node:test` y archivos temporales.

## Pruebas requeridas

- Filtrado por Desarrollo.
- Filtrado por QA.
- Filtrado por Producción.
- Combinación de búsqueda y ambiente.
- Ambiente inválido.
- Filtro sin resultados.
- Consulta sin filtro de ambiente.

## Resultados

`npm.cmd test` ejecutó 35 pruebas: 35 aprobadas y 0 fallidas. Las 28 anteriores siguen aprobadas. Las 7 nuevas cubren Desarrollo, QA, Producción, la combinación con la búsqueda, un ambiente inválido, un filtro sin resultados y la consulta sin filtro.

En el navegador, el selector queda junto al buscador. QA muestra solo `srv-qa-01`, Desarrollo muestra `srv-web-01` y `srv-app-01`, y Desarrollo con el texto `web` deja solo `srv-web-01`. Producción con `web` muestra el mensaje de ausencia de resultados y, al limpiar el texto, deja `srv-db-01`. Todos vuelve a mostrar los cuatro servidores. Los indicadores permanecen en 4, 2 y 1. El archivo `data/servidores.json` no cambió.
