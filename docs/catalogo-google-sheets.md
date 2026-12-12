# Catálogo con Google Sheets y fotos

El catálogo puede mantenerse sin tocar código. `src/data/catalog.json` queda como respaldo; si `VITE_CATALOG_CSV_URL` está configurada, el sitio intenta leer una hoja de **Google Sheets publicada como CSV**.

## 1. Crear la hoja

1. Crea una hoja con una fila por producto o combo.
2. Usa la [plantilla CSV](../public/catalogo-plantilla.csv) o copia los encabezados que aparecen abajo.
3. Si tienes un `.xlsx`, `.csv` o hoja de Excel, impórtalo a Google Sheets.
4. No uses datos inventados. Si un dato no está confirmado, deja la celda vacía.
5. `name` / `nombre` es obligatorio. `price` vacío muestra **Precio a consultar**.

### Campos

```text
id
kind                 product o combo
name                 obligatorio
category             categoría para filtrar
tagline              texto breve opcional
price                vacío = Precio a consultar
featured             true / false
icon                 HardDrive, Laptop, Monitor, Package, PcCase, etc.
items                componentes del combo, separados con |
image                URL pública directa a la imagen
imageAlt             descripción breve de la imagen
imageWidth           ancho real en píxeles, opcional
imageHeight          alto real en píxeles, opcional
imageFit             cover o contain
imagePosition        center, top, left, right, bottom o 50% 50%
```

Alias en español admitidos incluyen `nombre`, `categoría`, `descripción`, `precio`, `destacado`, `artículos`, `productos`, `imagen`, `imagen_alt`, `ancho`, `alto` y `tipo`.

Para productos individuales, `kind` debe ser `product` y `items` puede quedar vacío. Para combos, `kind=combo` e `items=Monitor|Teclado y mouse|Mouse`. `id` puede quedar vacío; se genera a partir del nombre, pero conviene poner un identificador único y estable.

## 2. Publicar la hoja

1. En Google Sheets, abre **Archivo → Compartir → Publicar en la web**.
2. Selecciona la hoja correcta.
3. Elige **Valores separados por comas (.csv)**.
4. Publica y copia la URL del CSV.
5. No copies una URL `/edit`; necesitas la salida CSV.

Una URL publicada tiene una forma parecida a:

```text
https://docs.google.com/spreadsheets/d/ID_DE_LA_HOJA/pub?output=csv
```

También puede ser una URL `.../pubhtml?...` si se sustituye la salida por `output=csv`, pero hay que probar la respuesta real. Confirma que la URL, abierta en una ventana privada, devuelva **CSV**, no una página de inicio de sesión ni HTML.

No pongas secretos ni datos privados en una hoja publicada. Compartir permisos de edición con el dueño no equivale a poder leer el CSV público.

## 3. Conectar Cloudflare Pages

Configura en Cloudflare Pages → **Settings → Environment variables**:

```text
VITE_CATALOG_CSV_URL=https://docs.google.com/spreadsheets/d/.../pub?output=csv
```

El valor no es un secreto si la hoja ya es pública, pero no hace falta subirlo al repo. Configura la variable en producción y en preview si corresponde. **Redeploy una vez.** Después, agregar, editar o eliminar filas no requiere commit ni redeploy.

Si la variable no existe, el sitio usa `src/data/catalog.json`. Si la hoja no responde, está vacía o no tiene filas válidas, se conserva el respaldo. Una fila inválida se omite; las filas válidas pueden mostrarse. Revisa la consola del navegador para filas omitidas.

Para una actualización inmediata, recarga. Google Sheets y cualquier caché de su CDN pueden retrasar cambios; la web no inventa ni conserva una versión remota si la hoja no responde. `fetch` usa `cache: no-store`, pero el caché de Google sigue siendo externo.

## Fotos: qué funciona y qué no

### Sí

- Una URL **HTTPS pública y directa** a `jpg`, `png`, `webp`, `avif`, `svg`, etc.
- Una imagen hospedada en Cloudflare R2 con dominio público + CDN.
- Google Cloud Storage o un bucket público con la imagen accesible.
- Un CDN propio o un servicio de imágenes.
- Una imagen de Google Drive compartida como **Cualquiera con el enlace puede ver**; la web intenta convertir el enlace `/file/d/ID/view` o `?id=ID` a `https://drive.google.com/thumbnail?id=ID&sz=w1200`. Verifica el resultado en una ventana privada.
- Una celda que exporta `=IMAGE("URL_PUBLICA")` como texto `=IMAGE("URL_PUBLICA")`. La web intenta extraer `URL_PUBLICA`. La forma más confiable sigue siendo una columna `image` con la URL directa.

### No

- Una imagen insertada sobre una celda.
- Una imagen incorporada dentro de una celda.
- Una imagen pegada en Google Sheets si no tiene una URL pública accesible.
- Una URL `http://`, `data:`, `blob:`, archivo local, enlace `drive.google.com` sin permisos o página HTML en vez de la imagen.
- Un `.xlsx` con imágenes incrustadas publicado como CSV; las imágenes no se transfieren.
- Una imagen con permisos limitados o una URL que requiera inicio de sesión.
- Confiar en que `accept=".xlsx"` permita subir un Excel directamente a esta landing; no lo hace.

### Recomendación

1. Optimiza la foto a WebP o JPG, máximo unos **1200–1600 px** en el lado mayor; no subas fotos enormales sin procesar.
2. Conserva el nombre y la extensión correctos.
3. Elige `imageFit=contain` para equipos/accesorios sin recortar; `cover` para una foto con encuadre controlado.
4. `imageFit=cover` recorta según `imagePosition`; `contain` muestra la imagen completa.
5. Rellena `imageAlt`, por ejemplo `"Laptop HP G10 con pantalla abierta sobre una mesa"`, no solo `"Laptop"`.
6. Rellena `imageWidth`, `imageHeight` con medidas reales para reservar espacio y evitar saltos de layout. Si se desconocen, se mantiene una proporción `4:3`.
7. Si la imagen falla, se muestra un icono sin romper el producto ni la cotización.
8. La web no descarga la imagen al insertarla: usa la URL remota. Confirma que la imagen no sea borrada o restringida luego.

### Producción

Para máxima fiabilidad, no dependas de enlaces temporales de Drive. Usa almacenamiento público controlado (Cloudflare R2/GCS) con nombres inmutables y caché. Si se necesita subir imágenes desde el panel del dueño, hay que conectar almacenamiento + autenticación + validación + backend; no se puede permitir que un visitante público suba archivos y los publique sin esos controles.

## Agregar un producto

1. Agrega una fila con `kind=product`, `name`, `category`, `image`, `imageAlt`, `tagline` y `price` si está confirmado.
2. Deja `price` vacío si no hay precio fijo.
3. Guarda la fila.
4. Recarga o espera el caché indicado. No edites `src/data/catalog.json` ni `src/components/Combos.jsx`.

## Agregar un combo

1. Usa `kind=combo`.
2. Escribe `items` separados con `|`.
3. Agrega una `image` propia o confirmada; una foto de uno de los accesorios no debe confundirse con la foto del combo completo.
4. No prometas contenido no incluido. `items` debe reflejar lo confirmado.
5. Si `imageFit=cover`, revisa que el recorte no oculte piezas importantes; usa `contain` si hace falta.
6. Verifica búsqueda, filtros, cotización por WhatsApp, responsive y alt.
