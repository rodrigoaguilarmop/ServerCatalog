const crypto = require("crypto");
const {
  validarServidor,
  normalizarServidor,
  canonicalizarIp,
} = require("../validation/servidor");

const AMBIENTES = ["Desarrollo", "QA", "Producción"];
const NO_ENCONTRADO = ["No existe un servidor con ese identificador."];
const AMBIENTE_INVALIDO = ["El ambiente debe ser Desarrollo, QA o Producción."];

function crearServicio(persistencia) {
  function listar(q, ambiente) {
    const filtro = ambienteDeConsulta(ambiente);
    if (!filtro.ok) return filtro;
    const texto = String(q ?? "").trim().toLowerCase();
    let servidores = persistencia.leer();
    if (filtro.valor) {
      servidores = servidores.filter((servidor) => servidor.ambiente === filtro.valor);
    }
    if (!texto) return exito(servidores);
    const coincidencias = servidores.filter((servidor) => {
      return (
        servidor.nombre.toLowerCase().includes(texto) ||
        servidor.ip.toLowerCase().includes(texto)
      );
    });
    return exito(coincidencias);
  }

  function obtener(id) {
    const servidor = persistencia.leer().find((item) => item.id === id);
    if (!servidor) return fallo("noEncontrado", NO_ENCONTRADO);
    return exito(servidor);
  }

  function crear(body) {
    const revisado = revisar(body);
    if (!revisado.ok) return revisado;
    const servidores = persistencia.leer();
    const repetidos = duplicados(servidores, revisado.datos);
    if (repetidos.length) return fallo("duplicado", repetidos);
    const servidor = { id: crypto.randomUUID(), ...revisado.datos };
    persistencia.guardar([...servidores, servidor]);
    return exito(servidor);
  }

  function actualizar(id, body) {
    const revisado = revisar(body);
    if (!revisado.ok) return revisado;
    const servidores = persistencia.leer();
    const indice = servidores.findIndex((item) => item.id === id);
    if (indice === -1) return fallo("noEncontrado", NO_ENCONTRADO);
    const repetidos = duplicados(servidores, revisado.datos, id);
    if (repetidos.length) return fallo("duplicado", repetidos);
    const servidor = { id, ...revisado.datos };
    const siguientes = servidores.slice();
    siguientes[indice] = servidor;
    persistencia.guardar(siguientes);
    return exito(servidor);
  }

  function eliminar(id) {
    const servidores = persistencia.leer();
    const siguientes = servidores.filter((item) => item.id !== id);
    if (siguientes.length === servidores.length) return fallo("noEncontrado", NO_ENCONTRADO);
    persistencia.guardar(siguientes);
    return exito(null);
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

function ambienteDeConsulta(ambiente) {
  if (ambiente === undefined || ambiente === null || ambiente === "") {
    return { ok: true, valor: "" };
  }
  if (typeof ambiente !== "string" || !AMBIENTES.includes(ambiente.trim())) {
    return fallo("validacion", AMBIENTE_INVALIDO);
  }
  return { ok: true, valor: ambiente.trim() };
}

function revisar(body) {
  const errores = validarServidor(body);
  if (errores.length) return fallo("validacion", errores);
  return { ok: true, datos: normalizarServidor(body) };
}

function duplicados(servidores, datos, idPropio) {
  const errores = [];
  const nombre = datos.nombre.toLowerCase();
  const otros = servidores.filter((servidor) => servidor.id !== idPropio);
  if (otros.some((servidor) => servidor.nombre.toLowerCase() === nombre)) {
    errores.push("Ya existe un servidor con ese nombre.");
  }
  if (otros.some((servidor) => canonicalizarIp(servidor.ip) === datos.ip)) {
    errores.push("Ya existe un servidor con esa dirección IP.");
  }
  return errores;
}

function fallo(tipo, errores) {
  return { ok: false, tipo, errores };
}

function exito(dato) {
  return { ok: true, dato };
}

module.exports = { crearServicio };
