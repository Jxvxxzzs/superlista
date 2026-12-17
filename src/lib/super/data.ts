// Catálogo pre-cargado y categorías. Los íconos son emojis: cero imágenes
// que descargar, cero fuentes, fluido incluso en teléfonos de entrada.

export interface CatalogoItem {
  id: string; // slug estable (catálogo) o "u<base36>" (personalizados)
  nombre: string;
  cat: string;
  icon: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  icon: string;
  color: string; // acento legible sobre el papel claro
}

export const CATEGORIAS: Categoria[] = [
  { id: "fv", nombre: "Frutas y verduras", icon: "🥬", color: "#2f7d4a" },
  { id: "car", nombre: "Carnes y proteínas", icon: "🥩", color: "#b94a3b" },
  { id: "lac", nombre: "Lácteos y huevos", icon: "🥛", color: "#a8781b" },
  { id: "des", nombre: "Despensa", icon: "🍚", color: "#b05f28" },
  { id: "pan", nombre: "Panadería y snacks", icon: "🥖", color: "#8a6238" },
  { id: "lim", nombre: "Limpieza", icon: "🧼", color: "#2e6fa8" },
  { id: "ase", nombre: "Aseo personal", icon: "🪥", color: "#7352a8" },
  { id: "beb", nombre: "Bebidas", icon: "🥤", color: "#1e7f86" },
];

export const CATEGORIA_POR_ID = new Map(CATEGORIAS.map((c) => [c.id, c]));

function it(nombre: string, cat: string, icon: string): CatalogoItem {
  // slug estable: sin tildes (higiénico -> higienico) y separadores "-"
  const slug = nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return { id: slug, nombre, cat, icon };
}

/** Catálogo sembrado: lo que normalmente llevas del súper. */
export const CATALOGO_BASE: CatalogoItem[] = [
  // Frutas y verduras
  it("Plátanos", "fv", "🍌"),
  it("Manzanas", "fv", "🍎"),
  it("Tomates", "fv", "🍅"),
  it("Cebollas", "fv", "🧅"),
  it("Chiles", "fv", "🌶️"),
  it("Limones", "fv", "🍋"),
  it("Aguacate", "fv", "🥑"),
  it("Zanahorias", "fv", "🥕"),
  it("Papas", "fv", "🥔"),
  it("Lechuga", "fv", "🥬"),
  it("Ajo", "fv", "🧄"),
  // Carnes y proteínas
  it("Pollo", "car", "🍗"),
  it("Carne molida", "car", "🥩"),
  it("Chuletas", "car", "🍖"),
  it("Salchichas", "car", "🌭"),
  it("Chorizos", "car", "🥓"),
  it("Jamón", "car", "🍖"),
  it("Pescado", "car", "🐟"),
  it("Camarones", "car", "🦐"),
  it("Atún en lata", "car", "🥫"),
  // Lácteos y huevos
  it("Huevos", "lac", "🥚"),
  it("Leche", "lac", "🥛"),
  it("Yogurt", "lac", "🍶"),
  it("Queso", "lac", "🧀"),
  it("Mantequilla", "lac", "🧈"),
  it("Crema", "lac", "🍶"),
  // Despensa
  it("Arroz", "des", "🍚"),
  it("Frijoles", "des", "🫘"),
  it("Pastas", "des", "🍝"),
  it("Aceite", "des", "🫒"),
  it("Azúcar", "des", "🍯"),
  it("Sal", "des", "🧂"),
  it("Harina", "des", "🌾"),
  it("Café", "des", "☕"),
  it("Cereal", "des", "🥣"),
  it("Sopa en sobre", "des", "🍜"),
  it("Tomate en lata", "des", "🥫"),
  // Panadería y snacks
  it("Pan", "pan", "🍞"),
  it("Pan francés", "pan", "🥖"),
  it("Tortillas", "pan", "🫓"),
  it("Galletas", "pan", "🍪"),
  it("Papas fritas", "pan", "🍟"),
  it("Chocolate", "pan", "🍫"),
  it("Maní", "pan", "🥜"),
  // Limpieza
  it("Papel higiénico", "lim", "🧻"),
  it("Jabón de baño", "lim", "🧼"),
  it("Detergente", "lim", "🧴"),
  it("Jabón de ropa", "lim", "🧺"),
  it("Cloro", "lim", "🧪"),
  it("Bolsas de basura", "lim", "🗑️"),
  it("Esponja", "lim", "🧽"),
  // Aseo personal
  it("Pasta dental", "ase", "🪥"),
  it("Champú", "ase", "🚿"),
  it("Desodorante", "ase", "🧴"),
  it("Pañuelos", "ase", "🤧"),
  it("Navajas", "ase", "🪒"),
  // Bebidas
  it("Agua", "beb", "💧"),
  it("Refresco", "beb", "🥤"),
  it("Jugo", "beb", "🧃"),
  it("Cerveza", "beb", "🍺"),
];

/** Emojis sugeridos para ítems personalizados. */
export const ICONOS_PERSONALIZADOS = [
  "🛒", "🥬", "🍎", "🍅", "🥕", "🧅", "🥔", "🍋", "🥑", "🌽",
  "🍗", "🥩", "🍖", "🌭", "🥓", "🐟", "🥫", "🥚", "🥛", "🧀",
  "🧈", "🍶", "🍚", "🫘", "🍝", "🫒", "🍯", "🧂", "🌾", "☕",
  "🥣", "🍞", "🥖", "🫓", "🍪", "🍟", "🍫", "🥜", "🧻", "🧼",
  "🧴", "🧺", "🧪", "🗑️", "🧽", "🪥", "🚿", "🤧", "🪒", "💧",
  "🥤", "🧃", "🍺", "🍬", "🍦", "🥘", "🍽️", "🧊", "🐶", "🐱",
];
