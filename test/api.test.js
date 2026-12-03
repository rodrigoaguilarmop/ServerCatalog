const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { crearApp } = require("../src/app");
const { HOST, PORT } = require("../server");

const CATALOGO_REAL = path.join(__dirname, "..", "data", "servidores.json");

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

async function levantar(datosIniciales) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "servercatalog-"));
  const archivoDatos = path.join(dir, "servidores.json");
  if (datosIniciales !== undefined) {
    fs.writeFileSync(archivoDatos, `${JSON.stringify(datosIniciales, null, 2)}\n`);
  }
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

async function solicitar(base, metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: {} };
  if (cuerpo !== undefined) {
    opciones.headers["content-type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }
  const respuesta = await fetch(`${base}${ruta}`, opciones);
  const texto = await respuesta.text();
  return { status: respuesta.status, json: texto ? JSON.parse(texto) : null };
}

test("el servidor de la aplicación queda definido en 127.0.0.1:3000", () => {
  assert.equal(HOST, "127.0.0.1");
  assert.equal(PORT, 3000);
});

test("registra un servidor válido", async () => {
  const app = await levantar([]);
  try {
    const respuesta = await solicitar(app.base, "POST", "/api/servidores", valido());
    assert.equal(respuesta.status, 201);
    assert.equal(respuesta.json.nombre, "srv-lab-01");
    assert.match(respuesta.json.id, /^[0-9a-f-]{36}$/i);
  } finally {
    await app.cerrar();
  }
});

test("lista los servidores registrados", async () => {
  const app = await levantar([]);
  try {
    await solicitar(app.base, "POST", "/api/servidores", valido());
    const lista = await solicitar(app.base, "GET", "/api/servidores");
    assert.equal(lista.status, 200);
    assert.equal(lista.json.length, 1);
  } finally {
    await app.cerrar();
  }
});

test("busca por nombre y por dirección IP", async () => {
  const app = await levantar([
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
  ]);
  try {
    const porNombre = await solicitar(app.base, "GET", "/api/servidores?q=WEB");
    const porIp = await solicitar(app.base, "GET", "/api/servidores?q=10.0.1.21");
    assert.equal(porNombre.json.length, 1);
    assert.equal(porNombre.json[0].nombre, "srv-web-01");
    assert.equal(porIp.json.length, 1);
    assert.equal(porIp.json[0].nombre, "srv-qa-01");
  } finally {
    await app.cerrar();
  }
});

test("rechaza una IPv4 inválida sin escribir", async () => {
  const app = await levantar([]);
  try {
    const antes = fs.readFileSync(app.archivoDatos);
    const respuesta = await solicitar(app.base, "POST", "/api/servidores", valido({ ip: "10.0.0.256" }));
    assert.equal(respuesta.status, 400);
    assert.ok(respuesta.json.errores.includes("La dirección IP no es válida."));
    assert.ok(antes.equals(fs.readFileSync(app.archivoDatos)));
  } finally {
    await app.cerrar();
  }
});

test("rechaza campos obligatorios vacíos", async () => {
  const app = await levantar([]);
  try {
    const respuesta = await solicitar(app.base, "POST", "/api/servidores", {});
    assert.equal(respuesta.status, 400);
    assert.ok(respuesta.json.errores.includes("El nombre es obligatorio."));
    assert.ok(respuesta.json.errores.includes("La dirección IP es obligatoria."));
    assert.ok(respuesta.json.errores.includes("El sistema operativo es obligatorio."));
    assert.ok(respuesta.json.errores.includes("El ambiente es obligatorio."));
    assert.ok(respuesta.json.errores.includes("El estado es obligatorio."));
  } finally {
    await app.cerrar();
  }
});

test("rechaza un nombre duplicado sin distinguir mayúsculas", async () => {
  const app = await levantar([]);
  try {
    await solicitar(app.base, "POST", "/api/servidores", valido());
    const antes = fs.readFileSync(app.archivoDatos);
    const respuesta = await solicitar(
      app.base,
      "POST",
      "/api/servidores",
      valido({ nombre: "SRV-LAB-01", ip: "192.168.10.11" })
    );
    assert.equal(respuesta.status, 409);
    assert.ok(respuesta.json.errores.includes("Ya existe un servidor con ese nombre."));
    assert.ok(antes.equals(fs.readFileSync(app.archivoDatos)));
  } finally {
    await app.cerrar();
  }
});

test("rechaza una IP duplicada", async () => {
  const app = await levantar([]);
  try {
    await solicitar(app.base, "POST", "/api/servidores", valido());
    const respuesta = await solicitar(
      app.base,
      "POST",
      "/api/servidores",
      valido({ nombre: "srv-lab-02", ip: "192.168.10.10" })
    );
    assert.equal(respuesta.status, 409);
    assert.ok(respuesta.json.errores.includes("Ya existe un servidor con esa dirección IP."));
  } finally {
    await app.cerrar();
  }
});

test("rechaza una opción no permitida", async () => {
  const app = await levantar([]);
  try {
    const respuesta = await solicitar(
      app.base,
      "POST",
      "/api/servidores",
      valido({ sistemaOperativo: "Mac" })
    );
    assert.equal(respuesta.status, 400);
    assert.ok(respuesta.json.errores.includes("El sistema operativo debe ser Windows, Linux u Otro."));
  } finally {
    await app.cerrar();
  }
});

test("edita un servidor y conserva su id", async () => {
  const app = await levantar([]);
  try {
    const creado = await solicitar(app.base, "POST", "/api/servidores", valido());
    const editado = await solicitar(
      app.base,
      "PUT",
      `/api/servidores/${creado.json.id}`,
      valido({ estado: "Fuera de servicio", id: "otro-id" })
    );
    assert.equal(editado.status, 200);
    assert.equal(editado.json.id, creado.json.id);
    assert.equal(editado.json.estado, "Fuera de servicio");
    const consultado = await solicitar(app.base, "GET", `/api/servidores/${creado.json.id}`);
    assert.equal(consultado.json.estado, "Fuera de servicio");
  } finally {
    await app.cerrar();
  }
});

test("elimina un servidor", async () => {
  const app = await levantar([]);
  try {
    const creado = await solicitar(app.base, "POST", "/api/servidores", valido());
    const borrado = await solicitar(app.base, "DELETE", `/api/servidores/${creado.json.id}`);
    assert.equal(borrado.status, 204);
    assert.equal(borrado.json, null);
    const lista = await solicitar(app.base, "GET", "/api/servidores");
    assert.deepEqual(lista.json, []);
  } finally {
    await app.cerrar();
  }
});

test("consulta un id inexistente", async () => {
  const app = await levantar([]);
  try {
    const respuesta = await solicitar(
      app.base,
      "GET",
      "/api/servidores/00000000-0000-4000-8000-000000000000"
    );
    assert.equal(respuesta.status, 404);
    assert.ok(respuesta.json.errores.includes("No existe un servidor con ese identificador."));
  } finally {
    await app.cerrar();
  }
});

test("persiste los datos en el archivo y al volver a abrir la aplicación", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "servercatalog-"));
  const archivoDatos = path.join(dir, "servidores.json");
  fs.writeFileSync(archivoDatos, "[]\n");
  const primera = crearApp({ archivoDatos }).listen(0, "127.0.0.1");
  await new Promise((resolve) => primera.once("listening", resolve));
  const base = `http://127.0.0.1:${primera.address().port}`;
  try {
    const creado = await solicitar(base, "POST", "/api/servidores", valido({ nombre: "srv-disco" }));
    assert.equal(creado.status, 201);
  } finally {
    await new Promise((resolve) => primera.close(resolve));
  }

  const enDisco = JSON.parse(fs.readFileSync(archivoDatos, "utf8"));
  assert.equal(enDisco.length, 1);
  assert.equal(enDisco[0].nombre, "srv-disco");

  const segunda = crearApp({ archivoDatos }).listen(0, "127.0.0.1");
  await new Promise((resolve) => segunda.once("listening", resolve));
  try {
    const lista = await solicitar(
      `http://127.0.0.1:${segunda.address().port}`,
      "GET",
      "/api/servidores"
    );
    assert.equal(lista.json.length, 1);
    assert.equal(lista.json[0].nombre, "srv-disco");
    assert.equal(lista.json[0].id, enDisco[0].id);
  } finally {
    await new Promise((resolve) => segunda.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("las pruebas no modifican el catálogo de ejecución", async () => {
  const antes = fs.existsSync(CATALOGO_REAL) ? fs.readFileSync(CATALOGO_REAL) : null;
  const app = await levantar([]);
  try {
    await solicitar(app.base, "POST", "/api/servidores", valido({ nombre: "srv-temporal" }));
  } finally {
    await app.cerrar();
  }
  const despues = fs.existsSync(CATALOGO_REAL) ? fs.readFileSync(CATALOGO_REAL) : null;
  if (antes === null) assert.equal(despues, null);
  else assert.ok(antes.equals(despues));
});
