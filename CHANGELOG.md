# Registro de cambios

## Versión 3.0 (11 de diciembre de 2026): rediseño y auditoría

### Diseño
- Nueva identidad: verde oscuro, verde esmeralda, carbón, blanco y dorado. El modo claro es el predeterminado y el oscuro se conserva.
- Logotipo propio en SVG, íconos propios y barra de navegación con buscador, contador del carrito y modo claro u oscuro.
- Portada nueva con banner fotográfico, vitrina interactiva, categorías, más pedidos, beneficios, pasos para pedir, galería y llamada a la acción.
- Pie de página con contacto, puntos de entrega y enlaces.

### Fotografías
- 62 fotos reales de Pexels organizadas en `assets/images/` por deporte, banners, categorías, galería y mockups. Origen y licencia en `RECURSOS.md`.
- Se descartaron 28 de 90 candidatas por mostrar marcas o clubes registrados.

### Catálogo
- 15 productos (6 de fútbol, 4 de básquet, 5 de vóley) con foto, disponibilidad y marca de destacado.
- Búsqueda por nombre y descripción, filtro de destacados, vista de detalles con galería, compra rápida y productos recomendados.
- Buscador global en la barra de todas las páginas.
- Galería con visor y botones de anterior y siguiente.

### Personalizador
- Selector de deporte, foto de referencia del modelo, altura del nombre y número, y posición del escudo.
- Indicador de carga y bloqueo de modelos agotados.
- Confirmación antes de borrar diseños guardados.

### Pedido de equipo
- Posición opcional de cada jugador, según el deporte.
- Contador de jugadores y confirmación antes de quitar a uno.

### Carrito y confirmación
- Una prenda idéntica suma cantidad en lugar de crear otra línea.
- Lista desplegable con nombres, números y tallas del equipo; botón para seguir comprando y confirmación al eliminar.
- Comprobante con aviso de pedido registrado. El carrito se vacía solo después de guardar el pedido.
- Historial de pedidos del navegador en la página de rastreo.

### Administración
- Foto del producto (del proyecto o subida y reducida a 700 px), disponibilidad, destacado y búsqueda.
- Filtro de pedidos por estado y aviso de que el panel no tiene seguridad real.

### Dashboard
- Pedidos pendientes, en producción y entregados, unidades vendidas, filtro por deporte, opción "Todo" y tabla de pedidos recientes.
- Los pedidos de demostración quedan marcados, se avisa en pantalla y se quitan sin tocar los reales.

### Correcciones de la auditoría
- **Talla vacía en la compra rápida:** el selector del detalle no tenía opciones. Lo detectaron las pruebas automáticas.
- **Botón que se movía:** al salir de un campo con error, el mensaje se borraba en el mismo clic y el botón de abajo se desplazaba; el clic se perdía. Ahora el error se quita solo al escribir.
- **`hidden` sin efecto:** la clase `d-flex` de Bootstrap le ganaba al atributo `hidden`, por lo que el aviso de demostración y la barra del dashboard no se ocultaban. Se agregó una regla global.
- **Barra desbordada a 1280 px:** la barra de navegación generaba desplazamiento horizontal. Se compactó.
- **Cálculos:** se revisó que carrito, equipo, confirmación, comprobante y dashboard usen la misma función `calcularTotales`. El IVA del 15 % se calcula sobre el subtotal menos el descuento, y el descuento del 10 % se aplica desde 10 prendas del carrito, como dice el formulario. No había diferencias.

## Versión 2.0 (10 de diciembre de 2026)
- Vista 3D, escudo, diseños guardados, PNG y enlace en el personalizador.
- Lista de WhatsApp, cancha táctica, rastreo, tablero de pedidos, hoja de producción, respaldo y dashboard por período.

## Versión 1.0 (10 de diciembre de 2026)
- Las seis funcionalidades del formulario de inscripción.
