const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { crearPersistencia } = require("../src/persistence/servidores");

const EJEMPLO = path.join(__dirname, "..", "data", "servidores.example.json");

function temporal() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "servercatalog-"));
  return {
    dir,
    archivoDatos: path.join(dir, "servidores.json"),
    borrar() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

test("inicializa desde el ejemplo sin modificarlo", () => {
  const zona = temporal();
  try {
    const antes = fs.readFileSync(EJEMPLO);
    const persistencia = crearPersistencia({
      archivoDatos: zona.archivoDatos,
      archivoEjemplo: EJEMPLO,
    });
    persistencia.asegurar();
    const copiado = persistencia.leer();
    assert.equal(copiado.length, 4);
    assert.deepEqual(
      copiado.map((servidor) => servidor.nombre),
      ["srv-web-01", "srv-qa-01", "srv-db-01", "srv-app-01"]
    );
    assert.ok(antes.equals(fs.readFileSync(EJEMPLO)));
  } finally {
    zona.borrar();
  }
});

test("no sobrescribe un catálogo existente", () => {
  const zona = temporal();
  try {
    const propio = [{ id: "local", nombre: "srv-local", ip: "10.9.9.9" }];
    fs.writeFileSync(zona.archivoDatos, JSON.stringify(propio));
    const persistencia = crearPersistencia({
      archivoDatos: zona.archivoDatos,
      archivoEjemplo: EJEMPLO,
    });
    persistencia.asegurar();
    assert.deepEqual(persistencia.leer(), propio);
  } finally {
    zona.borrar();
  }
});

test("guarda y vuelve a leer el mismo arreglo", () => {
  const zona = temporal();
  try {
    const persistencia = crearPersistencia({
      archivoDatos: zona.archivoDatos,
      archivoEjemplo: EJEMPLO,
    });
    const servidores = [
      {
        id: "abc",
        nombre: "srv-temp",
        ip: "10.8.8.8",
        sistemaOperativo: "Windows",
        ambiente: "QA",
        estado: "Operativo",
      },
    ];
    persistencia.guardar(servidores);
    assert.deepEqual(persistencia.leer(), servidores);
  } finally {
    zona.borrar();
  }
});
