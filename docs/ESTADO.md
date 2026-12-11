# Estado del proyecto

**Última actualización:** 2026-12-11
**Fase:** en uso real en iPhone; siguiente gran paso: versión Android con diseño Material propio

## Hecho
- Idea definida y alcance de la versión 1 (`docs/VISION.md`)
- Stack decidido (`docs/DECISIONES.md`)
- Nombre definitivo: **Car-Check** (repositorio `Alekai55/Car-Check-App`)
- Proyecto Expo creado con `create-expo-app` (SDK 58, rutas en `src/app/`)
- `CLAUDE.md` y `docs/` dentro del repositorio
- Pestañas nativas Repostajes · Lavados · Ajustes con iconos SF Symbols, títulos grandes y tarjetas `GlassCard` (`src/components/glass-card.tsx`)
- Quitados los ejemplos y archivos web de la plantilla; añadido ESLint (`npx expo lint`)
- Base de datos `car-check.db` con migraciones por `user_version` (`src/db/migrations.ts`); vehículo inicial Daewoo Lacetti 8008CSK
- Ajustes: editar modelo, matrícula y km (validación en `src/lib/vehicle.ts`)
- Repostajes: lista con tarjetas de cristal, hoja modal "Nuevo repostaje" (fecha nativa, litros, €/L, km, depósito lleno, total en vivo), eliminar con pulsación larga. Si los km del repostaje superan los del coche, se actualizan.
- Lavados: resumen "Último lavado hace N días", lista, hoja "Nuevo lavado" (fecha, tipo y lugar con selector segmentado nativo, precio y notas opcionales), eliminar con pulsación larga.
- Estadísticas en Repostajes: consumo medio y del último tramo (L/100 km), precio medio del litro (ponderado por litros), gasto de este mes y media mensual desde el primer repostaje.
- Editar repostajes y lavados: tocar una tarjeta abre el mismo formulario (`form.tsx`, con `?id=`) con los datos cargados y botón "Eliminar". Pulsación larga en la lista sigue eliminando.
- Copia de seguridad en Ajustes: exportar a `.json` (menú Compartir) e importar (reemplaza todo)
- Publicada con EAS Update (rama `preview`, `npm run publish:ios`) para abrirla en Expo Go sin el PC
- Botones de cabecera nativos (`UIBarButtonItem`) y botón "Añadir" dentro de cada lista.
- Repostajes y Lavados: quitado el botón "+" de la cabecera (iOS y Android); se añade solo con el botón "Añadir" de cada lista.
- Logo propio: icono iOS (Liquid Glass por capas), icono adaptativo Android, splash y favicon.
- Decidido seguir con Expo para iOS + Android (no Flutter). Ver `DECISIONES.md`.
- Workflow `Android APK` (`.github/workflows/android-apk.yml`) para probar la app en Android. Se lanza a mano y también en cada PR que toque la app.
- Primera adaptación a Android (probado en Nokia G21, Android 13): iconos Material en pestañas y pantallas, cabecera sólida sin título grande (ya no se solapa ni invade la barra de estado), botones de cabecera propios en Android (`headerButtons` en `src/components/header-items.tsx`), tarjetas con borde en vez de cristal y texto de copia de seguridad sin iCloud.
- Workflow `Android APK` (`.github/workflows/android-apk.yml`) para probar la app en Android, sin adaptar pantallas todavía.
- Workflow `Publicar en Expo Go` (`.github/workflows/eas-update.yml`): publica en EAS Update (rama `preview`) cada cambio en `main`. Falta que el usuario guarde `EXPO_TOKEN` en GitHub. Guía: `docs/PROBAR-EN-MOVIL.md`, punto 5.
- Workflow `Auto-merge`: los PR de Claude (ramas `claude/...`) se fusionan solos en `main` cuando sus comprobaciones pasan.
- Animación de entrada inspirada en el logo (iOS y Android): splash nativo con el coche → portapapeles y ticks animados → la app. Ver `DECISIONES.md`.
- Animación de entrada ajustada a Android (splash con coche dentro del círculo, fundido, tamaño según pantalla) y arranque cuando la imagen está lista.
- Android: iconos de la barra rellenos al seleccionar.
- Pestaña Mantenimiento (iOS y Android) con cartel "En mantenimiento".
- Guía `docs/COMO-FUNCIONA.md`: cambios nativos vs. de código, código en iOS y Android, GitHub y workflows, cuándo generar APK/IPA.
- Nuevo rumbo: iOS y Android a la vez, cada uno con su diseño nativo. Plan y comparativa en `docs/PLATAFORMAS.md`.

