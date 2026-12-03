# Revisión de seguridad — ServerCatalog

Revisión del prototipo académico local. No se amplió el alcance ni se modificó el código: los controles revisados ya estaban presentes y no apareció un defecto comprobado que corregir.

## Hallazgos

| Aspecto | Resultado |
| --- | --- |
| Validación de entradas | El backend exige los campos del modelo, una IPv4 de cuatro octetos entre 0 y 255, y las opciones permitidas. Rechaza campos ajenos. El query `ambiente` solo acepta Desarrollo, QA o Producción. |
| XSS | La interfaz crea el listado con `textContent` y atributos. No usa `innerHTML`, `eval` ni `document.write`. |
| Errores HTTP | 400, 404, 409 y 413 responden `{ "errores": [] }` en español. Un fallo interno responde 500 con un mensaje fijo. La respuesta comprobada no incluye la pila. |
| Duplicados | El nombre se compara sin distinguir mayúsculas y la IP en forma canónica. Al editar, el propio registro no cuenta como duplicado. |
| Persistencia | La ruta del JSON es fija. Una validación fallida no escribe el archivo. Si el archivo de ejecución ya existe, el ejemplo no lo pisa. |
| Información sensible | No hay autenticación, cookies de sesión ni datos de personas. Los errores no describen la ruta del disco. |
| Credenciales y secretos | No hay claves, tokens ni archivos `.env` en el código, el ejemplo ni la documentación. |
| Datos ficticios | `data/servidores.example.json` contiene cuatro servidores de demostración en la red `10.0.0.0/8`. |
| Escucha | `server.js` usa `127.0.0.1:3000`. La conexión en escucha comprobada estaba en `127.0.0.1`. |
| Dependencias | La dependencia directa es Express 5. `npm.cmd audit` informó 0 vulnerabilidades. No se ejecutó `npm audit fix --force`. |
| `.gitignore` | Excluye `node_modules/`, temporales, logs, secretos y `data/*.json`, y conserva `data/*.example.json`. `package-lock.json` no se excluye porque `npm.cmd ci` lo necesita. |

Comprobaciones hechas contra la aplicación en ejecución, sin modificar `data/servidores.json`:

- Un alta con nombre repetido respondió 409.
- Un JSON inválido respondió 400.
- Un id inexistente respondió 404.
- `ambiente=laboratorio` respondió 400.
- La huella del archivo de ejecución fue la misma antes y después.

## Correcciones

Ninguna. No se cambió código ni dependencias.

## Resultados

`npm.cmd audit` terminó con 0 vulnerabilidades. `npm.cmd test` ejecutó 35 pruebas: 35 aprobadas y 0 fallidas.

El aviso `Unknown env config "devdir"` proviene de la configuración local de npm. No es una vulnerabilidad del proyecto y no se modificó esa configuración.

## Limitaciones

Este prototipo no está preparado para un despliegue público:

- No hay autenticación ni autorización. Quien alcance el proceso puede usar la API, incluida la eliminación.
- La confirmación de borrado ocurre solo en el navegador.
- Escucha en el equipo local, sin HTTPS ni cabeceras de una política de contenido.
- El catálogo es un archivo JSON. Dos escrituras simultáneas pueden perder un cambio, y un corte durante la escritura puede dejar el archivo incompleto.
- No hay límite de consultas ni registro de auditoría.
- La confianza se limita a un uso académico, con datos ficticios, en `127.0.0.1`.
