// Gráficos hechos con Canvas
// Luis Castro

function prepararCanvas(canvas) {
  const escala = devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
  canvas.width = W * escala;
  canvas.height = H * escala;
  const ctx = canvas.getContext("2d");
  ctx.scale(escala, escala);
  const css = getComputedStyle(document.documentElement);
  const color = n => css.getPropertyValue(n).trim();
  return { ctx, W, H, barra: color("--ds-barra"), texto: color("--bs-body-color"), suave: color("--bs-secondary-color"), linea: color("--bs-border-color") };
}

// Cuadro que aparece al pasar el mouse
function activarAyuda(canvas, zonas) {
  const ayuda = document.getElementById("ayuda");
  canvas.onmousemove = e => {
    const z = zonas.find(q => e.offsetX >= q.x1 && e.offsetX < q.x2);
    ayuda.hidden = !z;
    if (!z) return;
    ayuda.textContent = z.texto;
    ayuda.style.left = e.clientX + 14 + "px";
    ayuda.style.top = e.clientY - 38 + "px";
  };
  canvas.onmouseleave = () => ayuda.hidden = true;
}

// datos: [["Fútbol", 120], ["Básquet", 80]]
function graficoBarras(canvas, datos, formato) {
  const { ctx, W, H, barra, texto, linea } = prepararCanvas(canvas);
  const piso = H - 32, max = Math.max(...datos.map(d => d[1]), 1), paso = W / datos.length, ancho = Math.min(64, paso * 0.6);
  ctx.textAlign = "center";
  datos.forEach(([nombre, valor], i) => {
    const x = paso * (i + 0.5), alto = valor / max * (piso - 30);
    ctx.fillStyle = barra;
    ctx.fillRect(x - ancho / 2, piso - alto, ancho, alto);
    ctx.fillStyle = texto;
    ctx.font = "600 15px Saira, sans-serif";
    ctx.fillText(formato(valor), x, piso - alto - 8);
    ctx.font = "15px Saira, sans-serif";
    ctx.fillText(nombre, x, H - 9);
  });
  ctx.strokeStyle = linea;
  ctx.strokeRect(0, piso + 0.5, W, 0);
  canvas.setAttribute("aria-label", datos.map(d => `${d[0]} ${formato(d[1])}`).join(", "));
  activarAyuda(canvas, datos.map((d, i) => ({ x1: paso * i, x2: paso * (i + 1), texto: `${d[0]}: ${formato(d[1])}` })));
}

function graficoLinea(canvas, datos, formato) {
  const { ctx, W, H, barra, suave, linea } = prepararCanvas(canvas);
  const izq = 64, der = W - 14, arriba = 16, piso = H - 32;
  const max = Math.max(...datos.map(d => d[1]), 1);
  const px = i => izq + (der - izq) * (datos.length > 1 ? i / (datos.length - 1) : 0.5);
  const py = v => piso - v / max * (piso - arriba);

  ctx.font = "13px Saira, sans-serif";
  ctx.fillStyle = suave;
  ctx.strokeStyle = linea;
  ctx.textAlign = "right";
  [0, max / 2, max].forEach(v => {
    ctx.beginPath(); ctx.moveTo(izq, py(v)); ctx.lineTo(der, py(v)); ctx.stroke();
    ctx.fillText("$" + Math.round(v), izq - 8, py(v) + 4);
  });
  const cada = Math.ceil(datos.length / Math.max(2, Math.floor(W / 110)));
  datos.forEach((d, i) => {
    if (i % cada) return;
    ctx.textAlign = i === 0 ? "left" : px(i) > der - 30 ? "right" : "center";
    ctx.fillText(d[0], px(i), H - 9);
  });

  ctx.beginPath();
  datos.forEach((d, i) => ctx.lineTo(px(i), py(d[1])));
  ctx.strokeStyle = barra;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.lineTo(px(datos.length - 1), piso);
  ctx.lineTo(px(0), piso);
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = barra;
  ctx.fill();
  ctx.globalAlpha = 1;

  canvas.setAttribute("aria-label", datos.filter(d => d[1]).map(d => `${d[0]} ${formato(d[1])}`).join(", "));
  const mitad = (der - izq) / Math.max(1, datos.length - 1) / 2;
  activarAyuda(canvas, datos.map((d, i) => ({ x1: px(i) - mitad, x2: px(i) + mitad, texto: `${d[0]}: ${formato(d[1])}` })));
}
