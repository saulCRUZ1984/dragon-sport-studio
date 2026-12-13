// Panel de administración: productos, pedidos y respaldo
// Luis Castro

const campo = id => document.getElementById(id);
const modalProducto = new bootstrap.Modal("#modalProducto");
const modalPedido = new bootstrap.Modal("#modalPedido");

let idEditando = null;   // null = producto nuevo
let fotoSubida = "";     // foto propia en base64, si se subió una

campo("pDeporte").innerHTML = DEPORTES.map(d => `<option>${d}</option>`).join("");
campo("pDiseno").innerHTML = Object.entries(DISENOS).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
campo("pEstado").innerHTML = ESTADOS_PRODUCTO.map(e => `<option>${e}</option>`).join("");
campo("pFoto").innerHTML = FOTOS_PRODUCTO.map(f => `<option value="${f}">${f.replace(FOTO, "")}</option>`).join("");

// Productos
function mostrarProductos() {
  const texto = campo("buscarProducto").value.trim().toLowerCase();
  const productos = obtenerProductos().filter(p => (p.nombre + " " + p.deporte).toLowerCase().includes(texto));
  campo("tablaProductos").innerHTML = productos.length === 0
    ? `<tr><td colspan="6" class="text-center text-secondary py-4">${texto ? "Ningún producto coincide con la búsqueda." : 'No hay productos. Crea el primero con "Nuevo producto".'}</td></tr>`
    : productos.map(p => `<tr>
      <td><div class="miniatura"><img src="${fotoSegura(p.fotos?.[0])}" alt=""></div></td>
      <td>${escapar(p.nombre)}${p.destacado ? ` <span class="etiqueta etiqueta-destacado">Destacado</span>` : ""}</td>
      <td>${escapar(p.deporte)}</td><td class="cifra">${dinero(p.precio)}</td><td>${escapar(p.estado || "Disponible")}</td>
      <td class="text-end text-nowrap">
        <button class="btn btn-borde btn-sm" data-editar="${p.id}" aria-label="Editar ${escapar(p.nombre)}">Editar</button>
        <button class="btn btn-outline-danger btn-sm" data-eliminar="${p.id}" aria-label="Eliminar ${escapar(p.nombre)}">Eliminar</button>
      </td></tr>`).join("");
}

function vistaModal() {
  campo("pVista").innerHTML = dibujarCamiseta({
    deporte: campo("pDeporte").value, diseno: campo("pDiseno").value,
    principal: campo("pPrincipal").value, secundario: campo("pSecundario").value, numero: "10"
  });
  campo("pFotoVista").src = fotoSegura(fotoSubida || campo("pFoto").value);
}

// La misma ventana sirve para crear y para editar
function abrirProducto(p) {
  idEditando = p ? p.id : null;
  fotoSubida = "";
  campo("tituloProducto").textContent = p ? "Editar producto" : "Nuevo producto";
  campo("pNombre").value = p?.nombre ?? "";
  campo("pDeporte").value = p?.deporte ?? DEPORTES[0];
  campo("pPrecio").value = p?.precio ?? "";
  campo("pEstado").value = p?.estado ?? "Disponible";
  campo("pDiseno").value = p?.diseno ?? "liso";
  campo("pPrincipal").value = p?.principal ?? "#0e7f60";
  campo("pSecundario").value = p?.secundario ?? "#ffc23c";
  campo("pDescripcion").value = p?.descripcion ?? "";
  campo("pDestacado").checked = Boolean(p?.destacado);
  const foto = p?.fotos?.[0] ?? FOTOS_PRODUCTO[0];
  if (foto.startsWith("data:")) fotoSubida = foto;
  else campo("pFoto").value = FOTOS_PRODUCTO.includes(foto) ? foto : FOTOS_PRODUCTO[0];
  ["pNombre", "pPrecio", "pDescripcion"].forEach(id => marcarCampo(campo(id), ""));
  vistaModal();
  modalProducto.show();
}

// La foto propia se achica a 700 px de ancho para no llenar el localStorage
async function subirFoto() {
  const archivo = campo("pSubir").files[0];
  campo("pSubir").value = "";
  if (!archivo) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(archivo.type)) return mostrarMensaje("La foto debe ser PNG, JPG o WEBP.", "danger");
  try {
    const img = await createImageBitmap(archivo);
    const escala = Math.min(1, 700 / img.width);
    const lienzo = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * escala), height: Math.round(img.height * escala) });
    lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
    fotoSubida = lienzo.toDataURL("image/jpeg", 0.8);
    vistaModal();
  } catch (e) {
    mostrarMensaje("No se pudo leer esa imagen.", "danger");
  }
}

