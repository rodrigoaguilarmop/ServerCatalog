"use strict";

const CLASE_ESTADO = {
  Operativo: "estado-operativo",
  Mantención: "estado-mantencion",
  "Fuera de servicio": "estado-fuera",
};

const ui = {
  contenido: document.getElementById("contenido"),
  total: document.getElementById("indicador-total"),
  operativos: document.getElementById("indicador-operativos"),
  mantencion: document.getElementById("indicador-mantencion"),
  busqueda: document.getElementById("q"),
  filtroAmbiente: document.getElementById("filtro-ambiente"),
  formularioBusqueda: document.getElementById("formulario-busqueda"),
  nuevo: document.getElementById("nuevo"),
  mensaje: document.getElementById("mensaje"),
  contenedorTabla: document.getElementById("contenedor-tabla"),
  cuerpo: document.getElementById("cuerpo-tabla"),
  vacio: document.getElementById("vacio"),
  dialogoFormulario: document.getElementById("dialogo-formulario"),
  formulario: document.getElementById("formulario-servidor"),
  tituloFormulario: document.getElementById("titulo-formulario"),
  erroresFormulario: document.getElementById("errores-formulario"),
  nombre: document.getElementById("nombre"),
  ip: document.getElementById("ip"),
  sistema: document.getElementById("sistemaOperativo"),
  ambiente: document.getElementById("ambiente"),
  estado: document.getElementById("estado"),
  cancelarFormulario: document.getElementById("cancelar-formulario"),
  guardar: document.getElementById("guardar-formulario"),
  dialogoEliminar: document.getElementById("dialogo-eliminar"),
  textoEliminar: document.getElementById("texto-eliminar"),
  cancelarEliminar: document.getElementById("cancelar-eliminar"),
  confirmarEliminar: document.getElementById("confirmar-eliminar"),
};

let idEnEdicion = null;
let pendienteEliminar = null;
let consulta = 0;
let temporizadorBusqueda = 0;

ui.nuevo.addEventListener("click", abrirNuevo);
ui.formulario.addEventListener("submit", guardarServidor);
ui.cancelarFormulario.addEventListener("click", () => ui.dialogoFormulario.close());
ui.cancelarEliminar.addEventListener("click", cancelarEliminacion);
ui.confirmarEliminar.addEventListener("click", confirmarEliminacion);
ui.dialogoEliminar.addEventListener("cancel", () => {
  pendienteEliminar = null;
});
ui.formularioBusqueda.addEventListener("submit", (evento) => {
  evento.preventDefault();
  cargar();
});
ui.busqueda.addEventListener("input", () => {
  window.clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = window.setTimeout(cargar, 200);
});
ui.filtroAmbiente.addEventListener("change", cargar);

cargar();

async function cargar() {
  const actual = ++consulta;
  const q = ui.busqueda.value.trim();
  const ambiente = ui.filtroAmbiente.value;
  ui.contenido.setAttribute("aria-busy", "true");
  try {
    const todos = await solicitar("GET", "/api/servidores");
    if (actual !== consulta) return;
    if (!Array.isArray(todos)) throw new Error("La respuesta del listado no es válida.");
    const parametros = new URLSearchParams();
    if (q) parametros.set("q", q);
    if (ambiente) parametros.set("ambiente", ambiente);
    const consultaFiltro = parametros.toString();
    const visibles = consultaFiltro
      ? await solicitar("GET", `/api/servidores?${consultaFiltro}`)
      : todos;
    if (actual !== consulta) return;
    if (!Array.isArray(visibles)) throw new Error("La respuesta de la búsqueda no es válida.");
    pintarIndicadores(todos);
    pintarTabla(visibles, Boolean(q || ambiente));
  } catch (error) {
    if (actual !== consulta) return;
    mostrarMensaje(error.message, "error");
  } finally {
    if (actual === consulta) ui.contenido.removeAttribute("aria-busy");
  }
}

