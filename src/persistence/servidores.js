const fs = require("fs");
const path = require("path");

function crearPersistencia({ archivoDatos, archivoEjemplo }) {
  function asegurar() {
    if (fs.existsSync(archivoDatos)) return;
    fs.mkdirSync(path.dirname(archivoDatos), { recursive: true });
    if (archivoEjemplo && fs.existsSync(archivoEjemplo)) {
      fs.copyFileSync(archivoEjemplo, archivoDatos);
      return;
    }
    fs.writeFileSync(archivoDatos, "[]\n", "utf8");
  }

  function leer() {
    asegurar();
    const datos = JSON.parse(fs.readFileSync(archivoDatos, "utf8"));
    if (!Array.isArray(datos)) {
      throw new Error("El archivo de servidores no contiene un arreglo.");
    }
    return datos;
  }

  function guardar(servidores) {
    if (!Array.isArray(servidores)) {
      throw new Error("El catálogo a guardar debe ser un arreglo.");
    }
    fs.mkdirSync(path.dirname(archivoDatos), { recursive: true });
    fs.writeFileSync(archivoDatos, `${JSON.stringify(servidores, null, 2)}\n`, "utf8");
  }

  return { asegurar, leer, guardar };
}

module.exports = { crearPersistencia };
