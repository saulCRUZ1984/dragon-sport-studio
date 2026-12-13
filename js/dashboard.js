// Dashboard de ventas
// Luis Castro

const $ = id => document.getElementById(id);
const DIA = 86400000;

// Medianoche de hoy menos n días
function hace(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

// vuelta 0 = período elegido, vuelta 1 = el anterior (para comparar)
// El filtro de deporte deja solo los pedidos que incluyen ese deporte
function pedidosDelPeriodo(vuelta) {
  const deporte = $("filtroDeporteDash").value;
  const todos = obtenerPedidos().filter(p => !deporte || p.items.some(i => i.deporte === deporte));
  const dias = Number($("periodo").value);
  if (dias === 0) return vuelta === 0 ? todos : [];
  const desde = hace(dias * (vuelta + 1) - 1), hasta = hace(dias * vuelta - 1);
  return todos.filter(p => new Date(p.fecha) >= desde && new Date(p.fecha) < hasta);
}

const suma = (lista, f) => lista.reduce((s, x) => s + f(x), 0);
const ventas = pedidos => suma(pedidos, p => p.totales.total);

function comparar(ahora, antes) {
  if (Number($("periodo").value) === 0) return "Desde el primer pedido";
  if (antes === 0) return "Sin ventas en el período anterior";
  const cambio = Math.round((ahora - antes) / antes * 100);
  return cambio === 0 ? "Igual que el período anterior" : `${Math.abs(cambio)} % ${cambio > 0 ? "más" : "menos"} que el período anterior`;
}

function masVendido(pedidos) {
  const u = {};
  pedidos.forEach(p => p.items.forEach(i => u[i.producto] = (u[i.producto] || 0) + i.cantidad));
  const [primero] = Object.entries(u).sort((a, b) => b[1] - a[1]);
  return primero ? `${primero[0]} (${primero[1]})` : "Ninguno";
}

// El total de cada pedido se reparte entre los deportes que incluye
function ventasPorDeporte(pedidos) {
  return DEPORTES.map(d => [d, suma(pedidos, p =>
    suma(p.items.filter(i => i.deporte === d), i => i.precio * i.cantidad) / p.totales.subtotal * p.totales.total)]);
}

function prendasPorTalla(pedidos) {
  return TALLAS.map(t => [t, suma(pedidos, p => suma(p.items, i =>
    i.tipo === "equipo" ? i.jugadores.filter(j => j.talla === t).length : i.talla === t ? i.cantidad : 0))]);
}

// Por día; en 90 días se agrupa por semana
function ventasPorFecha(pedidos) {
  let dias = Number($("periodo").value);
  if (dias === 0) { // "Todo": desde el pedido más antiguo
    const primero = Math.min(...pedidos.map(p => new Date(p.fecha)), Date.now());
    dias = Math.max(7, Math.ceil((hace(-1) - primero) / DIA));
  }
  const grupo = dias > 30 ? 7 : 1, puntos = [];
  for (let n = dias - 1; n >= 0; n -= grupo) {
    const desde = hace(n), hasta = hace(Math.max(n - grupo, -1));
    puntos.push([desde.toLocaleDateString("es-EC", { day: "numeric", month: "short" }),
      ventas(pedidos.filter(p => new Date(p.fecha) >= desde && new Date(p.fecha) < hasta))]);
  }
  return puntos;
}

function mostrarDashboard() {
  const hay = obtenerPedidos().length > 0;
  $("sinDatos").hidden = hay;
  $("conDatos").hidden = !hay;
  $("barraDash").hidden = !hay;
  if (!hay) return;
  $("avisoDemo").hidden = !obtenerPedidos().some(p => p.demo);

  const ahora = pedidosDelPeriodo(0), antes = pedidosDelPeriodo(1), total = ventas(ahora);
  $("totalVendido").textContent = dinero(total);
  $("comparacion").textContent = comparar(total, ventas(antes));
  $("numPedidos").textContent = ahora.length;
  $("promedio").textContent = `${dinero(ahora.length ? total / ahora.length : 0)} en promedio`;
  $("unidades").textContent = suma(ahora, p => p.totales.unidades);
  const tallas = prendasPorTalla(ahora);
  $("porTalla").textContent = tallas.map(([t, n]) => `${n} ${t}`).join(", ");
  $("masVendido").textContent = masVendido(ahora);
  $("cPendiente").textContent = ahora.filter(p => p.estado === "Pendiente").length;
  $("cProduccion").textContent = ahora.filter(p => p.estado === "En producción").length;
  $("cEntregado").textContent = ahora.filter(p => p.estado === "Entregado").length;
  $("recientes").innerHTML = [...ahora].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 8).map(p => `<tr>
    <td class="text-nowrap">${escapar(p.numero)}</td><td class="text-nowrap">${new Date(p.fecha).toLocaleDateString("es-EC")}</td>
    <td>${escapar(p.cliente.nombre)}</td><td>${p.totales.unidades}</td><td class="cifra">${dinero(p.totales.total)}</td><td>${escapar(p.estado)}</td></tr>`).join("")
    || `<tr><td colspan="6" class="text-center text-secondary py-4">No hay pedidos en este período.</td></tr>`;

  graficoLinea($("gFecha"), ventasPorFecha(ahora), dinero);
  graficoBarras($("gDeporte"), ventasPorDeporte(ahora), dinero);
  graficoBarras($("gTallas"), tallas, String);
}

