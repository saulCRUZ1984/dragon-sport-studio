// DATOS: productos iniciales y acceso a localStorage
// Francisco Cruz

// Nombres de las "cajas" donde guardamos cosas en localStorage
const CLAVES = {
  productos: "ds_productos_v3",
  carrito: "ds_carrito",
  pedidos: "ds_pedidos",
  borrador: "ds_equipo_borrador",
  tema: "ds_tema",
  favoritos: "ds_favoritos",
  disenos: "ds_mis_disenos",
  misPedidos: "ds_mis_pedidos"
};

const DEPORTES = ["Fútbol", "Básquet", "Vóley"];
const TALLAS = ["S", "M", "L", "XL"];

// Catálogo inicial. Las fotos son de referencia del modelo (Pexels);
// diseno y colores sirven para el dibujo del personalizador.
const FOTO = "assets/images/";
const ESTADOS_PRODUCTO = ["Disponible", "Bajo pedido", "Agotado"];
const PRODUCTOS_INICIALES = [
  { id: 1, nombre: "Camiseta Escama Menta", deporte: "Fútbol", precio: 22, diseno: "escamas", principal: "#3fd1b0", secundario: "#ffd21f", estado: "Disponible", destacado: true,
    fotos: ["futbol/menta-01", "futbol/menta-02", "futbol/menta-03"], descripcion: "Sublimada completa con el patrón de escamas de la casa. Cuello y puños en contraste." },
  { id: 2, nombre: "Camiseta Barrio Celeste", deporte: "Fútbol", precio: 18, diseno: "liso", principal: "#5aa9e6", secundario: "#ffffff", estado: "Disponible", destacado: false,
    fotos: ["futbol/celeste-01"], descripcion: "La clásica del campeonato barrial: tela liviana, número grande y secado rápido." },
  { id: 3, nombre: "Camiseta Rayas Naranja", deporte: "Fútbol", precio: 20, diseno: "rayas", principal: "#e2561e", secundario: "#1d1d1d", estado: "Disponible", destacado: false,
    fotos: ["futbol/rayas-naranja-01"], descripcion: "Rayas verticales finas que se distinguen desde la tribuna. Lleva espacio para patrocinador." },
  { id: 4, nombre: "Camiseta Fuego Rojo", deporte: "Fútbol", precio: 20, diseno: "hombros", principal: "#d1202f", secundario: "#151515", estado: "Disponible", destacado: true,
    fotos: ["futbol/fuego-rojo-01", "futbol/fuego-rojo-02", "futbol/fuego-rojo-03"], descripcion: "Rojo intenso con hombros negros. La más pedida para torneos de fin de semana." },
  { id: 5, nombre: "Camiseta Blanco y Negro", deporte: "Fútbol", precio: 25, diseno: "banda", principal: "#f4f4f4", secundario: "#161616", estado: "Disponible", destacado: false,
    fotos: ["futbol/blanco-negro-01", "futbol/blanco-negro-02", "futbol/blanco-negro-03"], descripcion: "Blanca con detalles negros y espacio para patrocinadores en pecho y espalda." },
  { id: 6, nombre: "Camiseta Dorada", deporte: "Fútbol", precio: 18, diseno: "liso", principal: "#f5c431", secundario: "#161616", estado: "Bajo pedido", destacado: false,
    fotos: ["futbol/dorado-01", "futbol/dorado-02"], descripcion: "Amarilla de alto contraste, la que más resalta en cancha de césped." },
  { id: 7, nombre: "Jersey Turquesa Sublimado", deporte: "Básquet", precio: 28, diseno: "degradado", principal: "#2bb5e0", secundario: "#0e2b4f", estado: "Disponible", destacado: true,
    fotos: ["basquet/turquesa-01", "basquet/turquesa-02", "basquet/turquesa-03", "basquet/turquesa-04", "basquet/turquesa-05"], descripcion: "Jersey y short sublimados con arte en los costados. Malla transpirable." },
  { id: 8, nombre: "Jersey Naranja Estrella", deporte: "Básquet", precio: 25, diseno: "liso", principal: "#f08a24", secundario: "#1b1b1b", estado: "Disponible", destacado: false,
    fotos: ["basquet/naranja-01", "basquet/naranja-02"], descripcion: "Naranja con ribetes negros y espacio para el escudo del equipo al centro." },
  { id: 9, nombre: "Jersey Blanco Clásico", deporte: "Básquet", precio: 24, diseno: "liso", principal: "#ffffff", secundario: "#1f3fa8", estado: "Disponible", destacado: false,
    fotos: ["basquet/blanco-01", "basquet/blanco-02"], descripcion: "Blanco con letras azules, el uniforme de local de siempre." },
  { id: 10, nombre: "Jersey Azul Callejero", deporte: "Básquet", precio: 22, diseno: "aros", principal: "#1f3fa8", secundario: "#ffffff", estado: "Disponible", destacado: false,
    fotos: ["basquet/azul-01", "basquet/azul-02", "basquet/azul-03"], descripcion: "Azul con franjas blancas, pensado para canchas al aire libre." },
  { id: 11, nombre: "Camiseta Vóley Noche", deporte: "Vóley", precio: 22, diseno: "hombros", principal: "#1c1c1c", secundario: "#cfcfcf", estado: "Disponible", destacado: true,
    fotos: ["voley/noche-01", "voley/noche-02", "voley/noche-03", "voley/noche-04"], descripcion: "Negra con hombros grises, tela elástica que no se pega al cuerpo." },
  { id: 12, nombre: "Camiseta Vóley Medianoche", deporte: "Vóley", precio: 24, diseno: "banda", principal: "#16294f", secundario: "#ffffff", estado: "Disponible", destacado: false,
    fotos: ["voley/medianoche-01", "voley/medianoche-02", "voley/medianoche-03"], descripcion: "Azul marino con banda blanca en diagonal y nombre grande en la espalda." },
  { id: 13, nombre: "Camiseta Vóley Country", deporte: "Vóley", precio: 20, diseno: "hombros", principal: "#16294f", secundario: "#7fd3e6", estado: "Disponible", destacado: false,
    fotos: ["voley/country-01", "voley/country-02"], descripcion: "Azul con mangas celestes. Ligera para jugar varios partidos seguidos." },
  { id: 14, nombre: "Camiseta Vóley Mitades", deporte: "Vóley", precio: 22, diseno: "mitades", principal: "#f5b400", secundario: "#4b4a8f", estado: "Agotado", destacado: false,
    fotos: ["voley/mitades-01"], descripcion: "Mitad amarilla y mitad morada, sin mangas. Vuelve a producirse el próximo mes." },
  { id: 15, nombre: "Camiseta Vóley Fuego", deporte: "Vóley", precio: 24, diseno: "degradado", principal: "#c8202f", secundario: "#151515", estado: "Disponible", destacado: false,
    fotos: ["voley/fuego-01", "voley/fuego-02"], descripcion: "Roja que se oscurece hacia abajo, con número blanco de alto contraste." }
].map(p => ({ ...p, fotos: p.fotos.map(f => FOTO + f + ".jpg") }));