function guardarProducto(evento) {
  evento.preventDefault();
  const nombre = campo("pNombre").value.trim();
  const precio = Number(campo("pPrecio").value);
  const descripcion = campo("pDescripcion").value.trim();
  const productos = obtenerProductos();
  const repetido = productos.some(p => p.id !== idEditando && p.nombre.toLowerCase() === nombre.toLowerCase());

  const correctos = [
    marcarCampo(campo("pNombre"), nombre.length < 3 ? "Escribe al menos 3 letras." : repetido ? "Ya existe un producto con ese nombre." : ""),
    marcarCampo(campo("pPrecio"), precio > 0 && precio <= 500 ? "" : "Escribe un precio entre 0.01 y 500."),
    marcarCampo(campo("pDescripcion"), descripcion.length < 5 ? "Escribe una descripción corta." : "")
  ];
  if (correctos.includes(false)) return;

  const anterior = productos.find(p => p.id === idEditando);
  const principal = fotoSubida || campo("pFoto").value;
  // la foto elegida va primero; las demás fotos del producto se conservan
  const fotos = [principal, ...(anterior?.fotos || []).filter(f => f !== principal)];
  const datos = {
    nombre, precio: Math.round(precio * 100) / 100, descripcion, fotos,
    deporte: campo("pDeporte").value, diseno: campo("pDiseno").value, estado: campo("pEstado").value,
    principal: campo("pPrincipal").value, secundario: campo("pSecundario").value, destacado: campo("pDestacado").checked
  };
  if (anterior) Object.assign(anterior, datos);
  else productos.push({ id: Date.now(), ...datos });
  if (!guardarProductos(productos)) return;
  modalProducto.hide();
  mostrarProductos();
  mostrarMensaje("Producto guardado.");
}

campo("btnNuevo").addEventListener("click", () => abrirProducto(null));
campo("formProducto").addEventListener("submit", guardarProducto);
campo("pSubir").addEventListener("change", subirFoto);
campo("pFoto").addEventListener("change", () => { fotoSubida = ""; vistaModal(); });
campo("buscarProducto").addEventListener("input", mostrarProductos);
["pDeporte", "pDiseno", "pPrincipal", "pSecundario"].forEach(id => campo(id).addEventListener("input", vistaModal));

campo("tablaProductos").addEventListener("click", async evento => {
  const { editar, eliminar } = evento.target.dataset;
  if (editar) abrirProducto(buscarProducto(editar));
  if (eliminar) {
    const p = buscarProducto(eliminar);
    // primero se confirma
    if (!await confirmar(`¿Eliminar ${p.nombre}? Los pedidos que ya lo tienen no cambian.`, "Eliminar producto")) return;
    guardarProductos(obtenerProductos().filter(x => x.id !== p.id));
    mostrarProductos();
    mostrarMensaje("Producto eliminado.");
  }
});

// Pedidos
const ESTADOS = ["Pendiente", "En producción", "Entregado"];

function tarjetaPedido(p) {
  const prendas = p.items.reduce((s, i) => s + i.cantidad, 0);
  return `<article class="pedido" draggable="true" data-pedido="${escapar(p.numero)}">
    <div class="d-flex justify-content-between"><strong>${escapar(p.numero)}</strong><span class="cifra">${dinero(p.totales.total)}</span></div>
    <p class="mb-2">${escapar(p.cliente.nombre)}<br><small class="text-secondary">${new Date(p.fecha).toLocaleDateString("es-EC")}, ${prendas} ${prendas === 1 ? "prenda" : "prendas"}</small></p>
    <div class="d-flex gap-2">
      <select class="form-select form-select-sm" data-estado="${escapar(p.numero)}" aria-label="Estado del pedido ${escapar(p.numero)}">
        ${ESTADOS.map(e => `<option ${e === p.estado ? "selected" : ""}>${e}</option>`).join("")}</select>
      <button class="btn btn-borde btn-sm" data-ver="${escapar(p.numero)}">Ver</button>
    </div></article>`;
}

function mostrarPedidos() {
  const texto = campo("buscarPedido").value.trim().toLowerCase();
  const filtro = campo("filtroEstado").value;
  const pedidos = obtenerPedidos().filter(p => (p.numero + " " + p.cliente.nombre).toLowerCase().includes(texto)).reverse();
  campo("tablero").innerHTML = ESTADOS.filter(e => !filtro || e === filtro).map(e => {
    const lista = pedidos.filter(p => p.estado === e);
    return `<div class="${filtro ? "col-12" : "col-md-4"}"><section class="columna" data-columna="${e}" aria-label="${e}">
      <h3>${e} <span class="text-secondary">${lista.length}</span></h3>
      ${lista.map(tarjetaPedido).join("") || `<p class="text-secondary">Sin pedidos.</p>`}</section></div>`;
  }).join("");
}

function cambiarEstado(numero, estado) {
  const pedidos = obtenerPedidos();
  const p = pedidos.find(x => x.numero === numero);
  if (!p || p.estado === estado) return;
  p.estado = estado;
  // el cliente ve estas fechas en "Rastrear"
  p.historial = [...(p.historial || []), { estado, fecha: new Date().toISOString() }];
  if (!guardarPedidos(pedidos)) return;
  mostrarPedidos();
  mostrarMensaje(`Pedido ${numero}: ${estado}.`);
}

