// Lee la lista de jugadores tal como la mandan por WhatsApp
// Luis Castro

const PALABRAS_TALLA = { pequena: "S", small: "S", mediana: "M", medium: "M", grande: "L", large: "L", extragrande: "XL" };

// "3) Juan Pérez - #10 - talla M"  ->  { nombre: "Juan Pérez", numero: "10", talla: "M" }
function leerLinea(linea) {
  let t = linea
    .replace(/^\[.*?\]\s*[^:]*:\s*/, "")                       // [10/12/26, 7:00] Pedro:
    .replace(/^\d{1,2}\/\d{1,2}\/\d{2,4},?.*? - [^:]*:\s*/, "") // 10/12/26, 7:00 - Pedro:
    .replace(/^\s*\d{1,2}\s*[.)]\s*/, "")                      // 3) o 3.
    .replace(/[*_]/g, " ");

  let talla = "", numero = "";
  t = t.replace(/\bn[uú]mero\b|\bnro\b\.?|\btalla\b/gi, " ");

  // Al quitar las tildes cada letra sigue en su sitio, por eso se revisa palabra por palabra
  const resto = t.split(/[\s,;:#/|()-]+/).filter(palabra => {
    const p = palabra.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    if (!numero && /^\d{1,2}$/.test(p)) { numero = p; return false; }
    if (!talla && TALLAS.includes(p.toUpperCase())) { talla = p.toUpperCase(); return false; }
    if (!talla && PALABRAS_TALLA[p]) { talla = PALABRAS_TALLA[p]; return false; }
    return p !== "";
  });

  let nombre = resto.join(" ");
  if (nombre.length > 12) nombre = resto[0] || ""; // no cabe en la espalda: queda el primer nombre
  return { nombre, numero, talla };
}

// Revisa toda la lista. Cada fila sale con su error, o con "" si está bien
function leerLista(texto, actuales) {
  const usados = new Map(actuales.map(j => [Number(j.numero), j.nombre]));
  return texto.split("\n").filter(l => l.trim() !== "").map(linea => {
    const j = leerLinea(linea);
    let error = "";
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ. ]{2,12}$/.test(j.nombre)) error = "No se entiende el nombre";
    else if (!j.numero) error = "Falta el número";
    else if (!j.talla) error = "Falta la talla";
    else if (usados.has(Number(j.numero))) error = `El ${j.numero} ya es de ${usados.get(Number(j.numero))}`;
    else usados.set(Number(j.numero), j.nombre);
    return { ...j, linea, error };
  });
}