## Modelo de datos (borrador)
- **vehicle:** id, plate, model, current_km. Primer registro: Daewoo Lacetti, 8008CSK
- **refuel:** id, date, liters, price_per_liter, odometer_km, is_full_tank
- **wash:** id, date, type (exterior, interior, full), place (tunnel, self_service, hand), price (opcional), notes (opcional)
- **maintenance:** id, date, type, odometer_km, notes, cost
- **document:** id, type (insurance, itv...), expires_on, notes

## Pantallas (primera entrega)
Pestañas nativas con Liquid Glass: **Repostajes · Lavados · Ajustes**.
- Repostajes y Lavados: una lista y un botón "+" que abre un formulario rápido.
- Ajustes: datos del vehículo.

## Probar en el móvil
- Expo Go en iPhone y Android a la vez con `npx expo start` (mismo QR). Guía para el usuario y versión final: `docs/PROBAR-EN-MOVIL.md`.
- Fecha y selector segmentado ya tienen versión Android (Jetpack Compose): `date-field.android.tsx`, `segmented-field.android.tsx`. Pendiente probarlos en el Nokia G21.

## Plan de menos a más (un commit por paso)
1. ✅ Proyecto Expo, documentos movidos y nombre cambiado
2. ✅ Pestañas con Liquid Glass y paleta verde (pantallas vacías)
3. ✅ Vehículo en SQLite y pantalla de Ajustes
4. ✅ Repostajes: tabla, formulario y lista que se conserva al cerrar la app
5. ✅ Lavados: tabla, formulario y lista
6. ✅ Consumo medio y gasto mensual (funciones en `src/lib/stats.ts`)

## Siguientes hitos (después)
1. App instalable: app nativa con Sideloadly. Lanzar el workflow `iOS IPA (sin firmar)` e instalar el .ipa. Ver `DECISIONES.md`.
1. Mantenimiento: aceite y neumáticos.
2. Seguro con aviso de renovación.
3. Instalar en el iPhone fuera de Expo Go (EAS Build / TestFlight).
4. Android: instalar el `.apk` del PR y repasar pantallas y formularios (fecha, selector segmentado).
## Siguientes hitos
Orden detallado en `docs/PLATAFORMAS.md`.
1. Android base: iconos Material en pestañas, tarjeta Material en lugar de `GlassCard`, FAB "Añadir". Probar con el `.apk`.
2. Formularios Android con Jetpack Compose (fecha, selectores).
3. Material You y eliminar con "Deshacer" en Android.
4. Tablet Android: barra lateral y dos columnas.
5. Mantenimiento (aceite, neumáticos) para los dos sistemas.
6. Seguro con aviso de renovación.
7. Exclusivas: widgets de iOS y Android.
- En paralelo: instalar el `.ipa` con Sideloadly (ver `DECISIONES.md`).

## Bloqueos y dudas
- `Auto-merge`: la parte `pull_request_target` termina en "startup failure". Los PR que solo tocan docs o workflows no se fusionan solos (no lanzan `Android APK`).
- Secreto `EXPO_TOKEN` en GitHub (lo hace el usuario) para que se publique solo en Expo Go.
- ~~Cuenta de Apple Developer~~: no hace falta; se instala con Sideloadly (ver `DECISIONES.md`, 2026-12-09).

## Al cerrar cada sesión
Actualizar este archivo (hecho, siguiente paso) y anotar en `DECISIONES.md` lo que se haya decidido.
