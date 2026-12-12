// Cancha táctica: los jugadores se arrastran con el mouse o el dedo
// Luis Castro

const LINEAS = {
  "Fútbol": `<rect x="4" y="4" width="192" height="122"/><path d="M100 4V126"/><circle cx="100" cy="65" r="17"/><path d="M4 33h30v64H4M196 33h-30v64h30M4 50h11v30H4M196 50h-11v30h11"/>`,
  "Básquet": `<rect x="4" y="4" width="192" height="122"/><path d="M100 4V126"/><circle cx="100" cy="65" r="14"/><path d="M4 47h40v36H4M196 47h-40v36h40M4 14h16a52 51 0 0 1 0 102H4M196 14h-16a52 51 0 0 0 0 102h16"/><circle cx="12" cy="65" r="3"/><circle cx="188" cy="65" r="3"/>`,
  "Vóley": `<rect x="4" y="4" width="192" height="122"/><path d="M72 4V126M128 4V126"/><path d="M100 0V130" stroke-width="2.5"/>`
};

// Ubicación inicial: arquero atrás y los demás en filas
const FORMACIONES = {
  "Fútbol": [[9, 50], [26, 18], [26, 40], [26, 62], [26, 84], [50, 24], [50, 50], [50, 76], [74, 22], [80, 50], [74, 78]],
  "Básquet": [[16, 50], [30, 22], [30, 78], [44, 34], [44, 66]],
  "Vóley": [[14, 22], [14, 50], [14, 78], [38, 22], [38, 50], [38, 78]]
};

function pintarCancha(zona, deporte, jugadores, prenda, alMover) {
  const base = FORMACIONES[deporte];
  zona.innerHTML = `<svg viewBox="0 0 200 130" class="lineas" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".55">${LINEAS[deporte]}</g></svg>`
    + jugadores.map((j, i) => {
      const [x, y] = j.lugar || base[i] || [58 + (i - base.length) % 8 * 5, 93];
      return `<button type="button" class="jugador" data-i="${i}" style="left:${Number(x)}%;top:${Number(y)}%" aria-label="Mover a ${escapar(j.nombre)}">
        ${dibujarCamiseta({ ...prenda, nombre: "", numero: j.numero })}<span>${escapar(j.nombre)}</span></button>`;
    }).join("");

  const mover = (ficha, x, y) => {
    x = Math.min(96, Math.max(4, x));
    y = Math.min(92, Math.max(8, y));
    ficha.style.left = x + "%";
    ficha.style.top = y + "%";
    jugadores[ficha.dataset.i].lugar = [Math.round(x), Math.round(y)];
  };

  zona.querySelectorAll(".jugador").forEach(ficha => {
    let activo = false;
    ficha.addEventListener("pointerdown", e => { activo = true; ficha.setPointerCapture(e.pointerId); });
    ficha.addEventListener("pointermove", e => {
      if (!activo) return;
      const r = zona.getBoundingClientRect();
      mover(ficha, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    });
    const soltar = () => { if (activo) { activo = false; alMover(); } };
    ficha.addEventListener("pointerup", soltar);
    ficha.addEventListener("pointercancel", soltar);
    ficha.addEventListener("keydown", e => {
      const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
      if (!d) return;
      e.preventDefault();
      mover(ficha, parseFloat(ficha.style.left) + d[0], parseFloat(ficha.style.top) + d[1]);
      alMover();
    });
  });
}
