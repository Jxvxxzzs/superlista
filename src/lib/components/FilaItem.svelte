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
    <div class="meta small muted">×{item.cantidad}</div>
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
    padding: 0.55rem 0.85rem;
    border-bottom: 1px solid var(--line);
    min-height: 58px;
  }
  .fila:last-child { border-bottom: none; }
  .fila.comprado { background: rgba(0, 0, 0, 0.15); }

  .check {
    width: 40px; height: 40px; min-height: 40px;
    border-radius: 50%;
    padding: 0;
    font-size: 1rem; line-height: 1;
    color: transparent;
    border: 2px solid var(--line);
    flex-shrink: 0;
    transition: border-color 0.2s, background 0.2s, color 0.2s;
  }
  .check.marcado { background: var(--ok); border-color: var(--ok); color: #fff; }

  .icono { font-size: 1.5rem; width: 1.9rem; text-align: center; flex-shrink: 0; }

  .datos {
    cursor: pointer; padding: 0.15rem 0;
    border: none; background: transparent; color: var(--ink);
    text-align: left; font: inherit; min-height: 0;
  }
  .nombre { font-weight: 600; color: var(--ink); }
  .meta { color: var(--ink-soft); }

  .comprado .nombre { color: var(--muted); }
  .comprado .meta { color: rgba(107, 122, 137, 0.7); }
  .comprado .icono { opacity: 0.5; }

  .cant { display: flex; align-items: center; gap: 0.1rem; flex-shrink: 0; }
  .cant button {
    min-height: 36px; min-width: 36px; padding: 0 0.5rem; font-size: 1rem;
    border-radius: 10px;
  }
  .mono { font-family: ui-monospace, "Cascadia Code", Consolas, monospace; min-width: 1.35rem; text-align: center; font-size: 0.9rem; color: var(--ink-soft); }
  .borrar { min-height: 36px; min-width: 36px; padding: 0 0.45rem; color: var(--muted); flex-shrink: 0; border-radius: 10px; }
  .borrar:active { color: var(--danger); }
</style>