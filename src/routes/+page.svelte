<script lang="ts">
  import FilaItem from "#lib/components/FilaItem.svelte";
  import { CATALOGO_BASE, CATEGORIAS, ICONOS_PERSONALIZADOS, type CatalogoItem } from "#lib/super/data";
  import {
    agrupar, agregar, alternarComprado, buscarCatalogo, cambiarCantidad,
    crearPersonalizado, desmarcarTodo, estaEnLista, filtrar, limpiarComprados, quitar,
  } from "#lib/super/logic";

  import { agregarPersonalizadoAlCatalogo, app, catalogoTotal, guardarAhora, iniciar, programarGuardado } from "#lib/super/store.svelte";

  type Pestana = "lista" | "catalogo";
  let pestana = $state<Pestana>("lista");
  let buscarLista = $state("");
  let buscarCat = $state("");
  let filtroCat = $state<string | null>(null);

  // diálogo de ítem personalizado
  let dlgAbierto = $state(false);
  let pNombre = $state("");
  let pCat = $state("des");
  let pIcon = $state("🛒");
  let pGuardar = $state(true);
  let pError = $state("");
  let dlgEl = $state<HTMLDialogElement | null>(null);

  $effect(() => { iniciar(); });

  // Persistencia: cualquier cambio en lista o personalizados programa guardado;
  // al pausar/cerrar la app se escribe inmediatamente (C1/C2 de la auditoría).
  $effect(() => {
    void app.lista;
    void app.personalizados;
    programarGuardado();
  });
  $effect(() => {
    const ocultar = () => {
      if (document.visibilityState === "hidden") guardarAhora();
    };
    document.addEventListener("visibilitychange", ocultar);
    window.addEventListener("pagehide", guardarAhora);
    return () => {
      document.removeEventListener("visibilitychange", ocultar);
      window.removeEventListener("pagehide", guardarAhora);
    };
  });

  const filtrada = $derived(filtrar(app.lista, buscarLista));
  const grupos = $derived(agrupar(filtrada));
  const pendientes = $derived(app.lista.filter((x) => !x.comprado).length);
  const comprados = $derived(app.lista.length - pendientes);

  const catalogoFiltrado = $derived(
    buscarCatalogo(catalogoTotal(), buscarCat, filtroCat),
  );

  function fmtPend(n: number): string {
    return n > 0 ? ` (${n})` : "";
  }

  function agregarItem(item: CatalogoItem) {
    app.lista = agregar(app.lista, item);
  }

  function abrirDialogo() {
    pNombre = ""; pCat = "des"; pIcon = "🛒"; pGuardar = true; pError = "";
    dlgEl?.showModal();
  }

  function cerrarDialogo() {
    dlgEl?.close();
  }

  function guardarPersonalizado() {
    try {
      // incluye los ids ya en la lista para evitar colisiones de personalizados
      const ids = [...catalogoTotal(), ...app.lista.map((x) => ({ id: x.id, nombre: x.nombre, cat: x.cat, icon: x.icon }))];
      const item = crearPersonalizado(pNombre, pCat, pIcon, ids);
      if (pGuardar) agregarPersonalizadoAlCatalogo(item);
      agregarItem(item);
      cerrarDialogo();
    } catch (e) {
      pError = e instanceof Error ? e.message : String(e);
    }
  }
</script>

