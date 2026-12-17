# Importadora Franco · Catálogo Akua (web)

Página estática (sin base de datos) con el catálogo Akua: búsqueda, filtros por categoría, lista de cotización y botón que abre WhatsApp (+593 98 137 6184) con los productos elegidos.

## Cómo actualizar
- **Precios, nombres o descripciones:** edita `productos.json` (cada producto: `c` código, `cod` código interno, `cat` categoría, `n` nombre, `col` color, `d` descripción, `p` precio sin IVA —`null` muestra "Consultar"—, `a` agua: `fria` / `fc` / `null`, `img` foto).
- **Fotos:** reemplaza el archivo en `img/` con el mismo nombre (JPG cuadrado, fondo blanco, ~480 px).
- **Producto nuevo:** agrega su objeto en `productos.json` y su foto en `img/`.
- **Número de WhatsApp:** en `index.html`, constante `WA`.

Al guardar un cambio en GitHub (botón ✏️ en el archivo → Commit), la página se actualiza sola en 1–2 minutos.
