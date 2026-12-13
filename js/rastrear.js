// El cliente consulta en qué va su pedido
// Luis Castro

const PASOS = ["Pendiente", "En producción", "Entregado"];
const form = document.getElementById("formRastrear");
const numero = document.getElementById("numero");
const cedula = document.getElementById("cedula");
numero.value = parametroUrl("pedido") ?? "";

// Historial de los pedidos hechos desde este navegador
const mios = leer(CLAVES.misPedidos, []).map(n => obtenerPedidos().find(p => p.numero === n)).filter(Boolean).reverse();
document.getElementById("zonaMisPedidos").hidden = mios.length === 0;
document.getElementById("misPedidos").innerHTML = mios.map(p => `<button class="btn btn-borde text-start" type="button" data-pedido="${escapar(p.numero)}">
  <strong>${escapar(p.numero)}</strong>, ${new Date(p.fecha).toLocaleDateString("es-EC")}<br><span class="small">${escapar(p.estado)}, ${dinero(p.totales.total)}</span></button>`).join("");
document.getElementById("misPedidos").addEventListener("click", e => {
  const b = e.target.closest("[data-pedido]");
  if (!b) return;
  const p = obtenerPedidos().find(x => x.numero === b.dataset.pedido);
  numero.value = p.numero;
  cedula.value = p.cliente.cedula;
  form.requestSubmit();
});

form.addEventListener("submit", e => {
  e.preventDefault();
  // acepta DS-0001, ds1 o 1
  const codigo = "DS-" + numero.value.replace(/\D/g, "").padStart(4, "0");
  const p = obtenerPedidos().find(x => x.numero === codigo && x.cliente.cedula === cedula.value.trim());
  const zona = document.getElementById("resultado");
  if (!p) {
    zona.innerHTML = `<div class="vacio">No hay un pedido con ese número y esa cédula. Revisa el comprobante.</div>`;
    return;
  }
  const actual = PASOS.indexOf(p.estado);
  const cambios = p.historial || [{ estado: "Pendiente", fecha: p.fecha }];
  zona.innerHTML = `<h2>Pedido ${escapar(p.numero)}</h2>
    <ol class="pasos">${PASOS.map((paso, i) => {
      const cambio = cambios.findLast(c => c.estado === paso);
      return `<li class="${i <= actual ? "hecho" : ""}" ${i === actual ? 'aria-current="step"' : ""}><strong>${paso}</strong>
        <span>${i <= actual && cambio ? new Date(cambio.fecha).toLocaleDateString("es-EC", { day: "numeric", month: "long" }) : ""}</span></li>`;
    }).join("")}</ol>
    <ul class="list-unstyled">${p.items.map(i => `<li class="d-flex gap-3 align-items-center mb-2">
      <div class="miniatura">${dibujarCamiseta({ ...i, nombre: "", numero: i.tipo === "equipo" ? i.jugadores[0].numero : i.numero })}</div>
      ${i.cantidad} × ${escapar(i.producto)}</li>`).join("")}</ul>
    <p class="mb-0">Total ${dinero(p.totales.total)}. Entrega: ${escapar(p.cliente.entrega)}.</p>`;
});