<div class="app">
  <header>
    <div class="spread">
      <h1>🛒 SúperLista</h1>
      <span class="chip ok" aria-label="Pendientes">{pendientes} pendientes</span>
    </div>
    {#if pestana === "lista"}
      <input
        type="search"
        placeholder="Buscar en la lista…"
        bind:value={buscarLista}
        aria-label="Buscar en la lista"
      />
      <div class="row acciones">
        {#if comprados > 0}
          <button class="small" onclick={() => (app.lista = limpiarComprados(app.lista).lista)}>
            🧹 Comprados ({comprados})
          </button>
        {/if}
        {#if app.lista.some((x) => x.comprado)}
          <button class="small" onclick={() => (app.lista = desmarcarTodo(app.lista))}>↩ Desmarcar</button>
        {/if}
      </div>
    {/if}
  </header>

  <main>
    {#if pestana === "lista"}
      {#if app.lista.length === 0}
        <div class="vacio">
          <p class="grande">🛍️</p>
          <p>Tu lista está vacía.</p>
          <p class="small muted">Ve a <b>Catálogo</b> y toca los productos que necesitas.</p>
        </div>
      {:else if grupos.length === 0}
        <p class="muted centro">Nada coincide con “{buscarLista}”.</p>
      {:else}
        {#each grupos as g (g.catId)}
          <section>
            <h2 class="cab" style="color: {g.color}">{g.icon} {g.nombre}</h2>
            <div class="card lista">
              {#each g.items as item (item.id)}
                <FilaItem
                  {item}
                  onToggle={(id) => (app.lista = alternarComprado(app.lista, id))}
                  onMenos={(id) => (app.lista = cambiarCantidad(app.lista, id, -1))}
                  onMas={(id) => (app.lista = cambiarCantidad(app.lista, id, 1))}
                  onQuitar={(id) => (app.lista = quitar(app.lista, id))}
                />
              {/each}
            </div>
          </section>
        {/each}
      {/if}
    {:else}
      <input
        type="search"
        placeholder="Buscar producto…"
        bind:value={buscarCat}
        aria-label="Buscar producto en el catálogo"
      />
      <div class="row chips">
        <button class="chip" class:sel={filtroCat === null} onclick={() => (filtroCat = null)}>Todas</button>
        {#each CATEGORIAS as c (c.id)}
          <button class="chip" class:sel={filtroCat === c.id} onclick={() => (filtroCat = filtroCat === c.id ? null : c.id)}>
            {c.icon} {c.nombre}
          </button>
        {/each}
      </div>

      {#if catalogoFiltrado.length === 0}
        <p class="muted centro">Sin resultados.</p>
      {:else}
        <div class="card lista">
          {#each catalogoFiltrado as item (item.id)}
            {@const enLista = estaEnLista(app.lista, item.id)}
            <div class="fila-cat">
              <span class="icono">{item.icon}</span>
              <button type="button" class="grow datos" onclick={() => agregarItem(item)}
                      aria-label="Agregar {item.nombre} a la lista">
                <div class="nombre">{item.nombre}</div>
                <div class="small muted">
                  {CATEGORIAS.find((c) => c.id === item.cat)?.nombre ?? item.cat}
                </div>
              </button>
              {#if enLista > 0}
                <span class="chip ok" title="Ya está en tu lista">×{enLista}</span>
              {/if}
              <button class="agregar" aria-label="Agregar {item.nombre} a la lista" onclick={() => agregarItem(item)}>+</button>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </main>

  <nav class="tabs" aria-label="Secciones">
    <button class:sel={pestana === "lista"} onclick={() => (pestana = "lista")}>
      📝 Lista {fmtPend(pendientes)}
    </button>
    <button class:sel={pestana === "catalogo"} onclick={() => (pestana = "catalogo")}>
      🗂️ Catálogo
    </button>
  </nav>

  <button class="fab" aria-label="Agregar producto personalizado" onclick={abrirDialogo}>＋</button>
</div>

<dialog bind:this={dlgEl}
  oncancel={(e) => { e.preventDefault(); cerrarDialogo(); }}>
  <div class="dlg-body">
    <h2>Producto personalizado</h2>
    <label for="p-nombre">Nombre</label>
    <input id="p-nombre" bind:value={pNombre} maxlength="40" placeholder="Ej. Pan dulce" />
    <label for="p-cat" class="mt">Categoría</label>
    <select id="p-cat" bind:value={pCat}>
      {#each CATEGORIAS as c (c.id)}<option value={c.id}>{c.icon} {c.nombre}</option>{/each}
    </select>
    <span class="lbl mt">Ícono</span>
    <div class="iconos">
      {#each ICONOS_PERSONALIZADOS as ic (ic)}
        <button class="ic" class:sel={pIcon === ic} onclick={() => (pIcon = ic)} aria-label="Ícono {ic}">{ic}</button>
      {/each}
    </div>
    <label class="row mt small">
      <input type="checkbox" bind:checked={pGuardar} style="width:auto" />
      Guardar en el catálogo para la próxima
    </label>
    {#if pError}<div class="error-box mt">{pError}</div>{/if}
    <div class="row mt">
      <button class="ghost grow" onclick={cerrarDialogo}>Cancelar</button>
      <button class="primary grow" onclick={guardarPersonalizado}>Agregar</button>
    </div>
  </div>
</dialog>

<style>
  .app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    padding-bottom: calc(70px + env(safe-area-inset-bottom));
  }
  header {
    position: sticky;
    top: 0;
    z-index: 5;
    background: var(--bg);
    padding: .8rem .9rem .5rem;
    border-bottom: 1px solid var(--line);
    display: grid;
    gap: .55rem;
  }
  h1 { font-size: 1.15rem; }
  .acciones { min-height: 0; }
  .acciones button { min-height: 36px; font-size: .82rem; }
  main { flex: 1; padding: .8rem .9rem; }
  .cab {
    font-size: .85rem;
    text-transform: uppercase;
    letter-spacing: .05em;
    margin: .9rem .2rem .35rem;
  }
  .lista { padding: .15rem .35rem; }
  .vacio { text-align: center; padding: 3rem 1rem; color: var(--muted); }
  .vacio .grande { font-size: 3rem; margin: 0; }
  .centro { text-align: center; padding: 2rem 1rem; }
  .chips { overflow-x: auto; padding-bottom: .2rem; flex-wrap: nowrap; }
  .chips .chip { white-space: nowrap; flex-shrink: 0; }
  .fila-cat {
    display: flex; align-items: center; gap: .55rem;
    padding: .5rem .5rem; border-bottom: 1px solid var(--line); min-height: 52px;
  }
  .fila-cat:last-child { border-bottom: none; }
  .datos {
    border: none; background: transparent; color: var(--ink);
    text-align: left; font: inherit; min-height: 0; cursor: pointer;
  }
  .agregar {
    width: 40px; height: 40px; min-height: 40px;
    border-radius: 50%; padding: 0;
    font-size: 1.25rem; line-height: 1;
    background: var(--brand); border-color: var(--brand); color: #fff;
    flex-shrink: 0;
  }
  .tabs {
    position: fixed;
    left: 0; right: 0; bottom: 0;
    display: flex;
    background: var(--bg2);
    border-top: 1px solid var(--line);
    padding-bottom: env(safe-area-inset-bottom);
    z-index: 6;
  }
  .tabs button {
    flex: 1;
    border: none;
    background: transparent;
    border-radius: 0;
    font-weight: 600;
    color: var(--muted);
    min-height: 56px;
  }
  .tabs button.sel { color: var(--brand); }
  .fab {
    position: fixed;
    right: 1rem;
    bottom: calc(72px + env(safe-area-inset-bottom));
    width: 56px; height: 56px; min-height: 56px;
    border-radius: 50%;
    padding: 0;
    font-size: 1.6rem;
    line-height: 1;
    background: var(--brand);
    border-color: var(--brand);
    color: #fff;
    z-index: 6;
    box-shadow: 0 4px 14px rgba(0, 0, 0, .4);
  }
  .iconos {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: .3rem;
    max-height: 9.5rem;
    overflow-y: auto;
  }
  .ic {
    min-height: 40px; padding: .2rem 0;
    font-size: 1.15rem;
    border-radius: 8px;
  }
  .ic.sel { border-color: var(--brand); background: rgba(79, 143, 247, .18); }
  .mt { margin-top: .7rem; }
  .lbl { font-size: .82rem; color: var(--muted); }
</style>
