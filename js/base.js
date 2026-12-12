// Tema, contador del carrito, mensajes y confirmaciones
// Francisco Cruz

// Se aplica antes de pintar para que la página no parpadee
document.documentElement.dataset.bsTheme = leer(CLAVES.tema, "light");

const ICONO_LUNA = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>`;
const ICONO_SOL = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;

function actualizarBotonTema() {
  const oscuro = document.documentElement.dataset.bsTheme === "dark";
  const boton = document.getElementById("btnTema");
  const texto = oscuro ? "Modo claro" : "Modo oscuro";
  // En pantallas grandes solo se ve el ícono; el texto queda para lectores de pantalla
  boton.innerHTML = (oscuro ? ICONO_SOL : ICONO_LUNA) + `<span class="d-xl-none ms-1">${texto}</span>`;
  boton.setAttribute("aria-label", texto);
  boton.title = texto;
}

function cambiarTema() {
  const nuevo = document.documentElement.dataset.bsTheme === "dark" ? "light" : "dark";
  document.documentElement.dataset.bsTheme = nuevo;
  guardar(CLAVES.tema, nuevo);
  actualizarBotonTema();
  document.dispatchEvent(new Event("cambioTema")); // el dashboard redibuja sus gráficos
}

function actualizarGlobo() {
  const globo = document.getElementById("globoCarrito");
  if (!globo) return;
  const unidades = obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0);
  globo.textContent = unidades;
  globo.hidden = unidades === 0;
  document.getElementById("linkCarrito").setAttribute("aria-label", `Carrito, ${unidades} ${unidades === 1 ? "prenda" : "prendas"}`);
}

// Mensaje flotante. tipo: "success" o "danger"
function mostrarMensaje(texto, tipo = "success") {
  const toast = document.createElement("div");
  toast.className = `toast text-bg-${tipo} border-0`;
  toast.setAttribute("role", tipo === "danger" ? "alert" : "status");
  toast.innerHTML = `<div class="d-flex"><div class="toast-body">${escapar(texto)}</div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>`;
  document.getElementById("mensajes").appendChild(toast);
  toast.addEventListener("hidden.bs.toast", () => toast.remove());
  new bootstrap.Toast(toast, { delay: 3200 }).show();
}

// Ventana de confirmación que devuelve una promesa: true si el usuario acepta
function confirmar(texto, accion = "Eliminar") {
  const ventana = document.getElementById("modalConfirmar");
  document.getElementById("textoConfirmar").textContent = texto;
  const boton = document.getElementById("btnConfirmar");
  boton.textContent = accion;
  const modal = bootstrap.Modal.getOrCreateInstance(ventana);
  return new Promise(resolver => {
    let aceptado = false;
    boton.onclick = () => { aceptado = true; modal.hide(); };
    ventana.addEventListener("hidden.bs.modal", () => resolver(aceptado), { once: true });
    modal.show();
  });
}

// Marca un campo como incorrecto y muestra su error
function marcarCampo(campo, error) {
  campo.classList.toggle("is-invalid", error !== "");
  const ayuda = campo.parentElement.querySelector(".invalid-feedback");
  if (ayuda) ayuda.textContent = error;
  return error === "";
}

// Al escribir en un campo se quita su error ("true": antes que los demás eventos).
// Solo con "input": si fuera también con "change", el mensaje desaparecería al
// salir del campo y los botones de abajo se moverían justo cuando se les da clic.
document.addEventListener("input", evento => evento.target.classList?.remove("is-invalid"), true);

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnTema").addEventListener("click", cambiarTema);
  actualizarBotonTema();
  actualizarGlobo();
});
