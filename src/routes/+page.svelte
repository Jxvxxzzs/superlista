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
      <span class="badge ok" aria-label="Pendientes">
        {pendientes} {pendientes === 1 ? "pendiente" : "pendientes"}
      </span>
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
        <button class="chip" class:sel={filtroCat === null} onclick={() => (filtroCat = null)}>Todas</button>
        {#each CATEGORIAS as c (c.id)}
          <button class="chip" class:sel={filtroCat === c.id} onclick={() => (filtroCat = filtroCat === c.id ? null : c.id)} style="--cat-color: {c.color};">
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
        <div class="catgrid">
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
    <label class="row check-row mt small">
      <input type="checkbox" bind:checked={pGuardar} />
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
    padding-bottom: calc(104px + env(safe-area-inset-bottom));
    background:
      radial-gradient(120% 60% at 50% -10%, #faf7ee 0%, rgba(250, 247, 238, 0) 60%),
      var(--bg);
  }

  /* Header */
  .bar {
    position: sticky;
    top: 0;
    z-index: 5;
    background: rgba(242, 238, 226, 0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid transparent;
    padding: 1rem 1rem 0.75rem;
  }
  .brand { display: flex; align-items: center; gap: 0.65rem; }
  .logo {
    width: 42px; height: 42px;
    display: grid; place-items: center;
    font-size: 1.35rem; line-height: 1;
    border-radius: 15px;
    background: var(--brand-soft);
    border: 1.5px solid rgba(33, 122, 79, 0.22);
  }
  .bar h1 { font-size: 1.32rem; }

  .search-wrap { margin: 0.8rem 0 0.55rem; }
  .search-wrap input {
    border-radius: 17px;
    box-shadow: var(--shadow-sm);
    background: var(--surface);
  }
  .acciones { gap: 0.5rem; flex-wrap: wrap; }
  .acciones button { min-height: 38px; font-size: 0.82rem; padding: 0.35rem 0.7rem; border-radius: 12px; }

  .chips-wrap { margin: 0.35rem 0 0.6rem; overflow-x: auto; display: flex; gap: 0.5rem; scrollbar-width: none; }
  .chips-wrap::-webkit-scrollbar { display: none; }
  .chips-wrap .chip { white-space: nowrap; flex-shrink: 0; }
  .chips-wrap .chip.sel { background: var(--cat-color, var(--brand)); border-color: var(--cat-color, var(--brand)); color: var(--brand-ink); }

  /* Main */
  .contenido { flex: 1; padding: 0.25rem 1rem 1rem; }
  .grupo { margin-top: 1.1rem; }
  .cab {
    display: flex; align-items: center; gap: 0.45rem;
    font-size: 1.02rem; letter-spacing: -0.01em;
    margin: 0 0 0.55rem; padding-left: 0.2rem;
  }
  .lista { padding: 0.2rem 0.4rem; }

  .vacio, .centro { text-align: center; padding: 3.2rem 1rem; color: var(--ink-soft); }
  .vacio .grande {
    width: 96px; height: 96px;
    margin: 0 auto 1rem;
    display: grid; place-items: center;
    font-size: 2.7rem; line-height: 1;
    border-radius: 30px;
    background: var(--surface);
    border: 1.5px solid var(--line);
    box-shadow: var(--shadow-sm);
  }
  .centro p { margin: 0.5rem 0; }

  /* Catálogo: tarjetas sueltas */
  .catgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.75rem; padding-top: 0.3rem; }
  .cat-item {
    display: flex; flex-direction: column; align-items: center; gap: 0.45rem;
    background: var(--surface); border: 1.5px solid var(--line); border-radius: 22px;
    padding: 0.85rem 0.5rem 0.75rem; min-height: 124px; cursor: pointer;
    box-shadow: var(--shadow-sm);
    transition: border-color 0.15s, background 0.15s, transform 0.08s, box-shadow 0.15s;
    font: inherit;
  }
  .cat-item:hover { border-color: var(--line-hover); transform: translateY(-2px); }
  .cat-item:active { transform: translateY(1px) scale(0.98); }
  .cat-item.en { border-color: var(--brand); background: var(--brand-soft); }
  .ico { font-size: 1.9rem; line-height: 1; }
  .info { width: 100%; text-align: center; display: flex; flex-direction: column; gap: 0.2rem; }
  .info .nombre { font-weight: 600; font-size: 0.9rem; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .info .cat { font-size: 0.66rem; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.06em; }
  .add {
    width: 30px; height: 30px; border-radius: 10px;
    background: var(--brand); color: var(--brand-ink);
    font-weight: 700; font-size: 1.15rem; line-height: 1;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 0 var(--brand-deep);
  }
  .en .add { display: none; }

  /* Dock inferior flotante */
  .bottom-nav {
    position: fixed;
    left: 14px; right: 14px;
    bottom: calc(14px + env(safe-area-inset-bottom));
    display: flex; gap: 6px;
    padding: 6px;
    background: var(--surface);
    border: 1.5px solid var(--line);
    border-radius: 24px;
    box-shadow: var(--shadow);
    z-index: 6;
  }
  .bottom-nav button {
    flex: 1;
    border: none;
    background: transparent;
    border-radius: 18px;
    padding: 0;
    min-height: 54px;
    display: flex; align-items: center; justify-content: center; gap: 0.45rem;
    color: var(--ink-soft);
    font-size: 0.9rem; font-weight: 700;
    transition: color 0.2s, background 0.2s;
  }
  .bottom-nav button .ico { font-size: 1.3rem; line-height: 1; }
  .bottom-nav button.activo { background: var(--brand); color: var(--brand-ink); box-shadow: 0 3px 0 var(--brand-deep); }

  /* FAB cuadrado redondeado */
  .fab {
    position: fixed;
    right: 18px;
    bottom: calc(88px + env(safe-area-inset-bottom));
    width: 58px; height: 58px; min-height: 58px;
    border-radius: 20px;
    padding: 0;
    display: grid; place-items: center;
    font-size: 1.7rem; line-height: 1;
    background: var(--accent);
    border: none;
    color: #33240c;
    z-index: 6;
    box-shadow: 0 4px 0 var(--accent-deep), 0 12px 22px rgba(80, 55, 15, 0.22);
  }
  .fab:hover { background: #f3ad4f; border-color: transparent; }
  .fab:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--accent-deep); }

  /* Diálogo */
  .iconos { display: grid; grid-template-columns: repeat(8, 1fr); gap: 0.3rem; max-height: 10rem; overflow-y: auto; padding: 2px; }
  .ic { min-height: 42px; padding: 0.2rem 0; font-size: 1.15rem; border-radius: 12px; background: var(--bg-soft); border-color: transparent; }
  .ic.sel { border-color: var(--brand); background: var(--brand-soft); box-shadow: 0 0 0 2px var(--brand-soft); }
  .mt { margin-top: 0.85rem; }
  .lbl { font-size: 0.76rem; font-weight: 700; color: var(--ink-soft); text-transform: uppercase; letter-spacing: 0.06em; display: block; margin-bottom: 0.35rem; }
  .acciones { gap: 0.6rem; }
  .acciones button { flex: 1; }
  .check-row { text-transform: none; letter-spacing: 0; font-size: 0.85rem; font-weight: 500; color: var(--ink-soft); margin-bottom: 0; gap: 0.5rem; }
</style>
