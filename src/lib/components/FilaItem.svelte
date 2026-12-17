<script lang="ts">
  import type { ItemLista } from "#lib/super/logic";

  let {
    item,
    onToggle,
    onMenos,
    onMas,
    onQuitar,
  }: {
    item: ItemLista;
    onToggle: (id: string) => void;
    onMenos: (id: string) => void;
    onMas: (id: string) => void;
    onQuitar: (id: string) => void;
  } = $props();
</script>

<div class="fila" class:comprado={item.comprado}>
  <button
    class="check"
    class:marcado={item.comprado}
    aria-label={item.comprado ? "Desmarcar" : "Marcar como comprado"}
    onclick={() => onToggle(item.id)}
  >{item.comprado ? "✓" : ""}</button>

  <span class="icono">{item.icon}</span>

  <button type="button" class="grow datos" onclick={() => onToggle(item.id)}
          aria-label="Alternar {item.nombre}">
    <div class="nombre">{item.nombre}</div>
    <div class="meta small">×{item.cantidad}</div>
  </button>

  <div class="cant">
    <button aria-label="Quitar uno" onclick={() => onMenos(item.id)}>−</button>
    <span class="mono">{item.cantidad}</span>
    <button aria-label="Agregar uno" onclick={() => onMas(item.id)}>+</button>
  </div>

  <button class="borrar" aria-label="Quitar de la lista" onclick={() => onQuitar(item.id)}>✕</button>
</div>

<style>
  .fila {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid var(--line);
    min-height: 60px;
  }
  .fila:last-child { border-bottom: none; }
  .fila.comprado { background: rgba(29, 42, 34, 0.035); }

  .check {
    width: 40px; height: 40px; min-height: 40px;
    border-radius: 13px;
    padding: 0;
    font-size: 1rem; font-weight: 800; line-height: 1;
    color: transparent;
    background: var(--surface);
    border: 2px solid var(--line-hover);
    flex-shrink: 0;
    transition: border-color 0.2s, background 0.2s, color 0.2s, box-shadow 0.12s;
  }
  .check:hover { border-color: var(--brand); background: var(--surface-hover); }
  .check.marcado {
    background: var(--brand);
    border-color: var(--brand);
    color: var(--brand-ink);
    box-shadow: 0 2px 0 var(--brand-deep);
  }

  .icono { font-size: 1.5rem; width: 1.9rem; text-align: center; flex-shrink: 0; }

  .datos {
    cursor: pointer; padding: 0.15rem 0;
    border: none; background: transparent; color: var(--ink);
    text-align: left; font: inherit; font-weight: 600; min-height: 0;
  }
  .nombre { font-weight: 600; color: var(--ink); }
  .meta { color: var(--ink-soft); font-size: 0.78rem; }

  .comprado .nombre { color: var(--muted); text-decoration: line-through; text-decoration-thickness: 1.5px; }
  .comprado .meta { color: var(--muted); }
  .comprado .icono { opacity: 0.55; }

  .cant { display: flex; align-items: center; gap: 0.15rem; flex-shrink: 0; }
  .cant button {
    min-height: 36px; min-width: 36px; padding: 0 0.4rem; font-size: 1.05rem; font-weight: 700;
    border-radius: 11px;
    background: var(--bg-soft);
    border-color: transparent;
    color: var(--ink);
    box-shadow: none;
  }
  .cant button:hover { background: var(--surface-hover); border-color: var(--line); }
  .mono { font-family: var(--sans); font-weight: 700; min-width: 1.4rem; text-align: center; font-size: 0.9rem; color: var(--ink); }
  .borrar {
    min-height: 36px; min-width: 36px; padding: 0 0.45rem;
    color: var(--muted); flex-shrink: 0; border-radius: 11px;
    border-color: transparent; background: transparent; box-shadow: none;
  }
  .borrar:hover { color: var(--danger); background: var(--danger-soft); border-color: transparent; }
</style>
