# Importadora Franco · Catálogo web

Sitio estático con el catálogo de productos de Importadora Franco, con precios y cotización por WhatsApp (+593 98 137 6184). No usa base de datos ni servidor: se publica gratis con GitHub Pages.

**Sitio:** https://jeremygomezf.github.io/importadora-franco/

## Estructura

```
index.html              Página principal (SEO, Open Graph, datos estructurados)
404.html                Página de "no encontrado"
assets/css/styles.css   Estilos (colores del logo)
assets/js/app.js        Catálogo, búsqueda, filtros y cotización por WhatsApp
assets/img/             Logo, foto de portada, ícono e imagen para redes
assets/productos/       Foto de cada producto (WebP, fondo transparente)
data/productos.json     Productos y precios  ← lo que más se edita
data/categorias.json    Líneas de productos y su texto
scripts/validar.mjs     Revisa el catálogo antes de publicar
.github/workflows/      Publicación automática en GitHub Pages
robots.txt, sitemap.xml Para Google y otros buscadores
```

## Cómo actualizar

Todo se puede hacer desde la web de GitHub: abre el archivo, toca el lápiz ✏️, cambia y pulsa **Commit changes**. El sitio se vuelve a publicar solo en 1–2 minutos (pestaña **Actions**).

**Cambiar un precio:** en `data/productos.json` busca el código (ej. `"c": "EC-13A"`) y cambia `"p": 8.95`. Usa punto decimal. `null` muestra "Consultar".

**Campos de cada producto**

| Campo | Qué es | Ejemplo |
|---|---|---|
| `c` | Código | `"EC-13A"` |
| `cod` | Código interno | `"FLLC001"` |
| `cat` | Línea (clave de `categorias.json`) | `"cocina"` |
| `n` | Nombre | `"Llave de cocina flex regulable"` |
| `col` | Color o medida | `"Cromado"` |
| `hex` | Color del punto | `"#C9CDD2"` |
| `d` | Descripción | `"Llave de cocina flexible…"` |
| `p` | Precio sin IVA | `8.95` |
| `a` | Agua: `"fria"`, `"fc"` (fría y caliente) o `null` | `"fria"` |
| `img` | Foto | `"assets/productos/EC-13A.webp"` |

**Agregar un producto:** sube su foto a `assets/productos/` (cuadrada, fondo transparente, ~440 px, WebP o PNG) y agrega su bloque en `data/productos.json`.

**Cambiar el número de WhatsApp:** en `assets/js/app.js`, `CONFIG.whatsapp`.

Si algo queda mal escrito (falta un campo, una foto no existe, un precio con coma), la publicación se detiene y en **Actions** aparece qué corregir; el sitio anterior sigue en línea.

## Publicación

GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`): en cada cambio a `main` valida el catálogo y publica. Gratis, con HTTPS.

Para usar un dominio propio (ej. `importadorafranco.com`): Settings → Pages → Custom domain, y cambia la URL en `index.html`, `robots.txt`, `sitemap.xml` y `CONFIG.site` en `app.js`.

## Buscadores y marca

- Título, descripción, Open Graph (vista previa en WhatsApp, Facebook) y datos estructurados de la empresa y de cada producto con su marca y precio.
- Registrar el sitio en **Google Search Console** y enviar `sitemap.xml`.
- Crear o actualizar el perfil de **Google Business** de Importadora Franco con el enlace al sitio.
