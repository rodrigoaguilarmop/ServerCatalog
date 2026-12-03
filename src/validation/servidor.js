const SISTEMAS = ["Windows", "Linux", "Otro"];
const AMBIENTES = ["Desarrollo", "QA", "Producción"];
const ESTADOS = ["Operativo", "Mantención", "Fuera de servicio"];
const CAMPOS = ["id", "nombre", "ip", "sistemaOperativo", "ambiente", "estado"];

function validarServidor(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return ["Los datos del servidor no son válidos."];
  }

  const errores = [];

  for (const campo of Object.keys(body)) {
    if (!CAMPOS.includes(campo)) {
      errores.push(`El campo ${campo} no está permitido.`);
    }
  }

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  if (typeof body.nombre !== "string" || nombre.length === 0) {
    errores.push("El nombre es obligatorio.");
  } else if (nombre.length > 80) {
    errores.push("El nombre no puede superar 80 caracteres.");
  }

  if (typeof body.ip !== "string" || body.ip.trim() === "") {
    errores.push("La dirección IP es obligatoria.");
  } else if (!esIpv4(body.ip)) {
    errores.push("La dirección IP no es válida.");
  }

  validarOpcion(
    errores,
    body.sistemaOperativo,
    SISTEMAS,
    "El sistema operativo",
    "Windows, Linux u Otro"
  );
  validarOpcion(
    errores,
    body.ambiente,
    AMBIENTES,
    "El ambiente",
    "Desarrollo, QA o Producción"
  );
  validarOpcion(
    errores,
    body.estado,
    ESTADOS,
    "El estado",
    "Operativo, Mantención o Fuera de servicio"
  );

  return errores;
}

function normalizarServidor(body) {
  return {
    nombre: body.nombre.trim(),
    ip: canonicalizarIp(body.ip),
    sistemaOperativo: body.sistemaOperativo.trim(),
    ambiente: body.ambiente.trim(),
    estado: body.estado.trim(),
  };
}

function esIpv4(ip) {
  if (typeof ip !== "string") return false;
  const partes = ip.trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function canonicalizarIp(ip) {
  return ip
    .trim()
    .split(".")
    .map((parte) => String(Number(parte)))
    .join(".");
}

function validarOpcion(errores, valor, permitidos, etiqueta, opcionesTexto) {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!texto) {
    errores.push(`${etiqueta} es obligatorio.`);
    return;
  }
  if (!permitidos.includes(texto)) {
    errores.push(`${etiqueta} debe ser ${opcionesTexto}.`);
  }
}

module.exports = {
  validarServidor,
  normalizarServidor,
  canonicalizarIp,
};
