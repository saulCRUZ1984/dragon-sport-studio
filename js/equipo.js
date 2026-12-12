// Pedido de equipo
// Luis Castro

const $ = id => document.getElementById(id);
let jugadores = [];
let editando = -1;        // fila que se está editando
let idEnCarrito = null;   // cuando se entra con "Editar lista"
let estilo = {};          // diseño, letra, cuello y escudo

const POSICIONES = {
  "Fútbol": ["Arquero", "Defensa", "Mediocampista", "Delantero"],
  "Básquet": ["Base", "Escolta", "Alero", "Ala-pívot", "Pívot"],
  "Vóley": ["Armador", "Opuesto", "Central", "Punta", "Líbero"]
};
function llenarPosiciones() {
  const actual = $("posicion").value;
  $("posicion").innerHTML = `<option value="">Sin definir</option>` + (POSICIONES[prenda().deporte] || []).map(p => `<option>${p}</option>`).join("");
  $("posicion").value = actual;
}

// Uniforme elegido: producto + colores + estilo
function prenda() {
  const p = buscarProducto($("producto").value);
  return { ...p, ...estilo, diseno: estilo.diseno || p.diseno, deporte: p.deporte, principal: $("principal").value, secundario: $("secundario").value };
}

function guardarBorrador() {
  if (idEnCarrito !== null) return;
  guardar(CLAVES.borrador, {
    equipo: $("equipo").value, producto: $("producto").value,
    principal: $("principal").value, secundario: $("secundario").value, estilo, jugadores
  });
}

function mostrarVista() {
  const ultimo = jugadores.at(-1);
  $("vista").innerHTML = dibujarCamiseta({
    ...prenda(),
    nombre: $("nombre").value.trim() || ultimo?.nombre || "Jugador",
    numero: $("numero").value || ultimo?.numero || "1"
  });
}

function refrescar() {
  $("jugadores").innerHTML = jugadores.map((j, i) => `<tr class="${i === editando ? "table-active" : ""}">
      <td>${escapar(j.nombre)}</td><td>${escapar(j.numero)}</td><td>${escapar(j.talla)}</td><td>${escapar(j.posicion || "")}</td>
      <td class="text-end text-nowrap">
        <button class="btn btn-borde btn-sm" data-editar="${i}" aria-label="Editar a ${escapar(j.nombre)}">Editar</button>
        <button class="btn btn-outline-danger btn-sm" data-eliminar="${i}" aria-label="Eliminar a ${escapar(j.nombre)}">Eliminar</button>
      </td></tr>`).join("")
    || `<tr><td colspan="5" class="text-center text-secondary py-4">Agrega un jugador o pega la lista que te mandaron por WhatsApp.</td></tr>`;

  $("conteo").textContent = jugadores.length ? `(${jugadores.length})` : "";
  // Cuántas prendas de cada talla
  $("tallas").innerHTML = TALLAS.map(t => `<span class="talla"><b>${jugadores.filter(j => j.talla === t).length}</b> ${t}</span>`).join("");

  const { precio, deporte } = prenda();
  $("totales").innerHTML = htmlTotales(calcularTotales(jugadores.length ? [{ precio, cantidad: jugadores.length }] : []));
  $("btnAgregar").disabled = jugadores.length === 0;
  $("zonaCancha").hidden = jugadores.length === 0;
  pintarCancha($("cancha"), deporte, jugadores, prenda(), guardarBorrador);
  mostrarVista();
  guardarBorrador();
}

// Alta y edición de jugadores
function errorNumero(numero) {
  if (!/^\d{1,2}$/.test(numero)) return "Del 0 al 99.";
  // con Number, "07" y "7" son el mismo
  const otro = jugadores.find((j, i) => i !== editando && Number(j.numero) === Number(numero));
  return otro ? `El ${numero} ya es de ${otro.nombre}.` : "";
}

