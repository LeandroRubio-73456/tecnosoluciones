import catalogJson from "./catalog.json";

// Fuente editable del catálogo. `price: null` significa "Precio a consultar";
// si hay precio fijo, poner el texto tal cual (ej. "$650") muestra "Desde $650".
export const combos = catalogJson;
