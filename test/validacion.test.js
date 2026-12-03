const test = require("node:test");
const assert = require("node:assert/strict");
const { validarServidor, normalizarServidor } = require("../src/validation/servidor");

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

test("acepta un servidor completo", () => {
  assert.deepEqual(validarServidor(valido()), []);
});

test("rechaza nombre vacío o en blanco", () => {
  assert.ok(validarServidor(valido({ nombre: "" })).includes("El nombre es obligatorio."));
  assert.ok(validarServidor(valido({ nombre: "   " })).includes("El nombre es obligatorio."));
});

test("rechaza una IPv4 inválida y exige el campo", () => {
  assert.ok(validarServidor(valido({ ip: "10.0.0.256" })).includes("La dirección IP no es válida."));
  assert.ok(validarServidor(valido({ ip: "10.0.0" })).includes("La dirección IP no es válida."));
  assert.ok(validarServidor(valido({ ip: "" })).includes("La dirección IP es obligatoria."));
});

test("rechaza opciones fuera de la lista", () => {
  const errores = validarServidor(
    valido({ sistemaOperativo: "Mac", ambiente: "Stage", estado: "Caído" })
  );
  assert.ok(errores.includes("El sistema operativo debe ser Windows, Linux u Otro."));
  assert.ok(errores.includes("El ambiente debe ser Desarrollo, QA o Producción."));
  assert.ok(errores.includes("El estado debe ser Operativo, Mantención o Fuera de servicio."));
});

test("rechaza campos ajenos al modelo", () => {
  const errores = validarServidor(valido({ hostname: "lab-01" }));
  assert.ok(errores.includes("El campo hostname no está permitido."));
});

test("normaliza espacios y la IPv4", () => {
  assert.deepEqual(normalizarServidor(valido({ nombre: "  srv-lab-01  ", ip: "192.168.010.010" })), {
    nombre: "srv-lab-01",
    ip: "192.168.10.10",
    sistemaOperativo: "Linux",
    ambiente: "Desarrollo",
    estado: "Operativo",
  });
});
