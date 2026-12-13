// FUNCIONALIDAD 4 (parte 2): confirmación del pedido
// Luis Castro

const formCliente = document.getElementById("formCliente");
const campo = id => document.getElementById(id);

// Número correlativo: DS-0001, DS-0002...
function siguienteNumero(pedidos) {
  const mayor = pedidos.reduce((max, p) => Math.max(max, Number(p.numero.slice(3))), 0);
  return "DS-" + String(mayor + 1).padStart(4, "0");
}

function mostrarResumen() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) {
    document.getElementById("zona").innerHTML = `<div class="col-12"><div class="vacio"><p>No hay productos para confirmar.</p><a class="btn btn-fuego" href="index.html">Ver el catálogo</a></div></div>`;
    return;
  }
  campo("itemsResumen").innerHTML = carrito.map(i => `<li class="d-flex justify-content-between gap-3 mb-2">
    <span>${i.cantidad} × ${escapar(i.producto)}</span><span class="cifra">${dinero(i.precio * i.cantidad)}</span></li>`).join("");
  campo("totales").innerHTML = htmlTotales(calcularTotales(carrito));
}

// La dirección solo se pide si la entrega es en otro lugar
function alternarDireccion() {
  const otro = campo("entrega").value === "Otro lugar";
  campo("grupoDireccion").hidden = !otro;
  return otro;
}

// Devuelve el error de un campo según su id
function errorDe(id) {
  const valor = campo(id).value.trim();
  switch (id) {
    case "nombre": return validarNombreCliente(valor);
    case "cedula": return validarCedula(valor);
    case "correo": return validarCorreo(valor);
    case "telefono": return validarTelefono(valor);
    case "entrega": return valor === "" ? "Elige dónde recibes el pedido." : "";
    case "direccion": return campo("entrega").value === "Otro lugar" && valor.length < 8 ? "Escribe la dirección completa." : "";
  }
}
const CAMPOS = ["nombre", "cedula", "correo", "telefono", "entrega", "direccion"];

function confirmarPedido(evento) {
  evento.preventDefault();
  const correctos = CAMPOS.map(id => marcarCampo(campo(id), errorDe(id)));
  if (correctos.includes(false)) {
    campo(CAMPOS[correctos.indexOf(false)]).focus(); // lleva al primer error
    return;
  }

  const items = obtenerCarrito();
  if (items.length === 0) { mostrarResumen(); return; }

  const pedidos = obtenerPedidos();
  const pedido = {
    numero: siguienteNumero(pedidos),
    fecha: new Date().toISOString(),
    cliente: {
      nombre: campo("nombre").value.trim(),
      cedula: campo("cedula").value.trim(),
      correo: campo("correo").value.trim(),
      telefono: campo("telefono").value.trim(),
      entrega: campo("entrega").value === "Otro lugar" ? campo("direccion").value.trim() : campo("entrega").value
    },
    items,
    totales: calcularTotales(items),
    estado: "Pendiente",
    historial: [{ estado: "Pendiente", fecha: new Date().toISOString() }]
  };
  pedidos.push(pedido);
  if (!guardarPedidos(pedidos)) return;
  // Solo cuando el pedido ya quedó guardado se vacía el carrito
  guardarCarrito([]);
  guardar(CLAVES.misPedidos, [...leer(CLAVES.misPedidos, []), pedido.numero]);
  location.href = "comprobante.html?nuevo=1&pedido=" + pedido.numero;
}

// Al salir de un campo se valida solo ese campo
CAMPOS.forEach(id => campo(id).addEventListener("blur", () => {
  if (campo(id).value !== "") marcarCampo(campo(id), errorDe(id));
}));
campo("entrega").addEventListener("change", alternarDireccion);
formCliente.addEventListener("submit", confirmarPedido);
mostrarResumen();
