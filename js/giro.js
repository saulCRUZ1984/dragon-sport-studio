// Vista 3D de la camiseta con Canvas, sin librerías
// Francisco Cruz
//
// La idea: la tela se corta en tiras verticales y cada tira se ubica sobre
// una curva (como si la prenda estuviera inflada). Al girar, la posición de
// cada tira en la pantalla sale de   x' = x·cos(a) + z·sen(a)

const TIRAS = 150;
const GROSOR = 0.34;

function svgAImagen(svg) {
  return new Promise((listo, error) => {
    const img = new Image();
    img.onload = () => listo(img);
    img.onerror = error;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace('width="300" height="320"', 'width="900" height="960"'));
  });
}

// Devuelve las dos caras listas para dibujar en un canvas
function carasDeCamiseta(datos) {
  const estilo = `<style>${FUENTES_SVG}</style>`;
  return Promise.all(["frente", "espalda"].map(lado => svgAImagen(dibujarCamiseta({ ...datos, lado }, estilo))));
}

class Giro3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.angulo = Math.PI;   // empieza mostrando la espalda
    this.meta = Math.PI;
    this.caras = null;
    this.turno = 0;
    this.arrastrar();
  }

  async vestir(datos) {
    const turno = ++this.turno;
    const caras = await carasDeCamiseta(datos);
    if (turno !== this.turno) return; // ya llegó un cambio más nuevo
    this.caras = caras;
    this.dibujar();
  }

  girarA(angulo) {
    // busca el camino más corto
    const vuelta = Math.PI * 2;
    const dif = ((angulo - this.angulo) % vuelta + vuelta * 1.5) % vuelta - Math.PI;
    this.meta = this.angulo + dif;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) this.angulo = this.meta;
    this.animar();
  }

  animar() {
    cancelAnimationFrame(this.cuadro);
    this.angulo += (this.meta - this.angulo) * 0.14;
    if (Math.abs(this.meta - this.angulo) < 0.004) this.angulo = this.meta;
    else this.cuadro = requestAnimationFrame(() => this.animar());
    this.dibujar();
  }

  arrastrar() {
    let antes = null;
    const c = this.canvas;
    c.addEventListener("pointerdown", e => { antes = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", e => {
      if (antes === null) return;
      this.meta += (e.clientX - antes) * 0.012;
      antes = e.clientX;
      this.animar();
    });
    ["pointerup", "pointercancel"].forEach(t => c.addEventListener(t, () => antes = null));
    c.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        this.meta += e.key === "ArrowRight" ? 0.5 : -0.5;
        this.animar();
      }
    });
  }

  dibujar() {
    if (!this.caras) return;
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height, radio = W * 0.46;
    ctx.clearRect(0, 0, W, H);

    // la cara de atrás primero y la de adelante encima
    const orden = Math.cos(this.angulo) >= 0 ? [1, 0] : [0, 1];
    orden.forEach(cara => {
      // la de atrás solo se alcanza a ver cuando la prenda está casi de lado
      if (cara === orden[0] && Math.abs(Math.cos(this.angulo)) > 0.45) return;
      const a = this.angulo + cara * Math.PI;
      const img = this.caras[cara];
      const pos = u => (u * Math.cos(a) + GROSOR * Math.sqrt(1 - u * u) * Math.sin(a)) * radio + W / 2;
      for (let i = 0; i < TIRAS; i++) {
        const x1 = pos(i / TIRAS * 2 - 1), x2 = pos((i + 1) / TIRAS * 2 - 1);
        if (x2 <= x1) continue; // esta tira mira hacia atrás
        ctx.drawImage(img, i / TIRAS * img.width, 0, img.width / TIRAS, img.height, x1, 0, x2 - x1 + 0.8, H);
      }
    });

    // sombra a los costados, solo encima de la tela
    ctx.globalCompositeOperation = "source-atop";
    const medio = radio * (Math.abs(Math.cos(this.angulo)) * 0.95 + GROSOR * Math.abs(Math.sin(this.angulo)));
    const luz = ctx.createLinearGradient(W / 2 - medio, 0, W / 2 + medio, 0);
    luz.addColorStop(0, "rgba(0,0,0,.2)");
    luz.addColorStop(0.35, "rgba(255,255,255,.07)");
    luz.addColorStop(0.65, "rgba(0,0,0,.02)");
    luz.addColorStop(1, "rgba(0,0,0,.22)");
    ctx.fillStyle = luz;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }
}
