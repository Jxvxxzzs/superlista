// Estado global + persistencia en localStorage (debounced, sin bloquear UI).

import { CATALOGO_BASE, type CatalogoItem } from "./data";
import type { ItemLista } from "./logic";

const CLAVE = "superlista:v1";

interface Persistencia {
  lista: ItemLista[];
  personalizados: CatalogoItem[];
}

function cargar(): Persistencia {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Persistencia>;
      if (Array.isArray(p.lista) && Array.isArray(p.personalizados)) {
        return {
          lista: p.lista.filter((x) => x && typeof x.id === "string"),
          personalizados: p.personalizados.filter((x) => x && typeof x.id === "string"),
        };
      }
    }
  } catch {
    // almacenamiento corrupto: empezar limpio
  }
  return { lista: [], personalizados: [] };
}

export const app = $state({
  lista: [] as ItemLista[],
  personalizados: [] as CatalogoItem[],
  cargado: false,
});

let temporizador: ReturnType<typeof setTimeout> | null = null;

function guardar() {
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    try {
      const p: Persistencia = { lista: app.lista, personalizados: app.personalizados };
      localStorage.setItem(CLAVE, JSON.stringify(p));
    } catch {
      // modo privado / cuota llena: la app sigue funcionando en memoria
    }
  }, 250);
}

export function iniciar() {
  if (app.cargado) return;
  const p = cargar();
  app.lista = p.lista;
  app.personalizados = p.personalizados;
  app.cargado = true;
}

export function catalogoTotal(): CatalogoItem[] {
  return [...CATALOGO_BASE, ...app.personalizados];
}

export function agregarPersonalizadoAlCatalogo(item: CatalogoItem): void {
  if (!app.personalizados.some((x) => x.id === item.id)) {
    app.personalizados.push(item);
    guardar();
  }
}

export function quitarPersonalizado(id: string): void {
  const i = app.personalizados.findIndex((x) => x.id === id);
  if (i >= 0) {
    app.personalizados.splice(i, 1);
    guardar();
  }
}

export function esPersonalizado(id: string): boolean {
  return id.startsWith("u") && !!app.personalizados.some((x) => x.id === id);
}
