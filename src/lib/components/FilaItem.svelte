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
    <div class="small muted">×{item.cantidad}</div>
  </button>

  <div class="cant">
    <button aria-label="Quitar uno" onclick={() => onMenos(item.id)}>−</button>
    <span class="mono">{item.cantidad}</span>
    <button aria-label="Agregar uno" onclick={() => onMas(item.id)}>+</button>
  </div>

  <button class="ghost borrar" aria-label="Quitar de la lista" onclick={() => onQuitar(item.id)}>✕</button>
</div>

<style>
  .fila {
    display: flex;
    align-items: center;
    gap: .55rem;
    padding: .45rem .7rem;
    border-bottom: 1px solid var(--line);
    min-height: 56px;
  }
  .fila:last-child { border-bottom: none; }
  .check {
    width: 36px; height: 36px; min-height: 36px;
    border-radius: 50%;
    padding: 0;
    font-size: .9rem;
    line-height: 1;
    color: transparent;
    flex-shrink: 0;
  }
  .check.marcado { background: var(--ok); border-color: var(--ok); color: #fff; }
  .icono { font-size: 1.35rem; width: 1.7rem; text-align: center; flex-shrink: 0; }
  .datos {
    cursor: pointer; padding: .25rem 0;
    border: none; background: transparent; color: var(--ink);
    text-align: left; font: inherit; min-height: 0;
  }
  .nombre { font-weight: 500; }
  .comprado .nombre { text-decoration: line-through; color: var(--muted); }
  .comprado .icono { opacity: .45; }
  .cant { display: flex; align-items: center; gap: .15rem; flex-shrink: 0; }
  .cant button { min-height: 38px; min-width: 38px; padding: 0 .5rem; font-size: 1rem; }
  .mono { font-family: var(--mono, monospace); min-width: 1.3rem; text-align: center; font-size: .9rem; }
  .borrar { min-height: 38px; min-width: 38px; padding: 0 .4rem; color: var(--muted); flex-shrink: 0; }
  .borrar:active { color: var(--danger); }
</style>
