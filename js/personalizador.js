// Personalizador de camisetas
// Francisco Cruz

const $ = id => document.getElementById(id);
const CONTROLES = ["producto", "diseno", "letra", "cuello", "alto", "escudoLado", "principal", "secundario", "nombre", "numero"];
const COMBINACIONES = [
  ["#ffc23c", "#14241f"], ["#1f6fd1", "#ffffff"], ["#c8202f", "#ffffff"],
  ["#0e5a45", "#ffc23c"], ["#16181d", "#f08a24"], ["#ffffff", "#5b2a86"]
];

let escudo = "";
let historial = [], paso = -1;   // para deshacer y rehacer
let idEditar = null;
let vista3d;

function leerDiseno() {
  const d = { escudo };
  CONTROLES.forEach(id => d[id] = $(id).value.trim());
  return d;
}

function ponerDiseno(d) {
  if (buscarProducto(d.producto)) elegirProducto(d.producto);
  CONTROLES.forEach(id => { if (d[id] !== undefined) $(id).value = d[id]; });
  escudo = d.escudo || "";
  mostrar();
}

// Pasa el diseño del formulario a lo que necesita dibujarCamiseta
function datosPrenda(d) {
  const p = buscarProducto(d.producto);
  return { ...d, deporte: p.deporte, nombre: d.nombre || "Tu nombre", numero: d.numero || "10" };
}

function mostrar() {
  const d = leerDiseno();
  const p = buscarProducto(d.producto);
  vista3d.vestir(datosPrenda(d)).then(() => $("escenario").classList.remove("cargando"));
  $("precioVista").textContent = dinero(p.precio);
  $("fotoModelo").src = fotoSegura(p.fotos?.[0]);
  $("fotoModelo").alt = "Foto de referencia: " + p.nombre;
  $("textoModelo").textContent = `${p.nombre}. ${p.estado}. La foto es de referencia; tu camiseta sale con el diseño de la izquierda.`;
  $("btnEnviar").disabled = p.estado === "Agotado";
  $("btnQuitarEscudo").hidden = escudo === "";
  $("btnDeshacer").disabled = paso <= 0;
  $("btnRehacer").disabled = paso >= historial.length - 1;
  document.querySelectorAll(".muestra").forEach(m =>
    m.setAttribute("aria-pressed", m.dataset.a === d.principal && m.dataset.b === d.secundario));
}

// Guarda una foto del diseño cada vez que algo cambia
function registrar() {
  const foto = JSON.stringify(leerDiseno());
  if (historial[paso] !== foto) {
    historial = historial.slice(0, paso + 1);
    historial.push(foto);
    paso++;
  }
  mostrar();
}
function mover(n) {
  if (!historial[paso + n]) return;
  paso += n;
  ponerDiseno(JSON.parse(historial[paso]));
}

// El selector de deporte filtra la lista de modelos
function llenarModelos(deporte) {
  const lista = obtenerProductos().filter(p => p.deporte === deporte);
  $("producto").innerHTML = lista.map(p => `<option value="${p.id}">${escapar(p.nombre)}${p.estado === "Agotado" ? " (agotado)" : ""}</option>`).join("");
}
function elegirProducto(id) {
  const p = buscarProducto(id);
  $("deporte").value = p.deporte;
  llenarModelos(p.deporte);
  $("producto").value = p.id;
}

function coloresDelProducto() {
  const p = buscarProducto($("producto").value);
  $("diseno").value = p.diseno;
  $("principal").value = p.principal;
  $("secundario").value = p.secundario;
}

// Escudo: se achica a 160 px para que no llene el localStorage
async function cargarEscudo() {
  const archivo = $("escudo").files[0];
  $("escudo").value = "";
  if (!archivo) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(archivo.type)) return mostrarMensaje("El escudo debe ser PNG, JPG o WEBP.", "danger");
  if (archivo.size > 5 * 1024 * 1024) return mostrarMensaje("La imagen pesa más de 5 MB.", "danger");
  try {
    const foto = await createImageBitmap(archivo);
    const escala = Math.min(160 / foto.width, 160 / foto.height);
    const w = foto.width * escala, h = foto.height * escala;
    const lienzo = Object.assign(document.createElement("canvas"), { width: 160, height: 160 });
    lienzo.getContext("2d").drawImage(foto, (160 - w) / 2, (160 - h) / 2, w, h);
    escudo = lienzo.toDataURL("image/png");
    vista3d.girarA(0);
    registrar();
  } catch (e) {
    mostrarMensaje("No se pudo leer esa imagen.", "danger");
  }
}