function pintarIndicadores(servidores) {
  ui.total.textContent = String(servidores.length);
  ui.operativos.textContent = String(servidores.filter((servidor) => servidor.estado === "Operativo").length);
  ui.mantencion.textContent = String(servidores.filter((servidor) => servidor.estado === "Mantención").length);
}

function pintarTabla(servidores, q) {
  if (!servidores.length) {
    ui.cuerpo.replaceChildren();
    ui.contenedorTabla.hidden = true;
    ui.vacio.hidden = false;
    ui.vacio.textContent = q
      ? "No hay servidores que coincidan con la búsqueda."
      : "No hay servidores registrados.";
    return;
  }
  ui.vacio.hidden = true;
  ui.contenedorTabla.hidden = false;
  ui.cuerpo.replaceChildren(...servidores.map(crearFila));
}

function crearFila(servidor) {
  const fila = document.createElement("tr");
  fila.append(
    celda(servidor.nombre, "Nombre"),
    celda(servidor.ip, "IP"),
    celda(servidor.sistemaOperativo, "Sistema operativo"),
    celda(servidor.ambiente, "Ambiente"),
    celdaEstado(servidor.estado),
    celdaAcciones(servidor)
  );
  return fila;
}

function celda(texto, etiqueta) {
  const td = document.createElement("td");
  td.dataset.label = etiqueta;
  td.textContent = texto ?? "";
  return td;
}

function celdaEstado(estado) {
  const td = document.createElement("td");
  td.dataset.label = "Estado";
  const insignia = document.createElement("span");
  insignia.className = `estado ${CLASE_ESTADO[estado] || "estado-neutro"}`;
  insignia.textContent = estado ?? "";
  td.append(insignia);
  return td;
}

function celdaAcciones(servidor) {
  const td = document.createElement("td");
  td.dataset.label = "Acciones";
  const editar = document.createElement("button");
  editar.type = "button";
  editar.className = "secundario";
  editar.textContent = "Editar";
  editar.setAttribute("aria-label", `Editar ${servidor.nombre}`);
  editar.addEventListener("click", () => abrirEdicion(servidor.id));

  const eliminar = document.createElement("button");
  eliminar.type = "button";
  eliminar.className = "peligro";
  eliminar.textContent = "Eliminar";
  eliminar.setAttribute("aria-label", `Eliminar ${servidor.nombre}`);
  eliminar.addEventListener("click", () => pedirEliminacion(servidor));

  const acciones = document.createElement("div");
  acciones.className = "acciones";
  acciones.append(editar, eliminar);
  td.append(acciones);
  return td;
}

function abrirNuevo() {
  idEnEdicion = null;
  ui.tituloFormulario.textContent = "Nuevo servidor";
  ui.guardar.textContent = "Registrar";
  ui.formulario.reset();
  limpiarErroresFormulario();
  ui.dialogoFormulario.showModal();
  ui.nombre.focus();
}

async function abrirEdicion(id) {
  try {
    const servidor = await solicitar("GET", `/api/servidores/${encodeURIComponent(id)}`);
    idEnEdicion = servidor.id;
    ui.tituloFormulario.textContent = "Editar servidor";
    ui.guardar.textContent = "Guardar cambios";
    ui.nombre.value = servidor.nombre;
    ui.ip.value = servidor.ip;
    ui.sistema.value = servidor.sistemaOperativo;
    ui.ambiente.value = servidor.ambiente;
    ui.estado.value = servidor.estado;
    limpiarErroresFormulario();
    ui.dialogoFormulario.showModal();
    ui.nombre.focus();
  } catch (error) {
    mostrarMensaje(error.message, "error");
  }
}