function guardarJugador(evento) {
  evento.preventDefault();
  const nombre = $("nombre").value.trim(), numero = $("numero").value, talla = $("talla").value, posicion = $("posicion").value;
  const bien = [
    marcarCampo($("nombre"), /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ. ]{2,12}$/.test(nombre) ? "" : "De 2 a 12 letras."),
    marcarCampo($("numero"), errorNumero(numero)),
    marcarCampo($("talla"), talla ? "" : "Elige la talla.")
  ].every(Boolean);
  if (!bien) return;

  if (editando >= 0) Object.assign(jugadores[editando], { nombre, numero, talla, posicion });
  else jugadores.push({ nombre, numero, talla, posicion });
  limpiar();
  refrescar();
  $("nombre").focus();
}

function limpiar() {
  editando = -1;
  $("formJugador").reset();
  ["nombre", "numero", "talla"].forEach(id => marcarCampo($(id), ""));
  $("posicion").value = "";
  $("btnJugador").textContent = "Agregar jugador";
  $("btnCancelar").hidden = true;
}

$("jugadores").addEventListener("click", e => {
  const { editar, eliminar } = e.target.dataset;
  if (editar !== undefined) {
    editando = Number(editar);
    ["nombre", "numero", "talla", "posicion"].forEach(c => $(c).value = jugadores[editando][c] || "");
    $("btnJugador").textContent = "Guardar";
    $("btnCancelar").hidden = false;
    refrescar();
    $("nombre").focus();
  }
  if (eliminar !== undefined) {
    const j = jugadores[Number(eliminar)];
    confirmar(`¿Quitar a ${j.nombre} (${j.numero}) del equipo?`, "Quitar").then(si => {
      if (!si) return;
      jugadores.splice(jugadores.indexOf(j), 1);
      limpiar();
      refrescar();
    });
  }
});

// Importar desde WhatsApp
function revisarLista() {
  const filas = leerLista($("textoLista").value, jugadores);
  const buenas = filas.filter(f => !f.error).length;
  $("previa").innerHTML = filas.map(f => `<tr><td>${f.error ? "✕" : "✓"}</td>
    <td>${escapar(f.nombre || f.linea)}</td><td>${escapar(f.numero)}</td><td>${escapar(f.talla)}</td>
    <td class="${f.error ? "text-danger-emphasis" : "text-secondary"}">${escapar(f.error) || "Listo"}</td></tr>`).join("");
  $("tablaPrevia").hidden = filas.length === 0;
  $("btnImportar").disabled = buenas === 0;
  $("btnImportar").textContent = buenas === 1 ? "Agregar 1 jugador" : `Agregar ${buenas} jugadores`;
  return filas;
}

function importar() {
  const filas = revisarLista();
  const buenas = filas.filter(f => !f.error);
  buenas.forEach(({ nombre, numero, talla }) => jugadores.push({ nombre, numero, talla }));
  limpiar();
  refrescar();
  // Las líneas con error se quedan para corregirlas
  const malas = filas.filter(f => f.error);
  $("textoLista").value = malas.map(f => f.linea).join("\n");
  revisarLista();
  if (malas.length === 0) bootstrap.Modal.getInstance("#modalLista").hide();
  mostrarMensaje(`${buenas.length} agregados${malas.length ? `, ${malas.length} por corregir` : ""}.`);
}

function agregarEquipo() {
  const equipo = $("equipo").value.trim();
  if (!marcarCampo($("equipo"), equipo.length >= 3 ? "" : "Escribe el nombre del equipo.")) return $("equipo").focus();
  const p = buscarProducto($("producto").value);
  const { diseno, principal, secundario, letra, cuello, escudo, alto, escudoLado } = prenda();
  const item = {
    id: idEnCarrito ?? Date.now(), tipo: "equipo", equipo, jugadores, cantidad: jugadores.length,
    productoId: p.id, producto: p.nombre, deporte: p.deporte, precio: p.precio,
    diseno, principal, secundario, letra, cuello, escudo, alto, escudoLado
  };
  const carrito = obtenerCarrito();
  const i = carrito.findIndex(x => x.id === item.id);
  if (i >= 0) carrito[i] = item; else carrito.push(item);
  guardarCarrito(carrito);
  if (idEnCarrito === null) localStorage.removeItem(CLAVES.borrador);
  location.href = "carrito.html";
}