async function descargarPng() {
  const [frente, espalda] = await carasDeCamiseta(datosPrenda(leerDiseno()));
  const lienzo = Object.assign(document.createElement("canvas"), { width: 1300, height: 760 });
  const ctx = lienzo.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1300, 760);
  ctx.drawImage(frente, 30, 40, 600, 640);
  ctx.drawImage(espalda, 670, 40, 600, 640);
  ctx.fillStyle = "#14241f";
  ctx.font = "26px Saira, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Dragon Sport, Guayaquil. WhatsApp 096 890 9523", 650, 730);
  const a = document.createElement("a");
  a.href = lienzo.toDataURL("image/png");
  a.download = "mi-camiseta.png";
  a.click();
}

// El diseño viaja en la dirección: ?producto=1&diseno=rayas&...
async function copiarEnlace() {
  const d = leerDiseno();
  const url = location.href.split("?")[0] + "?" + new URLSearchParams(CONTROLES.map(id => [id, d[id]]));
  try {
    await navigator.clipboard.writeText(url);
    mostrarMensaje(escudo ? "Enlace copiado. El escudo no viaja en el enlace." : "Enlace del diseño copiado.");
  } catch (e) {
    prompt("Copia este enlace:", url);
  }
}

// Diseños guardados
function guardarMiDiseno() {
  const lista = leer(CLAVES.disenos, []);
  const d = leerDiseno();
  lista.unshift({ id: Date.now(), ...d });
  if (!guardar(CLAVES.disenos, lista.slice(0, 12))) return;
  mostrarGuardados();
  mostrarMensaje("Diseño guardado. También puedes usarlo en un pedido de equipo.");
}
function mostrarGuardados() {
  const lista = leer(CLAVES.disenos, []).filter(d => buscarProducto(d.producto));
  $("zonaGuardados").hidden = lista.length === 0;
  $("guardados").innerHTML = lista.map(d => `<div class="guardado">
    <button type="button" data-abrir="${d.id}" aria-label="Abrir diseño">${dibujarCamiseta(datosPrenda(d))}</button>
    <button type="button" class="btn btn-sm btn-link" data-borrar="${d.id}">Borrar</button></div>`).join("");
}

function validar() {
  const n = Number($("cantidad").value);
  return [
    marcarCampo($("nombre"), /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ. ]{2,12}$/.test($("nombre").value.trim()) ? "" : "De 2 a 12 letras."),
    marcarCampo($("numero"), /^\d{1,2}$/.test($("numero").value) ? "" : "Del 0 al 99."),
    marcarCampo($("talla"), $("talla").value ? "" : "Elige una talla."),
    marcarCampo($("cantidad"), Number.isInteger(n) && n >= 1 && n <= 200 ? "" : "De 1 a 200.")
  ].every(Boolean);
}

function enviarAlCarrito(evento) {
  evento.preventDefault();
  if (!validar()) return;
  const d = leerDiseno();
  const p = buscarProducto(d.producto);
  const item = {
    ...d, id: idEditar ?? Date.now(), tipo: "individual",
    productoId: p.id, producto: p.nombre, deporte: p.deporte, precio: p.precio,
    talla: $("talla").value, cantidad: Number($("cantidad").value)
  };
  if (idEditar) {
    const carrito = obtenerCarrito();
    const i = carrito.findIndex(x => x.id === item.id);
    if (i >= 0) carrito[i] = item; else carrito.push(item);
    guardarCarrito(carrito);
    location.href = "carrito.html";
    return;
  }
  const resultado = sumarAlCarrito(item);
  mostrarMensaje(resultado === "sumado" ? "Ya tenías esta camiseta: se sumó la cantidad." : "Camiseta agregada al carrito.");
}

