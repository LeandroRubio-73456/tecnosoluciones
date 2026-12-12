// Conversión y validación del catálogo. La fuente pública puede ser el JSON
// versionado o una hoja de Google Sheets publicada como CSV.

const FIELD_ALIASES = {
  id: ["id"],
  kind: ["kind", "tipo", "type"],
  name: ["name", "nombre", "title", "titulo", "título"],
  category: ["category", "categoria", "categoría"],
  tagline: ["tagline", "descripcion", "descripción", "description", "detalle"],
  price: ["price", "precio"],
  featured: ["featured", "destacado"],
  icon: ["icon", "icono"],
  items: ["items", "articulos", "artículos", "productos", "contenido"],
  image: ["image", "imageUrl", "image_url", "imagen", "foto", "photo"],
  imageAlt: ["imageAlt", "image_alt", "alt", "imagenAlt", "imagen_alt"],
  imageWidth: ["imageWidth", "image_width", "ancho", "width"],
  imageHeight: ["imageHeight", "image_height", "alto", "height"],
  imageFit: ["imageFit", "image_fit", "ajusteImagen", "objectFit"],
  imagePosition: [
    "imagePosition",
    "image_position",
    "posicionImagen",
    "posiciónImagen",
    "objectPosition",
  ],
};

const readField = (raw, field, fallback = "") => {
  for (const name of FIELD_ALIASES[field] ?? [field]) {
    if (raw?.[name] !== undefined && raw?.[name] !== null) return raw[name];
  }
  return fallback;
};

const text = (value) => String(value ?? "").trim();

