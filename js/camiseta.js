// Dibujo de las prendas en SVG
// Francisco Cruz

const DISENOS = {
  liso: "Liso", rayas: "Rayas", aros: "Aros", mitades: "Mitades", banda: "Banda cruzada",
  hombros: "Hombros", degradado: "Degradado", escamas: "Escamas de dragón"
};
const LETRAS = { deportiva: "Saira Condensed", universitaria: "Graduate", urbana: "Black Ops One" };

let contadorSvg = 0;

// Curva del cuello: empieza en el hombro derecho y termina en el izquierdo
function escote(esJersey, lado, cuello) {
  const [izq, der, y] = esJersey ? [126, 174, 22] : [105, 195, 30];
  let curva = `Q150 ${y + 20} ${izq} ${y}`;
  if (lado === "frente") curva = cuello === "v" ? `L150 ${y + 52} L${izq} ${y}` : `Q150 ${y + 60} ${izq} ${y}`;
  return `${der} ${y} ${curva}`;
}

function silueta(esJersey, lado, cuello) {
  const curva = escote(esJersey, lado, cuello);
  return esJersey
    ? `M108 24 Q112 96 70 128 L70 300 Q150 312 230 300 L230 128 Q188 96 192 24 L${curva} Z`
    : `M105 30 L42 58 L8 130 L58 152 L72 120 L72 300 Q150 312 228 300 L228 120 L242 152 L292 130 L258 58 L${curva} Z`;
}

// Fórmula de contraste de la W3C
function luminosidad(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const x = luminosidad(a), y = luminosidad(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// si los colores se parecen, el número sale blanco o negro
function colorTexto(principal, secundario) {
  if (contraste(principal, secundario) >= 4) return secundario;
  return luminosidad(principal) > 0.35 ? "#111111" : "#ffffff";
}

function figuraDiseno(diseno, color, id) {
  const barras = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  switch (diseno) {
    case "rayas": return barras(6, i => `<rect x="${i * 52 + 8}" width="26" height="320"/>`);
    case "aros": return barras(6, i => `<rect y="${i * 48 + 60}" width="300" height="22"/>`);
    case "mitades": return `<rect x="150" width="150" height="320"/>`;
    case "banda": return `<path d="M40 40 L110 10 L270 250 L210 320 Z"/>`;
    case "hombros": return `<path d="M0 0 H300 V160 H228 V92 Q150 62 72 92 V160 H0 Z"/>`;
    case "degradado": return `<linearGradient id="g${id}" x2="0" y2="1"><stop offset=".15" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}"/></linearGradient><rect width="300" height="320" fill="url(#g${id})"/>`;
    case "escamas": return `<pattern id="e${id}" width="36" height="36" patternUnits="userSpaceOnUse"><g fill="none" stroke="${color}" stroke-width="2.5"><path d="M0 0 A18 18 0 0 0 36 0 M-18 18 A18 18 0 0 0 18 18 A18 18 0 0 0 54 18"/></g></pattern><rect width="300" height="320" fill="url(#e${id})" opacity=".5"/>`;
    default: return "";
  }
}

function escudoValido(texto) { return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(texto); }

function dibujarCamiseta({ deporte, diseno, principal, secundario, nombre = "", numero = "",
  lado = "espalda", letra = "deportiva", cuello = "redondo", escudo = "", alto = 0, escudoLado = "izquierda" }, extra = "") {
  const id = ++contadorSvg;
  const jersey = deporte === "Básquet";
  const frente = lado === "frente";
  const borde = silueta(jersey, lado, cuello);
  const c1 = escapar(principal), c2 = escapar(secundario);
  const fuente = LETRAS[letra] || LETRAS.deportiva;

  const ribetes = jersey ? "M108 24 Q112 96 70 128 M192 24 Q188 96 230 128" : "M8 130 L58 152 M292 130 L242 152";
  // "alto" mueve nombre y número hacia arriba o abajo (de -30 a 30)
  const mover = Math.max(-30, Math.min(30, Number(alto) || 0));
  const y = (jersey ? 140 : 112) + mover;
  const ancho = letra === "deportiva" ? 1 : 0.76; // las otras letras son más anchas

  let contenido = `<text x="150" y="${y}" font-size="${(nombre.length > 9 ? 22 : 27) * ancho}" stroke-width="6" letter-spacing="1">${escapar(nombre.toUpperCase())}</text>
    <text x="150" y="${y + 118}" font-size="${128 * ancho}" stroke-width="10">${escapar(numero)}</text>`;
  if (frente) contenido = `<text x="150" y="${(jersey ? 235 : 232) + mover}" font-size="${(jersey ? 100 : 80) * ancho}" stroke-width="8">${escapar(numero)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" width="300" height="320" role="img" aria-label="${frente ? "Frente" : "Espalda"} de la prenda ${escapar(nombre)} ${escapar(numero)}">
    ${extra}
    <clipPath id="c${id}"><path d="${borde}"/></clipPath>
    ${frente ? `<path d="${silueta(jersey, "espalda")}" fill="${c1}"/><path d="${silueta(jersey, "espalda")}" fill="#000" fill-opacity=".45"/>` : ""}
    <path d="${borde}" fill="${c1}"/>
    <g clip-path="url(#c${id})">
      <g fill="${c2}">${figuraDiseno(diseno, c2, id)}</g>
      <path d="${ribetes}" fill="none" stroke="${c2}" stroke-width="14"/>
      <path d="M${escote(jersey, lado, cuello)}" fill="none" stroke="${c2}" stroke-width="13"/>
      <path d="M72 120 Q84 210 76 310 M228 120 Q216 210 224 310" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="5"/>
    </g>
    <path d="${borde}" fill="none" stroke="#7d8a85" stroke-width="2" stroke-linejoin="round"/>
    <g text-anchor="middle" font-family="'${fuente}', 'Arial Narrow', sans-serif" font-weight="${letra === "deportiva" ? 700 : 400}"
      fill="${colorTexto(c1, c2)}" stroke="${c1}" stroke-linejoin="round" paint-order="stroke">${contenido}</g>
    ${frente && escudoValido(escudo) ? `<image href="${escudo}" x="${jersey ? 127 : { izquierda: 168, centro: 127, derecha: 86 }[escudoLado] ?? 168}" y="${jersey ? 96 : 100}" width="46" height="46"/>` : ""}
  </svg>`;
}
