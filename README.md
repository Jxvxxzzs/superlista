# 🛒 SúperLista

**Lista de supermercado rápida, oscura y 100 % offline.**
Pensada para funcionar fluida incluso en teléfonos de entrada.

## Qué hace

- 📝 **Lista agrupada por categorías** con íconos emoji (cero imágenes que descargar)
- ✅ **Marca lo comprado** con un toque; contador de pendientes siempre visible
- 🗂️ **Catálogo pre-cargado** con ~60 productos comunes en 8 categorías:
  frutas y verduras, carnes, lácteos y huevos, despensa, panadería y snacks,
  limpieza, aseo personal y bebidas
- ➕ **Producto personalizado**: nombre, categoría, ícono — y opcionalmente
  guardarlo en el catálogo para la próxima
- 🧹 **Limpiar comprados** y **desmarcar todo** a un toque
- 🔍 **Búsqueda** instantánea en la lista y en el catálogo
- 📴 **Sin internet, sin cuentas, sin anuncios** — todo se guarda en tu teléfono

## Optimización

- Colores planos y bordes de 1px: sin sombras pesadas, sin blur, sin gradientes
- Animaciones solo de `opacity/transform`
- DOM mínimo por fila; lista agrupada renderizada por sección
- Persistencia con escritura diferida (250 ms) para no bloquear la interfaz
- Objetivos táctiles de 44 px+, `viewport-fit=cover` con áreas seguras

## Instalación

Descarga el APK desde
[Releases](https://github.com/Jxvxxzzs/superlista/releases)
y actívalo con "permitir orígenes desconocidos" (firma de demostración).

## Desarrollo

```bash
npm install
npm test              # 17 pruebas de la lógica (vitest)
npm run check         # tipos + accesibilidad
npm run tauri dev     # escritorio
npm run tauri android build   # APK
```

## Privacidad

No hay red (la CSP lo prohíbe), no hay base de datos remota: tu lista vive
en el almacenamiento local del teléfono. Desinstalar la app borra todo.

## 🤖 Nota

Creada con asistencia de IA (OpenCode + GLM) · Licencia MIT