export const slugify = (value) =>
  text(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function inferIcon(label = "") {
  const value = text(label).toLowerCase();

  if (/pc|escritorio/.test(value)) return "PcCase";
  if (/laptop|port[aá]til/.test(value)) return "Laptop";
  if (/monitor|pantalla/.test(value)) return "Monitor";
  if (/teclado/.test(value)) return "Keyboard";
  if (/mouse/.test(value)) return "Mouse";
  if (/impresora/.test(value)) return "Printer";
  if (/parlante|altavoz/.test(value)) return "Speaker";
  if (/c[aá]mara|webcam/.test(value)) return "Webcam";
  if (/regulador|voltaje/.test(value)) return "PlugZap";
  return "Package";
}

function normalizeItems(value) {
  let list = [];

  if (Array.isArray(value)) {
    list = value;
  } else if (text(value)) {
    list = text(value)
      .split("|")
      .map((label) => ({
        label: label.trim(),
        icon: inferIcon(label),
      }));
  }

  return list
    .map((item) => {
      if (typeof item === "string") {
        return { label: item.trim(), icon: inferIcon(item) };
      }

      const label = text(
        item?.label ?? item?.name ?? item?.title ?? item?.nombre ?? "",
      );

      return {
        label,
        icon: text(item?.icon || inferIcon(label)) || inferIcon(label),
      };
    })
    .filter((item) => item.label);
}

const readFeatured = (value) => {
  if (value === true || value === 1) return true;
  return /^(true|sí|si|s|yes|1|destacado)$/i.test(text(value));
};

const readPositiveInteger = (value) => {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

const readImageFit = (value) => {
  const fit = text(value).toLowerCase();
  return fit === "contain" || fit === "cover" ? fit : undefined;
};

const readImagePosition = (value) => {
  const position = text(value);
  // Se evita insertar contenido arbitrario en `style`.
  return /^[a-zA-Z0-9%. +-]+$/.test(position) ? position : undefined;
};

export function normalizeImageUrl(rawValue) {
  let value = text(rawValue);
  if (!value || value.startsWith("#")) return "";

  // Google Sheets puede exportar una fórmula IMAGE("url") como texto.
  const formulaMatch = value.match(/^=\s*IMAGE\(\s*["']([^"']+)["']/i);
  if (formulaMatch?.[1]) value = formulaMatch[1].trim();

  // Tampoco son URLs de imagen los errores habituales de hojas de cálculo.
  if (/^(?:#VALUE!|#N\/A|#REF!|#ERROR!)$/i.test(value)) return "";

  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }

  if (url.protocol !== "https:") return "";

  if (
    url.hostname === "drive.google.com" ||
    url.hostname === "docs.google.com"
  ) {
    const pathMatch = url.pathname.match(/\/file\/d\/([^/]+)/i);
    const id = url.searchParams.get("id") || pathMatch?.[1];

    if (id) {
      const thumbnail = new URL("https://drive.google.com/thumbnail");
      thumbnail.searchParams.set("id", id);
      thumbnail.searchParams.set("sz", "w1200");
      return thumbnail.toString();
    }
  }

  return url.toString();
}

const readPrice = (value) => {
  if (value === undefined || value === null || value === "") return null;

  const price = text(value);
  if (!price) return null;
  if (/^(?:precio a consultar|a consultar|sin precio|null)$/i.test(price)) {
    return null;
  }

  return price;
};

export function normalizeCatalog(rows) {
  if (!Array.isArray(rows)) return [];

  const usedIds = new Set();
  const catalog = [];

  rows.forEach((raw, index) => {
    if (!raw || typeof raw !== "object") return;

    const name = text(readField(raw, "name", ""));
    if (!name) {
      if (Object.keys(raw).some((key) => text(raw[key]))) {
        console.warn(
          `Catálogo: se omite la fila ${index + 1}; falta name/nombre.`,
        );
      }
      return;
    }

    const requestedId = readField(raw, "id", name) || name;
    const baseId = slugify(requestedId) || `catalogo-${index + 1}`;
    let id = baseId;
    let suffix = 2;

    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);

    const rawKind = text(readField(raw, "kind", "combo")).toLowerCase();
    const kind =
      rawKind === "product" || rawKind === "producto" ? "product" : "combo";
    const icon = text(readField(raw, "icon", "")) || "Package";

    catalog.push({
      id,
      kind,
      name,
      category: text(readField(raw, "category", "General")) || "General",
      tagline: text(readField(raw, "tagline", "")),
      price: readPrice(readField(raw, "price", null)),
      featured: readFeatured(readField(raw, "featured", false)),
      icon,
      items: normalizeItems(readField(raw, "items", [])),
      image: normalizeImageUrl(readField(raw, "image", "")),
      imageAlt: text(readField(raw, "imageAlt", "")),
      imageWidth: readPositiveInteger(readField(raw, "imageWidth", undefined)),
      imageHeight: readPositiveInteger(
        readField(raw, "imageHeight", undefined),
      ),
      imageFit: readImageFit(readField(raw, "imageFit", "")),
      imagePosition: readImagePosition(readField(raw, "imagePosition", "")),
    });
  });

  return catalog;
}

function parseCsvRows(text, delimiter) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (character === '"') {
      if (quoted && next === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === delimiter && !quoted) {
      row.push(value);
      value = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else {
      value += character;
    }
  }

  if (value.length > 0 || row.length > 0) {
    row.push(value);
    rows.push(row);
  }

  return rows.filter((currentRow) =>
    currentRow.some((cell) => cell.trim().length > 0),
  );
}

export function parseCatalogCsv(source) {
  const sourceText = String(source ?? "")
    .replace(/^\uFEFF/, "")
    .trim();

  if (!sourceText) return [];

  const firstLine = sourceText.split(/\r?\n/, 1)[0] ?? "";
  const delimiter =
    firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";
  const rows = parseCsvRows(sourceText, delimiter);
  if (rows.length < 2) return [];

  const headers = rows[0].map((header) => header.trim());
  const rawItems = rows
    .slice(1)
    .map((cells) =>
      Object.fromEntries(
        headers.map((header, index) => [header, cells[index] ?? ""]),
      ),
    );

  return normalizeCatalog(rawItems);
}

export async function fetchCatalogCsv(url, { signal } = {}) {
  const response = await fetch(url, {
    signal,
    cache: "no-store",
    headers: { Accept: "text/csv,text/plain;q=0.9,*/*;q=0.1" },
  });

  if (!response.ok) {
    throw new Error(`No se pudo leer el catálogo (${response.status}).`);
  }

  const csv = await response.text();
  const entries = parseCatalogCsv(csv);
  if (entries.length === 0) {
    throw new Error("La hoja no tiene productos válidos.");
  }

  return entries;
}