// Exportar a CSV
// Si un texto tiene comillas, se duplican; así lo exige el formato CSV.
// Cédula y teléfono van como ="099..." para que Excel no borre el cero inicial.
// Si empieza con =, +, - o @ se antepone ' para que Excel no lo tome como fórmula.
function celda(valor) {
  let texto = String(valor);
  if (/^\d{10}$/.test(texto)) return `"=""${texto}"""`;
  if (/^[=+\-@]/.test(texto)) texto = "'" + texto;
  return `"${texto.replaceAll('"', '""')}"`;
}

function exportarCsv() {
  const filas = [["Pedido", "Fecha", "Cliente", "Cédula", "Teléfono", "Correo", "Prendas", "Subtotal", "Descuento", "IVA", "Total", "Estado"]];
  pedidosDelPeriodo(0).forEach(p => filas.push([
    p.numero, new Date(p.fecha).toLocaleDateString("es-EC"), p.cliente.nombre, p.cliente.cedula, p.cliente.telefono, p.cliente.correo,
    p.totales.unidades, ...[p.totales.subtotal, p.totales.descuento, p.totales.iva, p.totales.total].map(n => n.toFixed(2).replace(".", ",")), p.estado
  ]));
  // ﻿ hace que Excel lea bien las tildes; el ; separa columnas en Excel en español
  const texto = "﻿" + filas.map(f => f.map(celda).join(";")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  enlace.download = "pedidos-dragon-sport.csv";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
  mostrarMensaje("Archivo CSV descargado.");
}

// Pedidos inventados para la demostración
function cargarEjemplos() {
  // [producto, cantidad, hace cuántos días]
  const lista = [[10, 4, 58], [0, 6, 52], [6, 5, 45], [3, 8, 41], [11, 3, 36], [12, 6, 33], [1, 5, 29], [0, 11, 26], [6, 6, 23],
    [14, 4, 20], [10, 8, 17], [3, 12, 13], [7, 7, 10], [4, 4, 8], [2, 5, 6], [8, 3, 4], [9, 5, 2], [0, 2, 0]];
  guardarPedidos(lista.map(([pos, cantidad, dias], n) => {
    const p = PRODUCTOS_INICIALES[pos], fecha = new Date(Date.now() - dias * DIA).toISOString();
    const estado = dias > 12 ? "Entregado" : dias > 5 ? "En producción" : "Pendiente";
    const items = [{ id: n + 1, tipo: "individual", productoId: p.id, producto: p.nombre, deporte: p.deporte, diseno: p.diseno, precio: p.precio,
      principal: p.principal, secundario: p.secundario, nombre: "Ejemplo", numero: String(n + 1), talla: TALLAS[[1, 2, 1, 0, 2, 3, 1][n % 7]], cantidad }];
    return { demo: true, numero: "DS-" + String(n + 1).padStart(4, "0"), fecha, estado, items, totales: calcularTotales(items), historial: [{ estado: "Pendiente", fecha }],
      cliente: { nombre: `Cliente de demostración ${n + 1}`, cedula: "0000000000", correo: "ejemplo@correo.com", telefono: "0900000000", entrega: "City Mall" } };
  }));
  mostrarDashboard();
  mostrarMensaje("Datos de demostración cargados.");
}

$("filtroDeporteDash").innerHTML += DEPORTES.map(d => `<option>${d}</option>`).join("");
$("periodo").addEventListener("change", mostrarDashboard);
$("filtroDeporteDash").addEventListener("change", mostrarDashboard);
$("btnQuitarDemo").addEventListener("click", async () => {
  if (!await confirmar("¿Quitar los pedidos de demostración? Los pedidos reales se conservan.", "Quitar")) return;
  guardarPedidos(obtenerPedidos().filter(p => !p.demo));
  mostrarDashboard();
  mostrarMensaje("Datos de demostración quitados.");
});
$("btnCsv").addEventListener("click", exportarCsv);
$("btnEjemplos").addEventListener("click", cargarEjemplos);
document.addEventListener("cambioTema", mostrarDashboard);
window.addEventListener("resize", mostrarDashboard);
mostrarDashboard();
document.fonts.ready.then(mostrarDashboard);
