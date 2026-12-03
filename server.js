const { crearApp } = require("./src/app");

const HOST = "127.0.0.1";
const PORT = 3000;

function iniciar() {
  const app = crearApp();
  return app.listen(PORT, HOST, () => {
    console.log(`ServerCatalog en http://${HOST}:${PORT}`);
  });
}

if (require.main === module) {
  iniciar();
}

module.exports = { iniciar, HOST, PORT };
