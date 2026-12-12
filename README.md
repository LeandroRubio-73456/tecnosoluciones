# Tecnosoluciones

Landing page para un servicio técnico de computadoras en Quito. Facilita que un cliente describa lo que necesita y contacte al negocio por WhatsApp.

[Visitar el sitio](https://tecnosoluciones-5t8.pages.dev/) · [Portafolio](https://leandrorubio-73456.github.io/portafolio/proyectos/tecnosoluciones.html)

<p align="center">
  <img src="docs/screenshots/inicio.png" alt="Inicio de Tecnosoluciones en escritorio" width="72%">
  <img src="docs/screenshots/movil.png" alt="Inicio de Tecnosoluciones en móvil" width="22%">
</p>

## Qué hace

- Orden de servicio interactiva que prepara un mensaje para WhatsApp.
- Catálogo filtrable y con búsqueda; combos de equipos con opción de cotización.
- Catálogo JSON versionado con combos, equipos y accesorios; no se inventan precios.
- Fuente opcional desde Google Sheets publicado como CSV; imágenes por URL pública con `alt`, dimensiones, ajuste y fallback.
- Animaciones sutiles con `prefers-reduced-motion`.
- Código QR para abrir el contacto desde un teléfono.

## Catálogo

El respaldo está en `src/data/catalog.json`. Cada entrada incluye `id`, `kind`, `name`, `category`, `tagline`, `price`, `featured`, `icon`, `items`, `image`, `imageAlt`, `imageWidth`, `imageHeight`, `imageFit`, `imagePosition`; `kind` puede ser `combo` o `product`. `price: null` muestra **Precio a consultar**. No inventar precios, disponibilidad, condición, productos ni imágenes no confirmadas.

**Sin Google Sheets:** edita `src/data/catalog.json`, haz commit y publica en `main`; Cloudflare Pages reconstruye el sitio.

**Con Google Sheets:** publica una hoja como CSV y configura `VITE_CATALOG_CSV_URL` en Cloudflare Pages. Agrega, edita o elimina filas sin tocar código. Requiere redeploy una vez para configurar la URL. No hay login ni carga pública en la landing. La columna `image` debe contener una **URL HTTPS pública directa**; las imágenes incrustadas o dentro de celdas no se exportan. `price` vacío = **Precio a consultar**; `items` del combo se separa con `|`. `imageAlt`, `imageWidth`, `imageHeight`, `imageFit` (`cover`/`contain`) e `imagePosition` son opcionales; si la imagen falta/falla, se muestra un icono.

Guía completa, permisos, fotos, caché, validación y ejemplos: [docs/catalogo-google-sheets.md](docs/catalogo-google-sheets.md). Plantilla CSV: [catalogo-plantilla.csv](public/catalogo-plantilla.csv). Si `VITE_CATALOG_CSV_URL` no existe o la hoja no responde, se usa el JSON de respaldo. No hay persistencia de catálogos temporales.

## Tecnologías

React 19 · Vite · Tailwind CSS 4 · lucide-react.

## Desarrollo local

Requiere Node.js 20 o superior y npm.

```bash
git clone https://github.com/LeandroRubio-73456/tecnosoluciones.git
cd tecnosoluciones
npm install
npm run dev
```

Para compilar y revisar el build, usa `npm run build` y `npm run preview`.