async function guardarServidor(evento) {
  evento.preventDefault();
  const datos = {
    nombre: ui.nombre.value.trim(),
    ip: ui.ip.value.trim(),
    sistemaOperativo: ui.sistema.value,
    ambiente: ui.ambiente.value,
    estado: ui.estado.value,
  };
  const errores = validarFormulario(datos);
  if (errores.length) {
    mostrarErroresFormulario(errores);
    return;
  }

  ui.guardar.disabled = true;
  try {
    if (idEnEdicion) {
      await solicitar("PUT", `/api/servidores/${encodeURIComponent(idEnEdicion)}`, datos);
      mostrarMensaje("Servidor actualizado.", "exito");
    } else {
      await solicitar("POST", "/api/servidores", datos);
      mostrarMensaje("Servidor registrado.", "exito");
    }
    ui.dialogoFormulario.close();
    await cargar();
  } catch (error) {
    mostrarErroresFormulario(error.errores || [error.message]);
  } finally {
    ui.guardar.disabled = false;
  }
}

function validarFormulario(datos) {
  const errores = [];
  if (!datos.nombre) errores.push("El nombre es obligatorio.");
  else if (datos.nombre.length > 80) errores.push("El nombre no puede superar 80 caracteres.");
  if (!datos.ip) errores.push("La dirección IP es obligatoria.");
  else if (!esIpv4(datos.ip)) errores.push("La dirección IP no es válida.");
  if (!datos.sistemaOperativo) errores.push("El sistema operativo es obligatorio.");
  if (!datos.ambiente) errores.push("El ambiente es obligatorio.");
  if (!datos.estado) errores.push("El estado es obligatorio.");
  return errores;
}

function esIpv4(ip) {
  const partes = ip.split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function pedirEliminacion(servidor) {
  pendienteEliminar = { id: servidor.id, nombre: servidor.nombre };
  ui.textoEliminar.textContent = `¿Confirma que desea eliminar el servidor ${servidor.nombre}?`;
  ui.dialogoEliminar.showModal();
  ui.cancelarEliminar.focus();
}

function cancelarEliminacion() {
  pendienteEliminar = null;
  ui.dialogoEliminar.close();
}

async function confirmarEliminacion() {
  if (!pendienteEliminar) return;
  const id = pendienteEliminar.id;
  ui.confirmarEliminar.disabled = true;
  try {
    await solicitar("DELETE", `/api/servidores/${encodeURIComponent(id)}`);
    pendienteEliminar = null;
    ui.dialogoEliminar.close();
    mostrarMensaje("Servidor eliminado.", "exito");
    await cargar();
  } catch (error) {
    ui.dialogoEliminar.close();
    mostrarMensaje(error.message, "error");
  } finally {
    ui.confirmarEliminar.disabled = false;
  }
}

function mostrarMensaje(texto, tipo) {
  ui.mensaje.hidden = false;
  ui.mensaje.textContent = texto;
  ui.mensaje.className = tipo === "error" ? "mensaje mensaje-error" : "mensaje mensaje-exito";
  ui.mensaje.setAttribute("role", tipo === "error" ? "alert" : "status");
}

function mostrarErroresFormulario(errores) {
  ui.erroresFormulario.replaceChildren();
  for (const texto of errores) {
    const item = document.createElement("li");
    item.textContent = texto;
    ui.erroresFormulario.append(item);
  }
  ui.erroresFormulario.hidden = errores.length === 0;
}

function limpiarErroresFormulario() {
  ui.erroresFormulario.replaceChildren();
  ui.erroresFormulario.hidden = true;
}

async function solicitar(metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: { accept: "application/json" } };
  if (cuerpo !== undefined) {
    opciones.headers["content-type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }

  let respuesta;
  try {
    respuesta = await fetch(ruta, opciones);
  } catch {
    throw new Error("No se pudo conectar con el servidor.");
  }

  if (respuesta.status === 204) return null;

  const texto = await respuesta.text();
  let datos = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = null;
    }
  }

  if (!respuesta.ok) {
    const errores = Array.isArray(datos?.errores)
      ? datos.errores
      : [`No se pudo completar la operación (${respuesta.status}).`];
    const error = new Error(errores.join(" "));
    error.errores = errores;
    throw error;
  }

  return datos;
}
