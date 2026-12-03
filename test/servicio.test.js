const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { crearPersistencia } = require("../src/persistence/servidores");
const { crearServicio } = require("../src/services/servidores");

function valido(parcial = {}) {
  return {
    nombre: "srv-lab-01",
    ip: "192.168.10.10",
    sistemaOperativo: "Linux",
    ambiente: "Desarrollo",
    estado: "Operativo",
    ...parcial,
  };
}

function servicioVacio() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "servercatalog-"));
  const archivoDatos = path.join(dir, "servidores.json");
  fs.writeFileSync(archivoDatos, "[]\n");
  const persistencia = crearPersistencia({ archivoDatos, archivoEjemplo: null });
  return {
    servicio: crearServicio(persistencia),
    archivoDatos,
    borrar() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

test("registra y lista un servidor", () => {
  const zona = servicioVacio();
  try {
    const creado = zona.servicio.crear(valido());
    assert.equal(creado.ok, true);
    assert.equal(creado.dato.nombre, "srv-lab-01");
    assert.equal(zona.servicio.listar("").dato.length, 1);
  } finally {
    zona.borrar();
  }
});

test("busca por nombre sin distinguir mayúsculas y por IP", () => {
  const zona = servicioVacio();
  try {
    zona.servicio.crear(valido({ nombre: "srv-web-01", ip: "10.0.0.11" }));
    zona.servicio.crear(valido({ nombre: "srv-qa-01", ip: "10.0.1.21" }));
    assert.equal(zona.servicio.listar("WEB").dato.length, 1);
    assert.equal(zona.servicio.listar("WEB").dato[0].nombre, "srv-web-01");
    assert.equal(zona.servicio.listar("10.0.1").dato[0].nombre, "srv-qa-01");
  } finally {
    zona.borrar();
  }
});

test("rechaza nombre duplicado sin distinguir mayúsculas e IP duplicada", () => {
  const zona = servicioVacio();
  try {
    zona.servicio.crear(valido());
    const porNombre = zona.servicio.crear(valido({ nombre: "SRV-LAB-01", ip: "192.168.10.11" }));
    const porIp = zona.servicio.crear(valido({ nombre: "srv-lab-02", ip: "192.168.010.010" }));
    assert.equal(porNombre.tipo, "duplicado");
    assert.ok(porNombre.errores.includes("Ya existe un servidor con ese nombre."));
    assert.equal(porIp.tipo, "duplicado");
    assert.ok(porIp.errores.includes("Ya existe un servidor con esa dirección IP."));
    assert.equal(zona.servicio.listar("").dato.length, 1);
  } finally {
    zona.borrar();
  }
});

test("edita conservando el id y permite guardar el mismo nombre", () => {
  const zona = servicioVacio();
  try {
    const creado = zona.servicio.crear(valido());
    const editado = zona.servicio.actualizar(creado.dato.id, valido({ estado: "Mantención" }));
    assert.equal(editado.ok, true);
    assert.equal(editado.dato.id, creado.dato.id);
    assert.equal(editado.dato.estado, "Mantención");
    assert.equal(zona.servicio.obtener(creado.dato.id).dato.estado, "Mantención");
  } finally {
    zona.borrar();
  }
});

test("elimina y responde que un id no existe", () => {
  const zona = servicioVacio();
  try {
    const creado = zona.servicio.crear(valido());
    assert.equal(zona.servicio.eliminar(creado.dato.id).ok, true);
    assert.equal(zona.servicio.obtener(creado.dato.id).tipo, "noEncontrado");
    assert.equal(zona.servicio.eliminar(creado.dato.id).tipo, "noEncontrado");
  } finally {
    zona.borrar();
  }
});
