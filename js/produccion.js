// Hoja que se imprime para el taller
// Luis Castro

const hoja = document.getElementById("hoja");
const pedido = obtenerPedidos().find(p => p.numero === parametroUrl("pedido"));

function bloque(item) {
  // un pedido individual se trata como un equipo de una sola línea
  const filas = item.tipo === "equipo" ? item.jugadores.map(j => ({ ...j, cantidad: 1 })) : [item];
  const porTalla = TALLAS.map(t => [t, filas.filter(f => f.talla === t).reduce((s, f) => s + f.cantidad, 0)]).filter(x => x[1] > 0);
  const muestra = { ...item, nombre: filas[0].nombre, numero: filas[0].numero };
  return `<section class="mb-4">
    <h2>${item.cantidad} × ${escapar(item.producto)}${item.tipo === "equipo" ? `, ${escapar(item.equipo)}` : ""}</h2>
    <div class="row g-3">
      <div class="col-5 text-center hoja-prenda">${dibujarCamiseta({ ...muestra, lado: "frente" })}${dibujarCamiseta(muestra)}
        <p class="mb-1">Principal ${escapar(item.principal)}<br>Secundario ${escapar(item.secundario)}</p>
        <p class="mb-0"><strong>${porTalla.map(([t, n]) => `${n} ${t}`).join(", ")}</strong></p></div>
      <div class="col-7"><table class="table table-sm"><thead><tr><th>Nombre</th><th>N.º</th><th>Talla</th><th>Posición</th><th>Cant.</th><th>Hecho</th></tr></thead>
        <tbody>${filas.map(f => `<tr><td>${escapar(f.nombre)}</td><td>${escapar(f.numero)}</td><td>${escapar(f.talla)}</td><td>${escapar(f.posicion || "")}</td><td>${f.cantidad}</td><td>☐</td></tr>`).join("")}</tbody></table></div>
    </div></section>`;
}

if (!pedido) {
  hoja.innerHTML = `<p class="mb-0">No encontramos ese pedido. Vuelve a <a href="admin.html">Administración</a>.</p>`;
  document.getElementById("btnImprimir").hidden = true;
} else {
  hoja.innerHTML = `<h1 class="h2">Orden de producción ${escapar(pedido.numero)}</h1>
    <p>Cliente: ${escapar(pedido.cliente.nombre)}. Entrega: ${escapar(pedido.cliente.entrega)}.</p>${pedido.items.map(bloque).join("")}`;
  document.getElementById("btnImprimir").addEventListener("click", () => window.print());
}
