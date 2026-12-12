// Estado global + persistencia en localStorage.
// - Escritura diferida (150 ms) para no bloquear la UI en rápidos toques.
// - "guardarAhora()" se engancha a visibilitychange/pagehide para que el
//   último cambio nunca se pierda al pausar o cerrar la app.

import { CATALOGO_BASE, type CatalogoItem } from "./data";
import type { ItemLista } from "./logic";

const CLAVE = "superlista:v1";

interface Persistencia {
  lista: ItemLista[];
  personalizados: CatalogoItem[];
}

function leer(): Persistencia {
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

function escribir() {
  try {
    const p: Persistencia = { lista: app.lista, personalizados: app.personalizados };
    localStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    // modo privado / cuota llena: la app sigue funcionando en memoria
  }
}

/** Programa el guardado diferido. No-op hasta que iniciar() haya cargado. */
export function programarGuardado(): void {
  if (!app.cargado) return;
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(escribir, 150);
}

/** Escritura inmediata (visibilidad oculta, cierre, pausa). */
export function guardarAhora(): void {
  if (!app.cargado) return;
  if (temporizador) {
    clearTimeout(temporizador);
    temporizador = null;
  }
  escribir();
}

export function iniciar(): void {
  if (app.cargado) return;
  const p = leer();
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
    programarGuardado();
  }
}

export function quitarPersonalizado(id: string): void {
  const i = app.personalizados.findIndex((x) => x.id === id);
  if (i >= 0) {
    app.personalizados.splice(i, 1);
    programarGuardado();
  }
}

export function esPersonalizado(id: string): boolean {
  return id.startsWith("u") && !!app.personalizados.some((x) => x.id === id);
}
