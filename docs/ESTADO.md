# Estado del proyecto

**Última actualización:** 2026-12-15
**Fase:** gran mejora de diciembre en iOS y Android. Siguiente: probarla en los dos móviles (Expo Go) y generar el `.ipa` y el `.apk` para enseñarla.

## Qué tiene la app
- **Cuatro pestañas nativas:** Repostajes · Lavados · Mantenimiento · Vehículo. iOS con Liquid Glass, Android con Material 3 (FAB, snackbar, ripple).
- **Bienvenida:** una instalación nueva pide modelo, matrícula y km (o importar una copia). La animación del logo solo sale la primera vez.
- **Idiomas:** español, catalán, gallego, euskera e inglés; sigue al sistema o se elige en Ajustes (`src/i18n/`).
- **Repostajes:** lista por meses con total, estadísticas (consumo, €/L medio, gasto), total pagado en vez de litros, aviso de km incoherentes. Entrada a **gasolineras cercanas** (datos del Ministerio, ubicación solo en el móvil).
- **Lavados:** lista por meses, último lavado.
- **Mantenimiento:** aceite, neumáticos, presión, anticongelante, líquido de frenos e ITV (regla española por antigüedad). Intervalos por meses y km editables y avisos locales 30, 7 y 1 día antes y el mismo día.
- **Vehículo:** datos del coche (se guardan solos), fecha de matriculación y **documentos** (seguro, permiso, ficha técnica u otros, en PDF o foto) con aviso de caducidad. El engranaje abre Ajustes (idioma y copia de seguridad; en iOS, formulario nativo de SwiftUI).
- **Gestos:** iOS con menú contextual (vista previa, Editar, Duplicar, Eliminar) y deslizar para borrar (con confirmación); Android deslizar y "Deshacer", y el FAB se encoge al bajar por la lista. Vibración suave al guardar y en errores, barra Siguiente/Hecho sobre el teclado en iOS.
- **Android:** Material You opcional en Ajustes (apagado: verde de la app). **Tablet:** gira la pantalla y el contenido queda centrado; los móviles siempre en vertical.
- **Mantenimiento** en cuadrícula (icono, nombre y estado); deslizar para borrar ya no deja ver el botón rojo detrás.
- **Copia de seguridad v2** (`.json`): repostajes, lavados, mantenimiento e intervalos. Los archivos de los documentos no van dentro.

- **Pruebas:** `npm test` prueba los cálculos de `src/lib/` (Jest); se ejecutan en cada PR.

## Base de datos (migraciones en `src/db/migrations.ts`)
v1 vehículo, repostajes, lavados · v2–v3 ajustes previos · v4 borra el Daewoo de ejemplo si está intacto · v5 mantenimiento, intervalos y fecha de matriculación · v6 documentos.

## Cómo se publica
- Cada cambio va en un PR desde `claude/...`; `Auto-merge` lo fusiona cuando compila el APK y lanza `Publicar en Expo Go` (rama `preview`).
- `Android APK` deja el `.apk` en cada PR y a mano. `iOS IPA (sin firmar)` se lanza a mano y se firma con Sideloadly.

## Siguiente paso
1. Probar en iPhone y Android con Expo Go: Ajustes nativo en iOS (que el contenido no quede bajo la cabecera), Duplicar y vista previa, guardado automático en Vehículo, bienvenida, avisos (permiso de notificaciones), documentos (cámara y archivos), gasolineras (permiso de ubicación y descarga del Ministerio, que no se ha podido probar desde el entorno de desarrollo).
2. Cuando la app esté lista en los dos sistemas (decisión del usuario, 2026-12-15): lanzar `iOS IPA (sin firmar)` y `Android APK` e instalarlos. Ahí también los widgets, que no funcionan en Expo Go.
3. Después: widgets y el resto de ideas apuntadas en `docs/VISION.md`.

## Pendiente de revisar
- Traducciones al catalán, gallego y euskera hechas por Claude: conviene que las revise alguien nativo.

## Bloqueos y dudas
- Widgets de iOS con Sideloadly: necesitan App Group; con un Apple ID gratuito puede que no funcione. Probar cuando se hagan.

## Al cerrar cada sesión
Actualizar este archivo (hecho, siguiente paso) y anotar en `DECISIONES.md` lo que se haya decidido.
