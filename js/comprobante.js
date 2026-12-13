// FUNCIONALIDAD 4 (parte 3): comprobante imprimible
// Luis Castro

const hoja = document.getElementById("hoja");
const pedido = obtenerPedidos().find(p => p.numero === parametroUrl("pedido"));

function filaComprobante(item) {
  const detalle = item.tipo === "equipo"
    ? `Equipo ${escapar(item.equipo)}: ` + item.jugadores.map(j => `${escapar(j.nombre)} #${escapar(j.numero)} (${escapar(j.talla)})`).join(", ")
    : item.nombre || item.numero ? `${escapar(item.nombre)} #${escapar(item.numero)} (${escapar(item.talla)})` : `Sin personalizar, talla ${escapar(item.talla)}`;
  return `<tr><td><strong>${escapar(item.producto)}</strong><br><small>${detalle}</small></td>
    <td class="text-end">${item.cantidad}</td><td class="text-end cifra">${dinero(item.precio)}</td>
    <td class="text-end cifra">${dinero(item.precio * item.cantidad)}</td></tr>`;
}

document.getElementById("avisoNuevo").hidden = !pedido || parametroUrl("nuevo") !== "1";

if (!pedido) {
  hoja.innerHTML = `<p class="mb-0">No encontramos ese pedido. Revisa la lista en <a href="admin.html">Administración</a>.</p>`;
  document.getElementById("btnImprimir").hidden = true;
} else {
  document.title = `Comprobante ${pedido.numero}`;
  const c = pedido.cliente, t = pedido.totales;
  hoja.innerHTML = `
    <div class="d-flex flex-wrap justify-content-between gap-3 mb-4">
      <div><h1 class="h2 mb-1">Dragon Sport</h1>
        <p class="mb-0">Ropa deportiva personalizada<br>Guayaquil, Ecuador<br>WhatsApp 096 890 9523</p></div>
      <div class="text-sm-end"><h2 class="mb-1">Pedido ${pedido.numero}</h2>
        <p class="mb-0">${new Date(pedido.fecha).toLocaleString("es-EC", { dateStyle: "long", timeStyle: "short" })}<br>Estado: ${escapar(pedido.estado)}</p></div>
    </div>
    <div class="row mb-4">
      <p class="col-sm-6 mb-0"><strong>Cliente</strong><br>${escapar(c.nombre)}<br>Cédula ${escapar(c.cedula)}<br>${escapar(c.telefono)}<br>${escapar(c.correo)}</p>
      <p class="col-sm-6 mb-0"><strong>Entrega</strong><br>${escapar(c.entrega)}</p>
    </div>
    <div class="table-responsive"><table class="table">
      <thead><tr><th>Producto</th><th class="text-end">Cant.</th><th class="text-end">Precio</th><th class="text-end">Valor</th></tr></thead>
      <tbody>${pedido.items.map(filaComprobante).join("")}</tbody></table></div>
    <div class="totales">
      <div><span>Subtotal</span><span>${dinero(t.subtotal)}</span></div>
      <div><span>Descuento</span><span>${t.descuento > 0 ? "-" : ""}${dinero(t.descuento)}</span></div>
      <div><span>IVA (15 %)</span><span>${dinero(t.iva)}</span></div>
      <div class="total"><span>Total</span><span>${dinero(t.total)}</span></div>
    </div>
    <p class="small mt-4 mb-0">Comprobante de pedido. No reemplaza a una factura.</p>`;

  // Mensaje listo para WhatsApp
  const mensaje = [
    `Hola Dragon Sport, confirmo mi pedido ${pedido.numero}.`,
    ...pedido.items.map(i => `- ${i.cantidad} x ${i.producto}${i.tipo === "equipo" ? ` (equipo ${i.equipo})` : ""}`),
    `Total: ${dinero(t.total)}`, `Entrega: ${c.entrega}`, `A nombre de: ${c.nombre}`
  ].join("\n");
  const enlace = document.getElementById("btnWhatsapp");
  enlace.href = "https://wa.me/593968909523?text=" + encodeURIComponent(mensaje);
  enlace.hidden = false;
  document.getElementById("linkRastrear").href = "rastrear.html?pedido=" + encodeURIComponent(pedido.numero);
  document.getElementById("linkRastrear").hidden = false;
  document.getElementById("btnImprimir").addEventListener("click", () => window.print());
}