function iniciar() {
  const opciones = (obj) => Object.entries(obj).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  const deportes = DEPORTES.filter(d => obtenerProductos().some(p => p.deporte === d));
  $("deporte").innerHTML = deportes.map(d => `<option>${d}</option>`).join("");
  elegirProducto(obtenerProductos()[0].id);
  $("diseno").innerHTML = opciones(DISENOS);
  $("letra").innerHTML = opciones({ deportiva: "Deportiva", universitaria: "Universitaria", urbana: "Urbana" });
  $("talla").innerHTML += TALLAS.map(t => `<option>${t}</option>`).join("");
  $("muestras").innerHTML = COMBINACIONES.map(([a, b], i) =>
    `<button type="button" class="muestra" data-a="${a}" data-b="${b}" aria-label="Combinación ${i + 1}" style="background:linear-gradient(135deg, ${a} 50%, ${b} 50%)"></button>`).join("");

  vista3d = new Giro3D($("lienzo"));

  // Puede venir del catálogo, de un enlace compartido o del carrito
  const url = new URLSearchParams(location.search);
  if (buscarProducto(url.get("producto"))) elegirProducto(url.get("producto"));
  coloresDelProducto();
  CONTROLES.slice(1).forEach(id => {
    const v = url.get(id);
    if (v === null) return;
    if (id === "principal" || id === "secundario") { if (/^#[0-9a-f]{6}$/i.test(v)) $(id).value = v; }
    else if (id === "alto") { if (/^-?\d{1,2}$/.test(v)) $(id).value = v; }
    else if ($(id).tagName !== "SELECT" || [...$(id).options].some(o => o.value === v)) $(id).value = v.slice(0, $(id).maxLength > 0 ? $(id).maxLength : 20);
  });
  const item = obtenerCarrito().find(i => i.id === Number(url.get("editar")) && i.tipo === "individual");
  if (item && buscarProducto(item.productoId)) {
    idEditar = item.id;
    elegirProducto(item.productoId);
    ponerDiseno({ ...item, producto: item.productoId });
    $("talla").value = item.talla;
    $("cantidad").value = item.cantidad;
    $("btnEnviar").textContent = "Guardar cambios";
  }
  registrar();
  mostrarGuardados();
  setTimeout(mostrar, 250); // segunda pasada, ya con las letras listas

  // Eventos
  $("deporte").addEventListener("change", () => { llenarModelos($("deporte").value); coloresDelProducto(); registrar(); });
  $("producto").addEventListener("change", () => { coloresDelProducto(); registrar(); });
  CONTROLES.slice(1).forEach(id => {
    $(id).addEventListener("input", mostrar);
    $(id).addEventListener("change", registrar);
  });
  $("nombre").addEventListener("focus", () => vista3d.girarA(Math.PI));
  $("cuello").addEventListener("change", () => vista3d.girarA(0));
  $("muestras").addEventListener("click", e => {
    const m = e.target.closest(".muestra");
    if (!m) return;
    $("principal").value = m.dataset.a;
    $("secundario").value = m.dataset.b;
    registrar();
  });
  $("escudo").addEventListener("change", cargarEscudo);
  $("btnQuitarEscudo").addEventListener("click", () => { escudo = ""; registrar(); });
  $("btnFrente").addEventListener("click", () => vista3d.girarA(0));
  $("btnEspalda").addEventListener("click", () => vista3d.girarA(Math.PI));
  $("btnDeshacer").addEventListener("click", () => mover(-1));
  $("btnRehacer").addEventListener("click", () => mover(1));
  $("btnPng").addEventListener("click", descargarPng);
  $("btnEnlace").addEventListener("click", copiarEnlace);
  $("btnGuardar").addEventListener("click", guardarMiDiseno);
  $("guardados").addEventListener("click", e => {
    const abrir = e.target.closest("[data-abrir]"), borrar = e.target.closest("[data-borrar]");
    const lista = leer(CLAVES.disenos, []);
    if (abrir) {
      const d = lista.find(x => x.id == abrir.dataset.abrir);
      elegirProducto(d.producto);
      ponerDiseno(d);
      registrar();
      mostrarMensaje("Diseño cargado.");
    }
    if (borrar) confirmar("¿Borrar este diseño guardado?", "Borrar").then(si => {
      if (!si) return;
      guardar(CLAVES.disenos, leer(CLAVES.disenos, []).filter(d => d.id != borrar.dataset.borrar));
      mostrarGuardados();
    });
  });
  document.addEventListener("keydown", e => {
    if (!(e.ctrlKey || e.metaKey) || e.target.matches("input[type=text], input:not([type])")) return;
    if (e.key.toLowerCase() === "z") { e.preventDefault(); mover(e.shiftKey ? 1 : -1); }
  });
  $("formPersonalizar").addEventListener("submit", enviarAlCarrito);
}

if (obtenerProductos().length === 0) {
  $("zona").innerHTML = `<div class="col-12"><div class="vacio">Todavía no hay productos. Crea uno en <a href="admin.html">Administración</a>.</div></div>`;
} else {
  iniciar();
}