const tablero = campo("tablero");
// Arrastrar y soltar
tablero.addEventListener("dragstart", e => {
  const t = e.target.closest("[data-pedido]");
  if (t) e.dataTransfer.setData("text/plain", t.dataset.pedido);
});
tablero.addEventListener("dragover", e => {
  const col = e.target.closest("[data-columna]");
  if (!col) return;
  e.preventDefault(); // sin esto el navegador no deja soltar
  col.classList.add("encima");
});
tablero.addEventListener("dragleave", e => {
  const col = e.target.closest("[data-columna]");
  if (col && !col.contains(e.relatedTarget)) col.classList.remove("encima");
});
tablero.addEventListener("drop", e => {
  const col = e.target.closest("[data-columna]");
  if (!col) return;
  e.preventDefault();
  col.classList.remove("encima");
  cambiarEstado(e.dataTransfer.getData("text/plain"), col.dataset.columna);
});
// En celular y con teclado se usa la lista
tablero.addEventListener("change", e => { if (e.target.dataset.estado) cambiarEstado(e.target.dataset.estado, e.target.value); });
tablero.addEventListener("click", e => {
  const numero = e.target.dataset.ver;
  if (!numero) return;
  const p = obtenerPedidos().find(x => x.numero === numero);
  campo("tituloPedido").textContent = `Pedido ${p.numero}`;
  campo("detallePedido").innerHTML = `<p>${escapar(p.cliente.nombre)}, ${escapar(p.cliente.telefono)}<br>Entrega: ${escapar(p.cliente.entrega)}</p>
    <ul class="list-unstyled mb-0">${p.items.map(i => `<li>${i.cantidad} × ${escapar(i.producto)}${i.tipo === "equipo" ? `, equipo ${escapar(i.equipo)}` : ""}</li>`).join("")}</ul>`;
  campo("linkComprobante").href = "comprobante.html?pedido=" + encodeURIComponent(p.numero);
  campo("linkProduccion").href = "produccion.html?pedido=" + encodeURIComponent(p.numero);
  modalPedido.show();
});
campo("buscarPedido").addEventListener("input", mostrarPedidos);
campo("filtroEstado").innerHTML += ESTADOS.map(e => `<option>${e}</option>`).join("");
campo("filtroEstado").addEventListener("change", mostrarPedidos);

// Respaldo: todo lo guardado pasa a un archivo .json
const DATOS_RESPALDO = ["productos", "pedidos", "disenos"];

campo("btnRespaldo").addEventListener("click", () => {
  const datos = { app: "dragon-sport-studio", fecha: new Date().toISOString() };
  DATOS_RESPALDO.forEach(k => datos[k] = leer(CLAVES[k], []));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
  a.download = `respaldo-dragon-sport-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});

let respaldo = null;
const COLOR = /^#[0-9a-f]{6}$/i;
// Solo se aceptan datos con la forma que usa la aplicación
function respaldoValido(d) {
  const numero = n => typeof n === "number" && Number.isFinite(n);
  const colores = x => COLOR.test(x.principal) && COLOR.test(x.secundario);
  return d?.app === "dragon-sport-studio" && DATOS_RESPALDO.every(k => Array.isArray(d[k])) &&
    d.productos.every(p => numero(p.id) && numero(p.precio) && p.nombre && DEPORTES.includes(p.deporte) && colores(p)) &&
    d.pedidos.every(p => /^DS-\d{4,}$/.test(p.numero) && ESTADOS.includes(p.estado) && !isNaN(Date.parse(p.fecha)) && p.cliente?.nombre &&
      ["unidades", "subtotal", "descuento", "iva", "total"].every(c => numero(p.totales?.[c])) && Array.isArray(p.items) &&
      p.items.every(i => numero(i.id) && numero(i.precio) && numero(i.cantidad) && DEPORTES.includes(i.deporte) && colores(i) && (i.tipo !== "equipo" || Array.isArray(i.jugadores)))) &&
    d.disenos.every(x => numero(x.id) && colores(x));
}
campo("archivoRespaldo").addEventListener("change", async e => {
  const archivo = e.target.files[0];
  e.target.value = "";
  if (!archivo) return;
  try { respaldo = JSON.parse(await archivo.text()); } catch (error) { respaldo = null; }
  if (!respaldoValido(respaldo)) return mostrarMensaje("Ese archivo no es un respaldo de la aplicación.", "danger");
  campo("resumenRespaldo").textContent = `${respaldo.productos.length} productos y ${respaldo.pedidos.length} pedidos`;
  new bootstrap.Modal("#modalRespaldo").show();
});
campo("btnConfirmarRespaldo").addEventListener("click", () => {
  if (DATOS_RESPALDO.every(k => guardar(CLAVES[k], respaldo[k]))) location.reload();
});

mostrarProductos();
mostrarPedidos();
