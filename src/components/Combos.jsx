import { useEffect, useMemo, useState } from "react";
import {
  HardDrive,
  Keyboard,
  Laptop,
  MessageCircle,
  Monitor,
  Mouse,
  Package,
  PcCase,
  PlugZap,
  Plus,
  Printer,
  Puzzle,
  Search,
  Speaker,
  Webcam,
} from "lucide-react";
import { waLink } from "../config/contact.js";
import { combos as fallbackCatalog } from "../data/combos.js";
import { fetchCatalogCsv } from "../data/catalogImport.js";
import ButtonLink from "./ButtonLink.jsx";
import CatalogImage from "./CatalogImage.jsx";
import ScrollReveal from "./ScrollReveal.jsx";

const ICONS = {
  HardDrive,
  Keyboard,
  Laptop,
  Monitor,
  Mouse,
  Package,
  PcCase,
  PlugZap,
  Plus,
  Printer,
  Speaker,
  Webcam,
};

// Columnas compartidas por todas las filas para que queden alineadas
const rowGrid =
  "grid gap-6 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_16rem] lg:items-center lg:gap-10 lg:py-10";

function CatalogRow({
  kind = "combo",
  name,
  tagline,
  price,
  items = [],
  featured = false,
  category = "General",
  icon,
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  imageFit,
  imagePosition,
}) {
  const isProduct = kind === "product";
  const hasItems = items.length > 0;
  const ProductIcon = ICONS[icon] ?? Package;
  const message = isProduct
    ? `Hola, Tecnosoluciones. Quisiera cotizar *${name}*.`
    : `Hola, Tecnosoluciones. Quisiera cotizar el *${name}*.`;

  return (
    <article
      className={`group relative ${rowGrid} ${
        featured
          ? "rounded-xl bg-accent text-secondary [&_:focus-visible]:outline-secondary"
          : "border-t border-white/25 text-white"
      }`}
    >
      <div>
        <CatalogImage
          src={image}
          alt={imageAlt || name}
          width={imageWidth}
          height={imageHeight}
          fit={imageFit}
          position={imagePosition}
          FallbackIcon={ProductIcon}
        />
        <p className="mb-3 inline-block rounded-full border border-current/30 px-3 py-1 text-xs font-semibold tracking-wide uppercase opacity-80">
          {category}
        </p>
        {featured && (
          <p className="mb-3 ml-2 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
            Todo incluido
          </p>
        )}
        <h3 className="font-display text-2xl leading-[1.05] font-extrabold font-stretch-semi-expanded sm:text-3xl">
          {name}
        </h3>
        {tagline ? (
          <p
            className={`mt-2 ${featured ? "text-secondary/80" : "text-white/70"}`}
          >
            {tagline}
          </p>
        ) : null}
        {isProduct ? (
          <p
            className={`mt-3 inline-block border-l-2 pl-3 text-sm ${
              featured ? "text-secondary/75" : "text-white/60"
            }`}
          >
            Disponibilidad, condición y detalles a consultar
          </p>
        ) : null}
      </div>

      {hasItems ? (
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {items.map(({ icon: itemIcon, label }) => {
            const ItemIcon = ICONS[itemIcon] ?? Package;

            return (
              <li key={label} className="flex items-center gap-3">
                <ItemIcon
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className={`size-5 shrink-0 transition-transform duration-300 group-hover:scale-110 motion-safe:group-hover:-rotate-6 ${
                    featured ? "text-secondary" : "text-accent"
                  }`}
                />
                {label}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="catalog-product-panel">
          <ProductIcon
            className="size-10"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p>Cotización y disponibilidad por WhatsApp</p>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start">
        {price ? (
          <p className="font-display leading-none">
            <span className="block text-sm font-medium opacity-75">Desde</span>
            <span className="text-4xl font-extrabold font-stretch-semi-expanded">
              {price}
            </span>
          </p>
        ) : (
          <p className="font-display text-lg leading-tight font-bold">
            <span className="mr-2 inline-block rotate-[-3deg] border border-current/35 px-2 py-1 text-sm">
              Precio a consultar
            </span>
          </p>
        )}
        <ButtonLink
          href={waLink(message)}
          target="_blank"
          variant={featured ? "ink" : "primary"}
          className="w-full whitespace-nowrap sm:w-auto"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          Cotizar por WhatsApp
        </ButtonLink>
      </div>
    </article>
  );
}

const CATALOG_CSV_URL = (import.meta.env.VITE_CATALOG_CSV_URL || "").trim();

function Combos() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [remoteCatalog, setRemoteCatalog] = useState(null);
  const [remoteError, setRemoteError] = useState(false);

  useEffect(() => {
    if (!CATALOG_CSV_URL) return undefined;

    const controller = new AbortController();
    let active = true;

    fetchCatalogCsv(CATALOG_CSV_URL, { signal: controller.signal })
      .then((entries) => {
        if (active) setRemoteCatalog(entries);
      })
      .catch((error) => {
        if (!active || error?.name === "AbortError") return;
        setRemoteError(true);
        console.warn(
          "Catálogo remoto no disponible; se usa el respaldo.",
          error,
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const catalog = remoteCatalog ?? fallbackCatalog;

  const categories = useMemo(
    () => [
      "Todos",
      ...new Set(
        catalog.map((item) => item.category || "General").filter(Boolean),
      ),
    ],
    [catalog],
  );

  const filteredCatalog = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return catalog.filter((item) => {
      const matchesCategory =
        category === "Todos" || (item.category || "General") === category;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const searchable = [
        item.name,
        item.tagline,
        item.category,
        item.imageAlt,
        ...(item.items ?? []).map(({ label }) => label),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    });
  }, [catalog, category, query]);

  const customLink = waLink(
    "Hola, Tecnosoluciones. Quisiera armar un combo a mi medida.",
  );

  const resetFilters = () => {
    setQuery("");
    setCategory("Todos");
  };

  return (
    <section
      id="combos"
      aria-labelledby="combos-titulo"
      className="on-dark bg-secondary py-20 text-white sm:py-24 lg:py-28"
    >
      <div className="site-container">
        <ScrollReveal as="header" className="max-w-4xl">
          <p className="mb-4 text-sm font-semibold tracking-[0.18em] text-accent uppercase">
            Catálogo
          </p>
          <h2
            id="combos-titulo"
            className="font-display text-3xl leading-[1.08] font-extrabold tracking-tight text-balance font-stretch-semi-expanded sm:text-4xl lg:text-[2.875rem]"
          >
            Equipos, dispositivos y combos armados a tu medida
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-pretty text-white/75 sm:text-xl">
            Revisa laptops, almacenamiento y combos, o cuéntanos qué necesitas.
            Pide precio, disponibilidad y condición por WhatsApp.
          </p>
        </ScrollReveal>

        <ScrollReveal className="catalog-tools mt-12" delay={80}>
          <div className="catalog-search">
            <label htmlFor="catalogo-buscar" className="sr-only">
              Buscar en el catálogo
            </label>
            <Search className="size-5" aria-hidden="true" />
            <input
              id="catalogo-buscar"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar laptop, disco sólido, Kingston…"
            />
          </div>

          <div
            className="catalog-filters"
            role="group"
            aria-label="Filtrar por categoría"
          >
            {categories.map((itemCategory) => (
              <button
                key={itemCategory}
                type="button"
                aria-pressed={category === itemCategory}
                onClick={() => setCategory(itemCategory)}
              >
                {itemCategory}
              </button>
            ))}
          </div>

          <p className="catalog-count" aria-live="polite">
            Mostrando {filteredCatalog.length} de {catalog.length}
          </p>

          {remoteError ? (
            <p className="catalog-source-message" role="status">
              No se pudo actualizar el catálogo; se muestra el respaldo.
            </p>
          ) : null}
        </ScrollReveal>

        <div className="mt-12 sm:mt-16">
          {filteredCatalog.map((item, index) => (
            <ScrollReveal
              key={item.id || item.name}
              className="catalog-enter"
              delay={Math.min(index * 55, 280)}
            >
              <CatalogRow {...item} />
            </ScrollReveal>
          ))}

          {filteredCatalog.length === 0 ? (
            <div className="catalog-empty" role="status">
              <p>No encontré artículos con esa búsqueda.</p>
              <button type="button" onClick={resetFilters}>
                Limpiar filtros
              </button>
            </div>
          ) : null}

          <ScrollReveal className="mt-6" delay={100}>
            <article
              className={`${rowGrid} group rounded-xl border-2 border-dashed border-white/35`}
            >
              <div className="flex items-center gap-4">
                <Puzzle
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-8 shrink-0 text-accent transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-12"
                />
                <h3 className="font-display text-2xl leading-[1.05] font-extrabold font-stretch-semi-expanded sm:text-3xl">
                  Combo a tu medida
                </h3>
              </div>
              <p className="text-lg text-pretty text-white/80">
                ¿Necesitas otra combinación? Dinos qué equipo buscas, qué
                accesorios quieres y cuánto quieres invertir, y te lo armamos.
              </p>
              <ButtonLink
                href={customLink}
                target="_blank"
                variant="secondary"
                className="w-full sm:w-auto sm:justify-self-start"
              >
                Armar mi combo
              </ButtonLink>
            </article>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default Combos;
