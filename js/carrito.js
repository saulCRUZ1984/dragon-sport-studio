// Carrito de compras
// Francisco Cruz

const listaCarrito = document.getElementById("listaCarrito");
const zonaResumen = document.getElementById("resumen");

// Una prenda sin nombre ni número se compró tal como sale en el catálogo
function personalizada(item) { return item.tipo === "equipo" || item.nombre !== "" || item.numero !== ""; }

function imagenItem(item) {
  if (!personalizada(item) && item.foto) return `<img src="${fotoSegura(item.foto)}" alt="">`;
  return dibujarCamiseta({ ...item, nombre: "", numero: item.tipo === "equipo" ? item.jugadores[0].numero : item.numero });
}

function detalleItem(item) {
  if (item.tipo === "equipo") {
    const filas = item.jugadores.map(j => `<li>${escapar(j.nombre)}, ${escapar(j.numero)}, talla ${escapar(j.talla)}${j.posicion ? `, ${escapar(j.posicion)}` : ""}</li>`).join("");
    return `<p class="mb-1 text-secondary">Equipo ${escapar(item.equipo)}, ${item.jugadores.length} jugadores. <a href="equipo.html?editar=${item.id}">Editar lista</a></p>
      <details><summary>Ver nombres, números y tallas</summary><ul class="small mb-0 mt-2">${filas}</ul></details>`;
  }
  if (!personalizada(item)) return `<p class="mb-1 text-secondary">Sin nombre ni número, talla ${escapar(item.talla)}.</p>`;
  return `<p class="mb-1 text-secondary">${escapar(item.nombre)}, número ${escapar(item.numero)}, talla ${escapar(item.talla)}. <a href="personalizador.html?editar=${item.id}">Ver o editar diseño</a></p>`;
}

function filaItem(item) {
  const equipo = item.tipo === "equipo";
  return `<article class="panel mb-3 d-flex flex-wrap flex-md-nowrap gap-3 align-items-start">
    <div class="miniatura">${imagenItem(item)}</div>
    <div style="flex:1 1 200px">
      <h2 class="fs-4 mb-1">${escapar(item.producto)}</h2>
      ${detalleItem(item)}
      <p class="mb-0 small cifra">${dinero(item.precio)} c/u</p>
    </div>
    <div>
      <label class="form-label small mb-1" for="cant${item.id}">Cantidad</label>
      <input class="form-control" style="width:90px" type="number" min="1" max="200" id="cant${item.id}"
        data-cantidad="${item.id}" value="${item.cantidad}" ${equipo ? "disabled" : ""}>
      ${equipo ? `<p class="small text-secondary mb-0 mt-1" style="max-width:110px">Según la lista</p>` : ""}
    </div>
    <p class="mb-0 fw-semibold cifra pt-4" style="min-width:80px">${dinero(item.precio * item.cantidad)}</p>
    <button class="btn btn-outline-danger btn-sm mt-4" data-eliminar="${item.id}" aria-label="Eliminar ${escapar(item.producto)}">Eliminar</button>
  </article>`;
}

function mostrarCarrito() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) {
    listaCarrito.innerHTML = `<div class="vacio"><h2 class="fs-3">Tu carrito está vacío</h2><p class="text-secondary">Elige un modelo del catálogo o arma el pedido de tu equipo.</p>
      <div class="d-flex flex-wrap justify-content-center gap-2"><a class="btn btn-fuego" href="index.html#catalogo">Ver el catálogo</a><a class="btn btn-borde" href="equipo.html">Pedido de equipo</a></div></div>`;
    zonaResumen.hidden = true;
    return;
  }
  zonaResumen.hidden = false;
  listaCarrito.innerHTML = carrito.map(filaItem).join("");
  // calcularTotales y htmlTotales están en calculos.js (los usa todo el sistema)
  document.getElementById("totales").innerHTML = htmlTotales(calcularTotales(carrito));
}

listaCarrito.addEventListener("change", evento => {
  const id = Number(evento.target.dataset.cantidad);
  if (!id) return;
  const cantidad = Number(evento.target.value);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 200) {
    mostrarMensaje("La cantidad va de 1 a 200.", "danger");
    mostrarCarrito(); // vuelve al valor anterior
    return;
  }
  const carrito = obtenerCarrito();
  carrito.find(item => item.id === id).cantidad = cantidad;
  guardarCarrito(carrito);
  mostrarCarrito();
});

listaCarrito.addEventListener("click", async evento => {
  const id = Number(evento.target.dataset.eliminar);
  if (!id) return;
  const item = obtenerCarrito().find(i => i.id === id);
  if (!await confirmar(`¿Quitar ${item.producto} del carrito?`, "Quitar")) return;
  guardarCarrito(obtenerCarrito().filter(i => i.id !== id));
  mostrarCarrito();
  mostrarMensaje("Producto quitado del carrito.");
});

mostrarCarrito();
