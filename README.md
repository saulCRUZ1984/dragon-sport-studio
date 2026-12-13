# Dragon Sport Studio

Tienda web y personalizador de uniformes deportivos para **Dragon Sport**, emprendimiento guayaquileño de ropa deportiva personalizada.

Proyecto integrador de **Lenguaje de Programación Frontend**, cuarto semestre de Tecnología Superior en Desarrollo de Software, Instituto Superior Tecnológico Liceo Cristiano. Docente: Richard Suárez. 2026.

Repositorio: https://github.com/saulCRUZ1984/dragon-sport-studio

## Problemática

Los pedidos de uniformes llegan por WhatsApp y redes sociales como mensajes, fotos y audios. Nombres, números y tallas de cada jugador se copian a mano, lo que produce números repetidos, tallas equivocadas y nombres mal escritos. Los totales y descuentos también se calculan a mano, y no hay un registro ordenado del estado de cada pedido ni de las ventas.

## Objetivo

Desarrollar una aplicación web responsive con HTML5, CSS3, Bootstrap y JavaScript puro que muestre el catálogo, permita personalizar y registrar pedidos de uniformes, valide los datos del usuario y calcule automáticamente los valores a pagar, para reducir los errores en la toma de pedidos y mejorar el control de las ventas.

## Usuarios

- **Clientes:** equipos barriales, colegios, clubes y deportistas individuales.
- **Administrador:** la persona que gestiona productos, pedidos y ventas del emprendimiento.

## Alcance

Funciona por completo en el navegador, sin backend. Los datos se guardan en `localStorage`. No incluye pagos en línea ni inicio de sesión real: el pago se coordina por WhatsApp.

## Funcionalidades

| N.º | Funcionalidad del formulario | Qué hace | Páginas | Responsable |
|---|---|---|---|---|
| 1 | Catálogo con búsqueda y filtros | Fotos, búsqueda por nombre y descripción, filtros por deporte y precio, orden, favoritos, destacados, categorías, vista de detalles y galería | `index.html` | Francisco |
| 2 | Personalizador con vista previa | Camiseta en 3D que gira; deporte, modelo, colores, 8 diseños, 3 letras, cuello, altura del texto, escudo y su posición; deshacer, guardar, PNG y enlace | `personalizador.html` | Francisco |
| 3 | Registro de pedido de equipo y cálculos | Tabla de jugadores con posición, números repetidos, lista pegada de WhatsApp, cancha táctica, subtotal, descuento, IVA y total | `equipo.html` | Luis |
| 4 | Carrito | Cantidades, eliminar con confirmación, lista de jugadores, sin duplicados | `carrito.html` | Francisco |
| 4 | Confirmación y comprobante | Cédula con dígito verificador, correo, teléfono, entrega; comprobante imprimible, WhatsApp y rastreo | `checkout.html`, `comprobante.html`, `rastrear.html` | Luis |
| 5 | Panel de administración | CRUD de productos con fotos, disponibilidad y destacados; tablero de pedidos por estado; hoja de producción; respaldo | `admin.html`, `produccion.html` | Luis |
| 6 | Dashboard y reportes | Ventas, pedidos por estado, unidades, producto más vendido, 3 gráficos, pedidos recientes, filtros y CSV | `dashboard.html` | Luis |

El modo claro y oscuro, la barra de navegación y los estilos generales están en todas las páginas (Francisco).

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | 10 páginas con etiquetas semánticas y formularios |
| CSS3 | Variables para los dos modos, grid, flexbox y hoja de impresión |
| Bootstrap 5.3.9 | Grilla, barra de navegación, modales, pestañas y mensajes (incluido en `vendor/`) |
| JavaScript puro | Eventos, DOM, validaciones, SVG, vista 3D y gráficos con Canvas |
| localStorage | Productos, carrito, pedidos, diseños, favoritos y tema |
| Git y GitHub | Control de versiones con commits de cada integrante |

No se usa React, Angular, Vue ni bibliotecas de gráficos.

## Instalación y ejecución

1. Descarga el ZIP o clona el repositorio: `git clone https://github.com/saulCRUZ1984/dragon-sport-studio.git`
2. Abre `index.html` en Google Chrome, Edge o Firefox.

No necesita instalar nada, ni servidor, ni internet.

## Uso rápido

1. En **Dashboard**, presiona **Cargar datos de demostración** si quieres ver indicadores. Esos pedidos quedan marcados y se quitan con un botón.
2. En el **Catálogo**, filtra, abre **Ver detalles** y agrega una prenda, o ve a **Personalizar**.
3. En **Equipo**, pega la lista de jugadores, revisa los errores y agrégala al carrito.
4. En el **Carrito**, presiona **Finalizar pedido**, llena tus datos y confirma.
5. En **Admin**, mueve el pedido entre columnas. En **Rastrear**, consulta su estado.

El manual completo está en `docs/Manual_de_Uso.docx`.

## Estructura

