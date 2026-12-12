// Lógica pura de SúperLista (sin estado global): fácil de probar con vitest.

import { CATEGORIA_POR_ID, type CatalogoItem } from "./data";

export interface ItemLista {
  id: string;
  nombre: string;
  cat: string;
  icon: string;
  cantidad: number;
  comprado: boolean;
}

/** Agrega un ítem a la lista; si ya está, suma cantidad. Devuelve lista nueva. */
export function agregar(
  lista: ItemLista[],
  item: CatalogoItem,
  cantidad = 1,
): ItemLista[] {
  const existente = lista.find((x) => x.id === item.id);
  if (existente) {
    return lista.map((x) =>
      x.id === item.id
        ? { ...x, cantidad: Math.min(99, x.cantidad + Math.max(1, cantidad)), comprado: false }
        : x,
    );
  }
  return [
    ...lista,
    {
      id: item.id,
      nombre: item.nombre,
      cat: item.cat,
      icon: item.icon,
      cantidad: Math.min(99, Math.max(1, cantidad)),
      comprado: false,
    },
  ];
}

export function quitar(lista: ItemLista[], id: string): ItemLista[] {
  return lista.filter((x) => x.id !== id);
}

export function alternarComprado(lista: ItemLista[], id: string): ItemLista[] {
  return lista.map((x) => (x.id === id ? { ...x, comprado: !x.comprado } : x));
}

export function cambiarCantidad(lista: ItemLista[], id: string, delta: number): ItemLista[] {
  return lista.map((x) =>
    x.id === id
      ? { ...x, cantidad: Math.min(99, Math.max(1, x.cantidad + delta)) }
      : x,
  );
}

export function limpiarComprados(lista: ItemLista[]): { lista: ItemLista[]; removidos: number } {
  const restante = lista.filter((x) => !x.comprado);
  return { lista: restante, removidos: lista.length - restante.length };
}

export function desmarcarTodo(lista: ItemLista[]): ItemLista[] {
  return lista.map((x) => ({ ...x, comprado: false }));
}

export interface Grupo {
  catId: string;
  nombre: string;
  icon: string;
  color: string;
  items: ItemLista[]; // pendientes primero (orden de inserción), luego comprados
}

/** Agrupa por categoría; ordena pendientes antes que comprados dentro de cada grupo. */
export function agrupar(lista: ItemLista[]): Grupo[] {
  const mapa = new Map<string, ItemLista[]>();
  for (const item of lista) {
    const arr = mapa.get(item.cat) ?? [];
    arr.push(item);
    mapa.set(item.cat, arr);
  }
  const grupos: Grupo[] = [];
  for (const [catId, items] of mapa) {
    const cat = CATEGORIA_POR_ID.get(catId);
    const pendientes = items.filter((x) => !x.comprado);
    const comprados = items.filter((x) => x.comprado);
    grupos.push({
      catId,
      nombre: cat?.nombre ?? catId,
      icon: cat?.icon ?? "🛒",
      color: cat?.color ?? "#8b949e",
      items: [...pendientes, ...comprados],
    });
  }
  return grupos;
}

export function filtrar(lista: ItemLista[], consulta: string): ItemLista[] {
  const q = consulta.trim().toLowerCase();
  if (!q) return lista;
  return lista.filter((x) => x.nombre.toLowerCase().includes(q));
}

export function buscarCatalogo(
  catalogo: CatalogoItem[],
  consulta: string,
  cat: string | null,
): CatalogoItem[] {
  const q = consulta.trim().toLowerCase();
  return catalogo.filter(
    (x) => (!cat || x.cat === cat) && (!q || x.nombre.toLowerCase().includes(q)),
  );
}

export function estaEnLista(lista: ItemLista[], id: string): number {
  const x = lista.find((i) => i.id === id);
  return x ? x.cantidad : 0;
}

/** Crea un ítem personalizado validado. Lanza Error con mensaje en español. */
export function crearPersonalizado(
  nombre: string,
  cat: string,
  icon: string,
  catalogo: CatalogoItem[],
): CatalogoItem {
  const limpio = nombre.trim();
  if (!limpio) throw new Error("Escribe el nombre del producto");
  if (limpio.length > 40) throw new Error("El nombre es demasiado largo (máx. 40)");
  if (!CATEGORIA_POR_ID.has(cat)) throw new Error("Elige una categoría");
  if (!icon || [...icon].length > 3) throw new Error("Elige un ícono");
  const base = limpio.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  let id = base;
  let n = 2;
  while (catalogo.some((x) => x.id === id)) id = `${base}-${n++}`;
  return { id, nombre: limpio, cat, icon };
}
