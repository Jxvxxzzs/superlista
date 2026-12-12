# Seguridad y privacidad

## Filosofía

DevKit es una caja de herramientas **100 % local**:

- **No hace ninguna conexión a internet.** La CSP de la app prohíbe
  orígenes remotos y `connect-src` está limitado al IPC interno.
- No incluye analítica, telemetría, anuncios ni cuentas.
- No hay base de datos ni almacenamiento persistente: los textos que pegas
  viven solo en la memoria de la ventana y desaparecen al cerrarla.
- El procesamiento (hashes, JSON, JWT, cron…) ocurre en el frontend, aislado
  por la política de seguridad de Tauri; el backend Rust no expone comandos.

## Consideraciones específicas

- **Tokens JWT**: al decodificar un token, este permanece en memoria de la
  ventana. Nunca se envía a ningún servicio (la app no podría: no tiene red).
- **Portapapeles**: copiar resultados usa la API estándar del WebView con un
  fallback local; no se registra nada.
- **MD5**: se incluye por compatibilidad (sumas de verificación), no para
  usos de seguridad; la interfaz lo deja claro.

## Reporte de vulnerabilidades

Abre un [issue](https://github.com/Jxvxxzzs/devkit/issues) describiendo el
problema. Proyecto de demostración con soporte comunitario.
