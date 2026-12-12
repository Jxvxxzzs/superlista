import { describe, expect, it } from "vitest";
import {
  agregar, alternarComprado, agrupar, buscarCatalogo, cambiarCantidad,
  crearPersonalizado, desmarcarTodo, estaEnLista, filtrar, limpiarComprados, quitar,
} from "../src/lib/super/logic";
import { CATALOGO_BASE, CATEGORIA_POR_ID, ICONOS_PERSONALIZADOS } from "../src/lib/super/data";
import type { ItemLista } from "../src/lib/super/logic";

const huevos = CATALOGO_BASE.find((x) => x.id === "huevos")!;
const leche = CATALOGO_BASE.find((x) => x.id === "leche")!;
const pollo = CATALOGO_BASE.find((x) => x.id === "pollo")!;
const papel = CATALOGO_BASE.find((x) => x.id === "papel-higienico")!;

describe("catálogo sembrado", () => {
  it("contiene todos los pedidos por el usuario", () => {
    const nombres = CATALOGO_BASE.map((x) => x.nombre.toLowerCase());
    for (const pedido of [
      "huevos", "leche", "pollo", "carne molida", "pastas", "aceite", "cereal",
      "galletas", "chorizos", "atún en lata", "yogurt", "arroz", "papel higiénico",
    ]) {
      expect(nombres).toContain(pedido);
    }
  });
  it("todos los ítems tienen categoría válida e ícono", () => {
    for (const x of CATALOGO_BASE) {
      expect(CATEGORIA_POR_ID.has(x.cat)).toBe(true);
      expect(x.icon.length).toBeGreaterThan(0);
      expect(x.nombre.length).toBeGreaterThan(0);
    }
  });
  it("ids únicos", () => {
    const ids = CATALOGO_BASE.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

function item(nombre: string, extra: Partial<ItemLista> = {}): ItemLista {
  return { id: nombre, nombre, cat: "des", icon: "🛒", cantidad: 1, comprado: false, ...extra };
}

describe("operaciones de lista", () => {
  it("agrega y suma cantidades de existentes", () => {
    let l: ItemLista[] = [];
    l = agregar(l, leche);
    l = agregar(l, huevos);
    l = agregar(l, leche, 2);
    expect(l).toHaveLength(2);
    expect(l.find((x) => x.id === "leche")!.cantidad).toBe(3);
  });
  it("re-agregar desmarca comprado", () => {
    let l = agregar([], leche);
    l = alternarComprado(l, "leche");
    l = agregar(l, leche);
    expect(l.find((x) => x.id === "leche")!.comprado).toBe(false);
  });
  it("cantidad acotada 1..99", () => {
    let l = agregar([], leche, 1);
    l = cambiarCantidad(l, "leche", 200);
    expect(l[0].cantidad).toBe(99);
    l = cambiarCantidad(l, "leche", -500);
    expect(l[0].cantidad).toBe(1);
  });
  it("toggle, quitar y desmarcar", () => {
    let l = agregar(agregar([], leche), huevos);
    l = alternarComprado(l, "leche");
    expect(l.find((x) => x.id === "leche")!.comprado).toBe(true);
    l = desmarcarTodo(l);
    expect(l.every((x) => !x.comprado)).toBe(true);
    l = quitar(l, "leche");
    expect(l).toHaveLength(1);
  });
  it("limpiar comprados", () => {
    let l = agregar(agregar([], leche), huevos);
    l = alternarComprado(l, "leche");
    const r = limpiarComprados(l);
    expect(r.removidos).toBe(1);
    expect(r.lista.map((x) => x.id)).toEqual(["huevos"]);
  });
  it("agregar respeta cantidad inicial positiva", () => {
    const l = agregar([], leche, 0);
    expect(l[0].cantidad).toBe(1);
  });
});

describe("agrupar", () => {
  it("agrupa por categoría con pendientes antes que comprados", () => {
    let l: ItemLista[] = [];
    l = agregar(l, pollo); // car
    l = agregar(l, leche); // lac
    l = agregar(l, papel); // lim
    l = agregar(l, huevos); // lac
    l = alternarComprado(l, "leche");
    const g = agrupar(l);
    expect(g.map((x) => x.catId)).toEqual(["car", "lac", "lim"]);
    const lac = g.find((x) => x.catId === "lac")!;
    expect(lac.items.map((x) => x.id)).toEqual(["huevos", "leche"]);
    expect(lac.items.map((x) => x.comprado)).toEqual([false, true]);
    expect(lac.color).toMatch(/^#/);
  });
  it("lista vacía -> sin grupos", () => {
    expect(agrupar([])).toEqual([]);
  });
});

describe("filtrar y buscar", () => {
  const l = [item("Leche entera"), item("Pan"), item("Papel higiénico")];
  it("filtra lista sin distinguir mayúsculas", () => {
    expect(filtrar(l, "pa").map((x) => x.nombre)).toEqual(["Pan", "Papel higiénico"]);
    expect(filtrar(l, "")).toHaveLength(3);
  });
  it("busca en catálogo por nombre y categoría", () => {
    const r = buscarCatalogo(CATALOGO_BASE, "leche", "lac");
    expect(r.map((x) => x.nombre)).toContain("Leche");
    expect(buscarCatalogo(CATALOGO_BASE, "leche", "car")).toEqual([]);
    expect(buscarCatalogo(CATALOGO_BASE, "", null)).toHaveLength(CATALOGO_BASE.length);
  });
  it("estaEnLista", () => {
    const l2 = agregar([], leche, 2);
    expect(estaEnLista(l2, "leche")).toBe(2);
    expect(estaEnLista([], "leche")).toBe(0);
  });
});

describe("ítem personalizado", () => {
  it("crea con id único y valida", () => {
    const p = crearPersonalizado("Camarones limpios", "car", "🦐", CATALOGO_BASE);
    expect(p.nombre).toBe("Camarones limpios");
    expect(p.cat).toBe("car");
    expect(p.icon).toBe("🦐");
    expect(() => crearPersonalizado("   ", "car", "🦐", [])).toThrow("nombre");
    expect(() => crearPersonalizado("x", "no-existe", "🦐", [])).toThrow("categoría");
    expect(() => crearPersonalizado("x", "car", "emoji-largo", [])).toThrow("ícono");
    expect(() => crearPersonalizado("x".repeat(41), "car", "🦐", [])).toThrow("demasiado largo");
  });
  it("no colisiona con ids existentes", () => {
    const p = crearPersonalizado("Pollo", "car", "🍗", CATALOGO_BASE);
    expect(p.id).not.toBe("pollo");
    expect(p.id.startsWith("pollo-")).toBe(true);
  });
  it("conjunto de íconos sugeridos no vacío y sin repetir", () => {
    const { ICONOS_PERSONALIZADOS: I } = { ICONOS_PERSONALIZADOS };
    expect(I.length).toBeGreaterThan(40);
    expect(new Set(I).size).toBe(I.length);
  });
});
