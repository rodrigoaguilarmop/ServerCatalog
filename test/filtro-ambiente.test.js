const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { crearApp } = require("../src/app");

const CATALOGO = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    nombre: "srv-web-01",
    ip: "10.0.0.11",
    sistemaOperativo: "Linux",
    ambiente: "Desarrollo",
    estado: "Operativo",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    nombre: "srv-qa-01",
    ip: "10.0.1.21",
    sistemaOperativo: "Windows",
    ambiente: "QA",
    estado: "Mantención",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    nombre: "srv-db-01",
    ip: "10.0.2.31",
    sistemaOperativo: "Linux",
    ambiente: "Producción",
    estado: "Fuera de servicio",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    nombre: "srv-app-01",
    ip: "10.0.3.41",
    sistemaOperativo: "Otro",
    ambiente: "Desarrollo",
    estado: "Operativo",
  },
];

async function levantar() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "servercatalog-"));
  const archivoDatos = path.join(dir, "servidores.json");
  fs.writeFileSync(archivoDatos, `${JSON.stringify(CATALOGO, null, 2)}\n`);
  const app = crearApp({ archivoDatos });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => {
    if (server.listening) resolve();
    else server.once("listening", resolve);
  });
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    archivoDatos,
    async cerrar() {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

async function listar(base, parametros) {
  const consulta = new URLSearchParams(parametros).toString();
  const ruta = consulta ? `/api/servidores?${consulta}` : "/api/servidores";
  const respuesta = await fetch(`${base}${ruta}`);
  const texto = await respuesta.text();
  return { status: respuesta.status, json: texto ? JSON.parse(texto) : null };
}

function nombres(respuesta) {
  return respuesta.json.map((servidor) => servidor.nombre);
}

test("filtra por Desarrollo", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, { ambiente: "Desarrollo" });
    assert.equal(respuesta.status, 200);
    assert.deepEqual(nombres(respuesta), ["srv-web-01", "srv-app-01"]);
  } finally {
    await app.cerrar();
  }
});

test("filtra por QA", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, { ambiente: "QA" });
    assert.equal(respuesta.status, 200);
    assert.deepEqual(nombres(respuesta), ["srv-qa-01"]);
  } finally {
    await app.cerrar();
  }
});

test("filtra por Producción", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, { ambiente: "Producción" });
    assert.equal(respuesta.status, 200);
    assert.deepEqual(nombres(respuesta), ["srv-db-01"]);
  } finally {
    await app.cerrar();
  }
});

test("combina la búsqueda con el ambiente", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, { q: "web", ambiente: "Desarrollo" });
    assert.equal(respuesta.status, 200);
    assert.deepEqual(nombres(respuesta), ["srv-web-01"]);
  } finally {
    await app.cerrar();
  }
});

test("rechaza un ambiente inválido sin modificar el archivo", async () => {
  const app = await levantar();
  try {
    const antes = fs.readFileSync(app.archivoDatos);
    const respuesta = await listar(app.base, { ambiente: "laboratorio" });
    assert.equal(respuesta.status, 400);
    assert.ok(respuesta.json.errores.includes("El ambiente debe ser Desarrollo, QA o Producción."));
    assert.ok(antes.equals(fs.readFileSync(app.archivoDatos)));
  } finally {
    await app.cerrar();
  }
});

test("responde un arreglo vacío cuando el filtro no tiene resultados", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, { q: "web", ambiente: "QA" });
    assert.equal(respuesta.status, 200);
    assert.deepEqual(respuesta.json, []);
  } finally {
    await app.cerrar();
  }
});

test("lista todos los ambientes cuando no se envía el filtro", async () => {
  const app = await levantar();
  try {
    const respuesta = await listar(app.base, {});
    assert.equal(respuesta.status, 200);
    assert.deepEqual(nombres(respuesta), ["srv-web-01", "srv-qa-01", "srv-db-01", "srv-app-01"]);
  } finally {
    await app.cerrar();
  }
});