```
dragon-sport-studio/
├── index.html            Portada y catálogo
├── personalizador.html   Personalizador 3D
├── equipo.html           Pedido de equipo
├── carrito.html          Carrito
├── checkout.html         Confirmación del pedido
├── comprobante.html      Comprobante imprimible
├── rastrear.html         Rastreo e historial
├── admin.html            Administración
├── produccion.html       Hoja para el taller
├── dashboard.html        Dashboard
├── css/
│   ├── estilos.css       Estilos generales, portada, catálogo, personalizador
│   └── pedidos.css       Equipo, comprobante, administración, dashboard
├── js/
│   ├── datos.js          Productos iniciales y localStorage
│   ├── base.js           Tema, carrito, mensajes y confirmaciones
│   ├── camiseta.js       Dibujo SVG de las prendas
│   ├── fuentes-svg.js    Letras incrustadas para exportar el SVG
│   ├── giro.js           Vista 3D con Canvas
│   ├── catalogo.js       Portada y catálogo
│   ├── personalizador.js Personalizador
│   ├── carrito.js        Carrito
│   ├── calculos.js       Subtotal, descuento, IVA y total
│   ├── importar.js       Lectura de la lista de WhatsApp
│   ├── cancha.js         Cancha táctica
│   ├── equipo.js         Pedido de equipo
│   ├── validaciones.js   Cédula, correo, teléfono y nombre
│   ├── checkout.js       Confirmación
│   ├── comprobante.js    Comprobante
│   ├── rastrear.js       Rastreo
│   ├── produccion.js     Hoja de producción
│   ├── admin.js          Administración
│   ├── graficos.js       Gráficos con Canvas
│   └── dashboard.js      Dashboard y CSV
├── assets/images/        62 fotos de Pexels, logo e íconos
├── vendor/               Bootstrap y fuentes
├── docs/                 Informe, manual, presentación y registro de pruebas
├── RECURSOS.md           Origen y licencia de cada imagen
└── CHANGELOG.md          Cambios por versión
```

## Módulos principales

**Cálculos (`calculos.js`).** `calcularTotales(items)` es la única función de cálculo; la usan el pedido de equipo, el carrito, la confirmación y el comprobante, y el dashboard lee los totales guardados con cada pedido.

```
subtotal  = suma de precio × cantidad
descuento = 10 % del subtotal si hay 10 prendas o más; si no, 0
iva       = 15 % de (subtotal − descuento)
total     = subtotal − descuento + iva
```

**Validación de cédula (`validaciones.js`).** Revisa 10 dígitos, provincia (01 a 24 o 30) y tercer dígito menor que 6. Luego multiplica los 9 primeros dígitos por 2, 1, 2, 1…; si un producto pasa de 9 se le resta 9. Lo que le falta a la suma para llegar a la siguiente decena debe ser igual al décimo dígito.

**Lista de WhatsApp (`importar.js`).** Limpia la fecha del mensaje y la numeración con expresiones regulares y separa cada línea en palabras: uno o dos dígitos son el número, S, M, L, XL o palabras como "grande" son la talla, y lo demás es el nombre. Un `Map` detecta números repetidos.

**Vista 3D (`giro.js`).** Corta la camiseta en 150 tiras verticales y ubica cada una sobre una curva. Al girar, la posición de cada tira sale de `x' = x·cos(a) + z·sen(a)`.

**Persistencia (`datos.js`).** `leer()` y `guardar()` convierten con JSON y atrapan errores: si el `localStorage` está dañado o lleno, la página sigue funcionando y avisa.

## Persistencia de datos

| Clave de localStorage | Contenido |
|---|---|
| `ds_productos_v3` | Catálogo |
| `ds_carrito` | Carrito |
| `ds_pedidos` | Pedidos confirmados |
| `ds_equipo_borrador` | Equipo en edición |
| `ds_mis_disenos` | Diseños guardados |
| `ds_favoritos` | Favoritos |
| `ds_mis_pedidos` | Historial del navegador |
| `ds_tema` | Modo claro u oscuro |

## Limitaciones

- Los datos viven en un solo navegador. Si se borran los datos del sitio se pierden; por eso existe el respaldo en Administración.
- La administración es una demostración: no tiene inicio de sesión y cualquiera con acceso al navegador puede usarla.
- No hay pagos en línea ni envío automático de correos o mensajes. El botón de WhatsApp abre un mensaje ya escrito para que el cliente lo envíe.
- Las fotos del catálogo son referencias del modelo; el dibujo del personalizador es la vista real del diseño.
- El `localStorage` admite unos 5 MB; las fotos subidas se reducen para no llenarlo.

## Pruebas

Se ejecutaron 135 pruebas automáticas en Chromium con Playwright, y las 135 se aprobaron, sin errores de consola. El detalle está en `docs/Registro_de_Pruebas.xlsx`.

## Integrantes y responsabilidades

| Integrante | GitHub | Módulos |
|---|---|---|
| Francisco Saúl Cruz Martínez | [@saulCRUZ1984](https://github.com/saulCRUZ1984) | Repositorio y README, estructura base, navegación, estilos, modo claro y oscuro, catálogo, personalizador y carrito |
| Luis Javier Castro Mieles | [@castro-progr](https://github.com/castro-progr) | Pedido de equipo, cálculos, validaciones, confirmación, comprobante, rastreo, administración, dashboard, gráficos y CSV |

## Créditos

Fotografías de Pexels, con licencia de Pexels. El detalle de cada archivo está en `RECURSOS.md`.
