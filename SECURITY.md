# Seguridad y privacidad

## Filosofía

SúperLista es una app **100 % local**:

- **No hace ninguna conexión a internet.** La CSP de la app prohíbe
  orígenes remotos y `connect-src` está limitado al IPC interno.
- No incluye analítica, telemetría, anuncios ni cuentas.
- No hay base de datos remota: tu lista vive en el almacenamiento local
  del teléfono (localStorage del WebView) y desaparece si desinstalas.
- El procesamiento ocurre en el frontend, aislado por la política de
  seguridad de Tauri; el backend Rust no expone comandos.

## Consideraciones específicas

- **Datos personales**: los productos que agregues (incluidos ítems
  personalizados) solo existen en tu dispositivo. La app no los envía
  a ningún servicio (no podría: no tiene red).
- **Desinstalar = borrar todo**: no hay respaldos en la nube por diseño.

## Reporte de vulnerabilidades

Abre un [issue](https://github.com/Jxvxxzzs/superlista/issues) describiendo
el problema. Proyecto de demostración con soporte comunitario.
