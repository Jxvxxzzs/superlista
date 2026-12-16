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
  // al pausar/cerrar la app se escribe inmediatamente.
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
  <header class="bar">
    <div class="spread">
      <div class="brand">
        <span class="logo">🛒</span>
        <h1>SúperLista</h1>
      </div>
      <span class="badge ok" aria-label="Pendientes">{pendientes}{fmtPend(pendientes)}</span>
    </div>

    {#if pestana === "lista"}
      <div class="search-wrap">
        <input
          type="search"
          placeholder="Buscar en la lista…"
          bind:value={buscarLista}
          aria-label="Buscar en la lista"
          autocomplete="off"
        />
      </div>
      <div class="row acciones">
        {#if comprados > 0}
          <button class="ghost small" onclick={() => (app.lista = limpiarComprados(app.lista).lista)}>
            🧹 Comprados ({comprados})
          </button>
        {/if}
        {#if app.lista.some((x) => x.comprado)}
          <button class="ghost small" onclick={() => (app.lista = desmarcarTodo(app.lista))}>↩ Desmarcar todo</button>
        {/if}
      </div>
    {:else}
      <div class="search-wrap">
        <input
          type="search"
          placeholder="Buscar producto…"
          bind:value={buscarCat}
          aria-label="Buscar producto en el catálogo"
          autocomplete="off"
        />
      </div>
      <div class="chips-wrap">
        <button class="chip pill" class:sel={filtroCat === null} onclick={() => (filtroCat = null)}>Todas</button>
        {#each CATEGORIAS as c (c.id)}
          <button class="chip pill" class:sel={filtroCat === c.id} onclick={() => (filtroCat = filtroCat === c.id ? null : c.id)} style="--cat-color: {c.color};">
            {c.icon} {c.nombre}
          </button>
        {/each}
      </div>
    {/if}
  </header>

  <main class="contenido">
    {#if pestana === "lista"}
      {#if app.lista.length === 0}
        <div class="vacio">
          <div class="grande">🛍️</div>
          <p>Tu lista está vacía.</p>
          <p class="small">Abre <b>Catálogo</b> y toca los productos que necesitas.</p>
        </div>
      {:else if grupos.length === 0}
        <div class="centro">
          <p>No hay coincidencias para “{buscarLista}”.</p>
        </div>
      {:else}
        {#each grupos as g (g.catId)}
          <section class="grupo">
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
      {#if catalogoFiltrado.length === 0}
        <div class="centro">
          <p>Sin resultados.</p>
        </div>
      {:else}
        <div class="card catgrid">
          {#each catalogoFiltrado as item (item.id)}
            {@const enLista = estaEnLista(app.lista, item.id)}
            <button class="cat-item" class:en={enLista > 0} onclick={() => agregarItem(item)} aria-label="Agregar {item.nombre}">
              <span class="ico">{item.icon}</span>
              <div class="info">
                <div class="nombre">{item.nombre}</div>
                <div class="cat">
                  {CATEGORIAS.find((c) => c.id === item.cat)?.nombre ?? item.cat}
                </div>
              </div>
              {#if enLista > 0}
                <span class="badge ok">×{enLista}</span>
              {:else}
                <span class="add">+</span>
              {/if}
            </button>
          {/each}
        </div>
      {/if}
    {/if}
  </main>

  <nav class="bottom-nav" aria-label="Secciones">
    <button class:activo={pestana === "lista"} onclick={() => (pestana = "lista")} aria-pressed={pestana === "lista"}>
      <span class="ico">📝</span>
      <span class="lbl">Lista{fmtPend(pendientes)}</span>
    </button>
    <button class:activo={pestana === "catalogo"} onclick={() => (pestana = "catalogo")} aria-pressed={pestana === "catalogo"}>
      <span class="ico">🗂️</span>
      <span class="lbl">Catálogo</span>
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
      <input type="checkbox" bind:checked={pGuardar} style="width:auto; min-height:20px;" />
      Guardar en el catálogo para la próxima
    </label>
    {#if pError}<div class="error-box mt">{pError}</div>{/if}
    <div class="row mt acciones">
      <button class="ghost grow" onclick={cerrarDialogo}>Cancelar</button>
      <button class="primary grow" onclick={guardarPersonalizado}>Agregar</button>
    </div>
  </div>
</dialog>

<style>
  :global(body) { user-select: none; }

  .app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    padding-bottom: calc(86px + env(safe-area-inset-bottom));
  }

  /* Header */
  .bar {
    position: sticky;
    top: 0;
    z-index: 5;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
    padding: 1rem 1rem 0.75rem;
    backdrop-filter: blur(6px);
  }
  .brand { display: flex; align-items: center; gap: 0.6rem; }
  .logo { font-size: 1.5rem; }
  .bar h1 { font-size: 1.1rem; }

  .search-wrap { margin: 0.75rem 1rem 0.5rem; }
  .acciones { margin: 0 1rem 0.5rem; gap: 0.5rem; flex-wrap: wrap; }
  .acciones button { min-height: 38px; font-size: 0.82rem; padding: 0.35rem 0.7rem; }

  .chips-wrap { margin: 0.5rem 1rem 0.75rem; overflow-x: auto; display: flex; gap: 0.5rem; scrollbar-width: none; }
  .chips-wrap .chip { white-space: nowrap; flex-shrink: 0; }
  .chips-wrap .chip.pill[style] { border-color: transparent; background: var(--bg2); }
  .chips-wrap .chip.pill.sel[style] { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); }

  /* Main */
  .contenido { flex: 1; padding: 0 1rem 1rem; }
  .grupo { margin-top: 1rem; }
  .cab {
    display: flex; align-items: center; gap: 0.45rem;
    font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em;
    margin: 0 0 0.55rem; padding-left: 0.15rem;
  }
  .lista { padding: 0.15rem 0.35rem; }

  .vacio, .centro { text-align: center; padding: 3rem 1rem; color: var(--ink-soft); }
  .vacio .grande { font-size: 3rem; margin: 0 0 0.75rem; }
  .centro p { margin: 0.5rem 0; }

  /* Catálogo */
  .catgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.75rem; padding: 0.15rem 0.35rem; }
  .cat-item {
    display: flex; flex-direction: column; align-items: center; gap: 0.45rem;
    background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
    padding: 0.75rem 0.5rem; min-height: 110px; cursor: pointer;
    transition: border-color 0.15s, background 0.15s, transform 0.06s;
  }
  .cat-item:hover { border-color: var(--line-hover); background: var(--surface-hover); }
  .cat-item:active { transform: scale(0.97); }
  .cat-item.en { border-color: var(--brand); background: var(--brand-soft); }
  .ico { font-size: 1.9rem; line-height: 1; }
  .info { width: 100%; text-align: center; display: flex; flex-direction: column; gap: 0.2rem; }
  .info .nombre { font-weight: 600; font-size: 0.9rem; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .info .cat { font-size: 0.7rem; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.04em; }
  .add { width: 28px; height: 28px; border-radius: 50%; background: var(--brand); color: #fff; font-weight: 700; font-size: 1.1rem; line-height: 1; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(79, 143, 247, 0.45); }
  .en .add { display: none; }

  /* Bottom navigation */
  .bottom-nav {
    position: fixed;
    left: 0; right: 0; bottom: 0;
    display: flex;
    background: var(--bg2);
    border-top: 1px solid var(--line);
    padding-bottom: env(safe-area-inset-bottom);
    z-index: 6;
    box-shadow: var(--shadow-sm);
  }
  .bottom-nav button {
    flex: 1;
    border: none;
    background: transparent;
    border-radius: 0;
    padding: 0;
    min-height: 56px;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 0.25rem;
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 600;
    transition: color 0.2s;
  }
  .bottom-nav button .ico { font-size: 1.35rem; line-height: 1; }
  .bottom-nav button.activo { color: var(--brand); }

  /* FAB */
  .fab {
    position: fixed;
    right: 1rem;
    bottom: calc(76px + env(safe-area-inset-bottom));
    width: 56px; height: 56px; min-height: 56px;
    border-radius: 50%;
    padding: 0;
    font-size: 1.7rem; line-height: 1;
    background: var(--brand);
    border-color: var(--brand);
    color: #fff;
    z-index: 6;
    box-shadow: 0 6px 18px rgba(79, 143, 247, 0.45);
  }
  .fab:active { transform: scale(0.94); }

  /* Diálogo */
  .iconos { display: grid; grid-template-columns: repeat(8, 1fr); gap: 0.3rem; max-height: 10rem; overflow-y: auto; }
  .ic { min-height: 40px; padding: 0.2rem 0; font-size: 1.15rem; border-radius: 10px; }
  .ic.sel { border-color: var(--brand); background: var(--brand-soft); }
  .mt { margin-top: 0.75rem; }
  .lbl { font-size: 0.8rem; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.05em; }
  .acciones { gap: 0.6rem; }
  .acciones button.grow { flex: 1; }
</style>