// Todas las fotos de producto incluidas, para elegirlas en Administración
const FOTOS_PRODUCTO = PRODUCTOS_INICIALES.flatMap(p => p.fotos);

// Solo se aceptan fotos del proyecto o imágenes subidas (data URL)
function fotoSegura(src) {
  if (/^assets\/images\/[a-z0-9/_-]+\.jpg$/.test(src)) return src;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)) return src;
  return FOTO + "mockups/mockup-01.jpg";
}

// Leer y guardar
// localStorage solo guarda texto, por eso se convierte con JSON.
function leer(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(clave);
    return texto === null ? valorPorDefecto : JSON.parse(texto);
  } catch (error) {
    return valorPorDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (error) { // el navegador da unos 5 MB
    mostrarMensaje("No hay espacio en el navegador. Borra diseños guardados.", "danger");
    return false;
  }
}

// Accesos directos
function obtenerProductos() {
  const guardados = leer(CLAVES.productos, null);
  if (guardados !== null) return guardados;
  guardar(CLAVES.productos, PRODUCTOS_INICIALES); // primera visita
  return leer(CLAVES.productos, []);
}
function guardarProductos(lista) { return guardar(CLAVES.productos, lista); }
function buscarProducto(id) { return obtenerProductos().find(p => p.id === Number(id)); }

function obtenerCarrito() { return leer(CLAVES.carrito, []); }
function guardarCarrito(lista) {
  guardar(CLAVES.carrito, lista);
  if (typeof actualizarGlobo === "function") actualizarGlobo();
}

// Si ya hay una prenda idéntica en el carrito, se suma la cantidad
const CAMPOS_PRENDA = ["productoId", "tipo", "principal", "secundario", "diseno", "letra", "cuello", "alto", "escudoLado", "escudo", "nombre", "numero", "talla"];
function sumarAlCarrito(item) {
  const carrito = obtenerCarrito();
  const igual = carrito.find(x => x.tipo === "individual" && CAMPOS_PRENDA.every(c => (x[c] ?? "") === (item[c] ?? "")));
  if (igual) igual.cantidad = Math.min(200, igual.cantidad + item.cantidad);
  else carrito.push(item);
  guardarCarrito(carrito);
  return igual ? "sumado" : "nuevo";
}

function obtenerPedidos() { return leer(CLAVES.pedidos, []); }
function guardarPedidos(lista) { return guardar(CLAVES.pedidos, lista); }

// Utilidades
function dinero(valor) { return "$" + valor.toFixed(2); }

// Evita que un texto escrito por el usuario se interprete como HTML
function escapar(texto) {
  return String(texto)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function parametroUrl(nombre) { return new URLSearchParams(location.search).get(nombre); }
