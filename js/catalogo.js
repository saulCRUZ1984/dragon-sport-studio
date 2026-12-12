// Portada y catálogo: categorías, destacados, filtros, favoritos,
// detalle del producto y galería
// Francisco Cruz

const $ = id => document.getElementById(id);
let favoritos = leer(CLAVES.favoritos, []);
let productoAbierto = null;

const ICONO_CORAZON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>`;

// "Clásico" -> "clasico", para buscar sin tildes
function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const ORDENES = {
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  barato: (a, b) => a.precio - b.precio,
  caro: (a, b) => b.precio - a.precio
};

function claseEstado(estado) { return "etiqueta-" + normalizar(estado).replace(" ", "-"); }
function etiquetas(p) {
  return `<span class="etiqueta ${claseEstado(p.estado)}">${escapar(p.estado)}</span>${p.destacado ? ` <span class="etiqueta etiqueta-destacado">Destacado</span>` : ""}`;
}

function tarjeta(p) {
  const fav = favoritos.includes(p.id);
  const agotado = p.estado === "Agotado";
  return `<div class="col"><article class="card producto">
      <button class="foto" type="button" data-detalle="${p.id}" aria-label="Ver detalles de ${escapar(p.nombre)}">
        <img src="${fotoSegura(p.fotos?.[0])}" alt="${escapar(p.nombre)}" loading="lazy">
        <span class="insignias">${etiquetas(p)}</span>
      </button>
      <button class="corazon" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favorito: ${escapar(p.nombre)}">${ICONO_CORAZON}</button>
      <div class="card-body">
        <p class="small text-secondary mb-0">${escapar(p.deporte)}</p>
        <div class="d-flex justify-content-between gap-2"><h3>${escapar(p.nombre)}</h3><span class="precio">${dinero(p.precio)}</span></div>
        <p class="text-secondary small mb-2">${escapar(p.descripcion)}</p>
        <div class="d-flex flex-wrap gap-2 mt-auto">
          <a class="btn btn-fuego flex-fill${agotado ? " disabled" : ""}" ${agotado ? 'aria-disabled="true" tabindex="-1"' : ""} href="personalizador.html?producto=${p.id}">Personalizar</a>
          <button class="btn btn-verde flex-fill" type="button" data-detalle="${p.id}" ${agotado ? "disabled" : ""}>Agregar al carrito</button>
          <button class="btn btn-link w-100 p-0" type="button" data-detalle="${p.id}">Ver detalles</button>
        </div>
      </div>
    </article></div>`;
}

function mostrarCatalogo() {
  const texto = normalizar($("buscador").value.trim());
  const deporte = $("filtroDeporte").value;
  const min = Number($("precioMin").value) || 0;
  const max = $("precioMax").value === "" ? Infinity : Number($("precioMax").value);
  if (!marcarCampo($("precioMax"), min > max ? "Debe ser mayor que el mínimo." : "")) return;

  const lista = obtenerProductos().filter(p =>
    normalizar(p.nombre + " " + p.descripcion).includes(texto) &&
    (!deporte || p.deporte === deporte) &&
    p.precio >= min && p.precio <= max &&
    (!$("soloFavoritos").checked || favoritos.includes(p.id)) &&
    (!$("soloDestacados").checked || p.destacado)
  );
  if (ORDENES[$("orden").value]) lista.sort(ORDENES[$("orden").value]);

  $("contador").textContent = lista.length === 1 ? "1 producto" : `${lista.length} productos`;
  $("rejilla").innerHTML = lista.map(tarjeta).join("")
    || `<div class="col-12 w-100"><div class="vacio"><p>No hay productos con esos filtros.</p><button class="btn btn-fuego" type="reset" form="filtros">Restablecer filtros</button></div></div>`;
}

function mostrarDestacados() {
  const lista = obtenerProductos().filter(p => p.destacado).slice(0, 8);
  $("destacados").closest("section").hidden = lista.length === 0;
  $("destacados").innerHTML = lista.map(tarjeta).join("");
}

// Categorías: fijan el filtro y bajan al catálogo
function mostrarCategorias() {
  $("categorias").innerHTML = DEPORTES.map(d => {
    const n = obtenerProductos().filter(p => p.deporte === d).length;
    const foto = FOTO + "categorias/" + normalizar(d) + "-01.jpg";
    return `<div class="col-md-4"><button class="categoria" type="button" data-deporte="${d}">
      <img src="${foto}" alt="" loading="lazy"><span><strong>${d}</strong>${n} ${n === 1 ? "modelo" : "modelos"}</span></button></div>`;
  }).join("");
}
$("categorias").addEventListener("click", e => {
  const boton = e.target.closest("[data-deporte]");
  if (!boton) return;
  $("filtroDeporte").value = boton.dataset.deporte;
  mostrarCatalogo();
  $("catalogo").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});

// Detalle del producto (vista rápida)
const modalDetalle = new bootstrap.Modal("#modalProducto");

function verFoto(src) {
  $("detalleFoto").src = src;
  document.querySelectorAll("#detalleMiniaturas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.foto === src));
}

function abrirDetalle(id) {
  const p = buscarProducto(id);
  if (!p) return;
  productoAbierto = p;
  const fotos = (p.fotos?.length ? p.fotos : [""]).map(fotoSegura);
  $("tituloDetalle").textContent = p.nombre;
  $("detalleFoto").alt = p.nombre;
  $("detalleMiniaturas").innerHTML = fotos.length < 2 ? "" : fotos.map((f, i) =>
    `<button type="button" data-foto="${f}" aria-label="Foto ${i + 1}"><img src="${f}" alt=""></button>`).join("");
  verFoto(fotos[0]);
  $("detalleEtiquetas").innerHTML = `${escapar(p.deporte)} · ${etiquetas(p)}`;
  $("detallePrecio").textContent = dinero(p.precio);
  $("detalleDescripcion").textContent = p.descripcion;
  $("linkPersonalizar").href = "personalizador.html?producto=" + p.id;
  const agotado = p.estado === "Agotado";
  $("btnRapido").disabled = agotado;
  $("btnRapido").textContent = agotado ? "Agotado por ahora" : "Agregar al carrito sin personalizar";
  $("formRapido").reset();
  ["rapidoTalla", "rapidoCantidad"].forEach(i => marcarCampo($(i), ""));
  const otros = obtenerProductos().filter(x => x.deporte === p.deporte && x.id !== p.id).slice(0, 3);
  $("recomendados").innerHTML = otros.map(x => `<button class="recomendado" type="button" data-detalle="${x.id}">
    <img src="${fotoSegura(x.fotos?.[0])}" alt=""><span><strong>${escapar(x.nombre)}</strong><br>${dinero(x.precio)}</span></button>`).join("")
    || `<p class="text-secondary">No hay otros modelos de ${escapar(p.deporte)}.</p>`;
  modalDetalle.show();
}

$("detalleMiniaturas").addEventListener("click", e => {
  const b = e.target.closest("[data-foto]");
  if (b) verFoto(b.dataset.foto);
});

$("formRapido").addEventListener("submit", e => {
  e.preventDefault();
  const cantidad = Number($("rapidoCantidad").value);
  const bien = [
    marcarCampo($("rapidoTalla"), $("rapidoTalla").value ? "" : "Elige una talla."),
    marcarCampo($("rapidoCantidad"), Number.isInteger(cantidad) && cantidad >= 1 && cantidad <= 200 ? "" : "De 1 a 200.")
  ].every(Boolean);
  if (!bien) return;
  const p = productoAbierto;
  const resultado = sumarAlCarrito({
    id: Date.now(), tipo: "individual", productoId: p.id, producto: p.nombre, deporte: p.deporte, precio: p.precio,
    diseno: p.diseno, principal: p.principal, secundario: p.secundario, foto: p.fotos?.[0] || "",
    nombre: "", numero: "", talla: $("rapidoTalla").value, cantidad
  });
  modalDetalle.hide();
  mostrarMensaje(resultado === "sumado" ? "Se sumó a la prenda igual que ya tenías." : "Agregado al carrito.");
});

// Clic en tarjetas: favoritos y detalle (un solo evento para todo)
document.addEventListener("click", e => {
  const fav = e.target.closest("[data-fav]");
  if (fav) {
    const id = Number(fav.dataset.fav);
    favoritos = favoritos.includes(id) ? favoritos.filter(f => f !== id) : [...favoritos, id];
    guardar(CLAVES.favoritos, favoritos);
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.setAttribute("aria-pressed", favoritos.includes(id)));
    if ($("soloFavoritos").checked) mostrarCatalogo();
    mostrarMensaje(favoritos.includes(id) ? "Agregado a favoritos." : "Quitado de favoritos.");
    return;
  }
  const det = e.target.closest("[data-detalle]");
  if (det) abrirDetalle(det.dataset.detalle);
});

["buscador", "precioMin", "precioMax"].forEach(id => $(id).addEventListener("input", mostrarCatalogo));
["filtroDeporte", "orden", "soloFavoritos", "soloDestacados"].forEach(id => $(id).addEventListener("change", mostrarCatalogo));
$("filtros").addEventListener("reset", () => setTimeout(mostrarCatalogo));
$("filtros").addEventListener("submit", e => e.preventDefault());

// Vitrina de la portada: la camiseta lleva lo que escribe el visitante
function vitrina() {
  $("vitrina").innerHTML = dibujarCamiseta({
    deporte: "Fútbol", diseno: "escamas", principal: "#0e5a45", secundario: "#ffc23c",
    nombre: $("apellido").value.trim() || "Tu apellido", numero: $("dorsal").value || "10"
  });
}
["apellido", "dorsal"].forEach(id => $(id).addEventListener("input", () => {
  $("dorsal").value = $("dorsal").value.replace(/\D/g, "");
  vitrina();
}));
$("formPortada").addEventListener("submit", e => {
  e.preventDefault();
  location.href = "personalizador.html?" + new URLSearchParams({
    producto: obtenerProductos()[0]?.id ?? "", diseno: "escamas", principal: "#0e5a45", secundario: "#ffc23c",
    nombre: $("apellido").value.trim(), numero: $("dorsal").value
  });
});

// Galería con visor
const FOTOS_GALERIA = Array.from({ length: 11 }, (_, i) => `${FOTO}galeria/galeria-${String(i + 1).padStart(2, "0")}.jpg`);
let fotoActual = 0;
const modalFoto = new bootstrap.Modal("#modalFoto");
$("galeria").innerHTML = FOTOS_GALERIA.map((f, i) =>
  `<button type="button" data-galeria="${i}" aria-label="Ampliar foto ${i + 1}"><img src="${f}" alt="Uniformes deportivos en juego, foto ${i + 1}" loading="lazy"></button>`).join("");
function verGaleria(i) {
  fotoActual = (i + FOTOS_GALERIA.length) % FOTOS_GALERIA.length;
  $("fotoGrande").src = FOTOS_GALERIA[fotoActual];
  $("fotoGrande").alt = `Foto ${fotoActual + 1} de ${FOTOS_GALERIA.length}`;
}
$("galeria").addEventListener("click", e => {
  const b = e.target.closest("[data-galeria]");
  if (!b) return;
  verGaleria(Number(b.dataset.galeria));
  modalFoto.show();
});
$("fotoAnterior").addEventListener("click", () => verGaleria(fotoActual - 1));
$("fotoSiguiente").addEventListener("click", () => verGaleria(fotoActual + 1));
$("modalFoto").addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") verGaleria(fotoActual - 1);
  if (e.key === "ArrowRight") verGaleria(fotoActual + 1);
});

// Búsqueda desde la barra de cualquier página: index.html?buscar=...
const busqueda = parametroUrl("buscar");
if (busqueda) {
  $("buscador").value = busqueda.slice(0, 60);
  document.querySelector(".buscador-global input").value = busqueda.slice(0, 60);
}

$("rapidoTalla").innerHTML += TALLAS.map(t => `<option>${t}</option>`).join("");
vitrina();
mostrarCategorias();
mostrarDestacados();
mostrarCatalogo();
if (busqueda) $("catalogo").scrollIntoView();
