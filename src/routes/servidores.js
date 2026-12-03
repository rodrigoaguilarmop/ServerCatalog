const express = require("express");

const ESTADOS_HTTP = {
  validacion: 400,
  duplicado: 409,
  noEncontrado: 404,
};

function crearRutas(servicio) {
  const router = express.Router();

  router.get("/", (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const ambiente = Object.prototype.hasOwnProperty.call(req.query, "ambiente")
      ? req.query.ambiente
      : "";
    const resultado = servicio.listar(q, ambiente);
    if (!resultado.ok) return enviarError(res, resultado);
    res.status(200).json(resultado.dato);
  });

  router.get("/:id", (req, res) => {
    enviar(res, servicio.obtener(req.params.id));
  });

  router.post("/", (req, res) => {
    const resultado = servicio.crear(req.body);
    if (!resultado.ok) return enviarError(res, resultado);
    res.status(201).json(resultado.dato);
  });

  router.put("/:id", (req, res) => {
    enviar(res, servicio.actualizar(req.params.id, req.body));
  });

  router.delete("/:id", (req, res) => {
    const resultado = servicio.eliminar(req.params.id);
    if (!resultado.ok) return enviarError(res, resultado);
    res.status(204).end();
  });

  return router;
}

function enviar(res, resultado) {
  if (!resultado.ok) return enviarError(res, resultado);
  res.status(200).json(resultado.dato);
}

function enviarError(res, resultado) {
  const status = ESTADOS_HTTP[resultado.tipo] ?? 400;
  res.status(status).json({ errores: resultado.errores });
}

module.exports = { crearRutas };