function usarProducto() {
  const p = buscarProducto($("producto").value);
  estilo = {};
  $("principal").value = p.principal;
  $("secundario").value = p.secundario;
  $("disenoGuardado").value = "";
}

function iniciar() {
  $("producto").innerHTML = obtenerProductos().map(p => `<option value="${p.id}" ${p.estado === "Agotado" ? "disabled" : ""}>${escapar(p.nombre)} (${dinero(p.precio)})${p.estado === "Agotado" ? ", agotado" : ""}</option>`).join("");
  $("talla").innerHTML += TALLAS.map(t => `<option>${t}</option>`).join("");
  const guardados = leer(CLAVES.disenos, []).filter(d => buscarProducto(d.producto));
  $("grupoGuardados").hidden = guardados.length === 0;
  $("disenoGuardado").innerHTML += guardados.map((d, i) => `<option value="${i}">${escapar(buscarProducto(d.producto).nombre)}, ${escapar(d.nombre || "sin nombre")} ${escapar(d.numero)}</option>`).join("");
  usarProducto();

  const delCarrito = obtenerCarrito().find(i => i.tipo === "equipo" && i.id === Number(parametroUrl("editar")));
  const previo = delCarrito ?? leer(CLAVES.borrador, null);
  if (previo) {
    $("equipo").value = previo.equipo;
    jugadores = previo.jugadores;
    const id = delCarrito ? delCarrito.productoId : previo.producto;
    if (buscarProducto(id)) {
      $("producto").value = id;
      $("principal").value = previo.principal;
      $("secundario").value = previo.secundario;
      estilo = previo.estilo ?? { diseno: previo.diseno, letra: previo.letra, cuello: previo.cuello, escudo: previo.escudo, alto: previo.alto, escudoLado: previo.escudoLado };
    }
  }
  if (delCarrito) {
    idEnCarrito = delCarrito.id;
    $("btnAgregar").textContent = "Guardar cambios";
  } else if (buscarProducto(parametroUrl("producto"))) {
    $("producto").value = parametroUrl("producto");
    usarProducto();
  }

  $("producto").addEventListener("change", () => { usarProducto(); llenarPosiciones(); refrescar(); });
  $("disenoGuardado").addEventListener("change", () => {
    const d = guardados[$("disenoGuardado").value];
    if (!d) return;
    $("producto").value = d.producto;
    $("principal").value = d.principal;
    $("secundario").value = d.secundario;
    estilo = { diseno: d.diseno, letra: d.letra, cuello: d.cuello, escudo: d.escudo, alto: d.alto, escudoLado: d.escudoLado };
    llenarPosiciones();
    refrescar();
  });
  ["nombre", "numero"].forEach(id => $(id).addEventListener("input", mostrarVista));
  ["principal", "secundario", "equipo"].forEach(id => $(id).addEventListener("change", refrescar));
  $("formJugador").addEventListener("submit", guardarJugador);
  $("btnCancelar").addEventListener("click", () => { limpiar(); refrescar(); });
  $("textoLista").addEventListener("input", revisarLista);
  $("btnImportar").addEventListener("click", importar);
  $("btnFormacion").addEventListener("click", () => { jugadores.forEach(j => delete j.lugar); refrescar(); });
  $("btnAgregar").addEventListener("click", agregarEquipo);
  llenarPosiciones();
  refrescar();
}

if (obtenerProductos().length === 0) {
  $("zona").innerHTML = `<div class="col-12"><div class="vacio">Todavía no hay productos. Crea uno en <a href="admin.html">Administración</a>.</div></div>`;
} else {
  iniciar();
}
