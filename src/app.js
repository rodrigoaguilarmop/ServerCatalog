const path = require("path");
const express = require("express");
const { crearPersistencia } = require("./persistence/servidores");
const { crearServicio } = require("./services/servidores");
const { crearRutas } = require("./routes/servidores");

const RAIZ = path.join(__dirname, "..");

function crearApp(opciones = {}) {
  const archivoDatos = opciones.archivoDatos ?? path.join(RAIZ, "data", "servidores.json");
  const archivoEjemplo =
    opciones.archivoEjemplo ?? path.join(RAIZ, "data", "servidores.example.json");
  const persistencia = crearPersistencia({ archivoDatos, archivoEjemplo });
  persistencia.asegurar();
  const servicio = crearServicio(persistencia);

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/servidores", crearRutas(servicio));
  app.use(express.static(path.join(RAIZ, "public")));
  app.use(manejadorErrores);
  return app;
}

function manejadorErrores(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ errores: ["El cuerpo de la solicitud no es JSON válido."] });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ errores: ["El cuerpo de la solicitud es demasiado grande."] });
  }
  console.error(err);
  res.status(500).json({ errores: ["Error interno del servidor."] });
}

module.exports = { crearApp };
