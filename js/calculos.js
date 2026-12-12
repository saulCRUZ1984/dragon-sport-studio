// CÁLCULOS: subtotal, descuento por volumen, IVA y total
// Luis Castro

const IVA = 0.15;                // 15 %
const DESCUENTO = 0.10;          // 10 %
const UNIDADES_DESCUENTO = 10;   // desde 10 prendas

// Redondea a centavos: 12.3456 -> 12.35
function redondear(valor) { return Math.round((valor + Number.EPSILON) * 100) / 100; }

// Recibe un arreglo de ítems con precio y cantidad
function calcularTotales(items) {
  let unidades = 0, subtotal = 0;
  items.forEach(item => {
    unidades += item.cantidad;
    subtotal += item.precio * item.cantidad;
  });
  subtotal = redondear(subtotal);
  const descuento = unidades >= UNIDADES_DESCUENTO ? redondear(subtotal * DESCUENTO) : 0;
  const iva = redondear((subtotal - descuento) * IVA); // el IVA va después del descuento
  const total = redondear(subtotal - descuento + iva);
  return { unidades, subtotal, descuento, iva, total };
}

// Muestra los totales en pantalla
function htmlTotales(t) {
  const faltan = UNIDADES_DESCUENTO - t.unidades;
  const aviso = t.unidades > 0 && faltan > 0
    ? `<p class="small text-secondary mt-2 mb-0">Te ${faltan === 1 ? "falta 1 prenda" : `faltan ${faltan} prendas`} para el 10 % de descuento.</p>` : "";
  return `<div class="totales">
    <div><span>Prendas</span><span class="cifra">${t.unidades}</span></div>
    <div><span>Subtotal</span><span class="cifra">${dinero(t.subtotal)}</span></div>
    <div><span>Descuento por volumen (10 %)</span><span class="cifra">${t.descuento > 0 ? "-" : ""}${dinero(t.descuento)}</span></div>
    <div><span>IVA (15 %)</span><span class="cifra">${dinero(t.iva)}</span></div>
    <div class="total"><span>Total</span><span class="cifra">${dinero(t.total)}</span></div>
  </div>${aviso}`;
}
