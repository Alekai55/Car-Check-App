# Diseño por sistema: iOS y Android

Car-Check es una sola app con dos caras: la misma lógica y los mismos datos, y en cada sistema la interfaz que le es propia. Este documento es el cuaderno de pruebas: qué usa cada sistema, cómo se ve y qué tal funciona.

## Qué se comparte y qué no
- **Común (una sola vez):** `src/lib/` (cálculos), `src/db/` (SQLite), validaciones, textos y el formato de la copia de seguridad.
- **Propio de cada sistema:** navegación, cabeceras, botones de acción, controles de formulario, superficies, colores dinámicos, avisos de confirmación y funciones exclusivas (widgets, etc.).
- **Cómo se separa:** `componente.ios.tsx` y `componente.android.tsx` con la misma API (Metro elige el suyo). `Platform.OS` solo para diferencias de una línea. Las pantallas de `src/app/` no deberían saber en qué sistema están.

## Comparativa (pieza a pieza)

| Pieza | iOS 27 (Liquid Glass) | Android (Material 3 Expressive) | Estado |
|---|---|---|---|
| Pestañas | `NativeTabs`: `UITabBar` de cristal que se minimiza al hacer scroll, iconos SF Symbols | `NativeTabs`: barra de navegación Material, iconos Material Symbols. En tablet: barra lateral (navigation rail) | iOS ✅ · Android ○ |
| Cabecera | Título grande que se encoge, cabecera transparente de cristal | Top app bar (mediana o grande) con color al hacer scroll | iOS ✅ · Android ○ |
| Acción "Añadir" | Botón `+` nativo (`UIBarButtonItem`) en la cabecera; botón grande solo con la lista vacía | FAB extendido abajo a la derecha (`add-action.android.tsx`); se encoge a redondo al bajar por la lista y vuelve al subir | iOS ✅ · Android ✅ |
| Tarjetas | `GlassView` (cristal teñido de verde) | Tarjeta "filled" de Material 3: superficie tonal sin borde | iOS ✅ · Android ✅ |
| Formulario | Hoja modal con Cancelar/Guardar arriba | Pantalla completa o `ModalBottomSheet`, botón Guardar | iOS ✅ · Android ○ |
| Fecha | `DatePicker` compacto de SwiftUI | `DateTimePicker` de Compose (diálogo de calendario Material) | iOS ✅ · Android ○ |
| Opciones (tipo, lugar) | `Picker` segmentado de SwiftUI | `SegmentedButton` o `Chip` de Compose | iOS ✅ · Android ○ |
| Eliminar | Menú contextual nativo con vista previa (`Link.Menu` + `Link.Preview`: Editar, Duplicar, Eliminar) y deslizar a la izquierda; alerta de confirmación | Deslizar a la izquierda y `Snackbar` con "Deshacer" 5 s, sin preguntar | iOS ✅ · Android ✅ |
| Colores | Paleta verde fija de `theme.ts` (claro/oscuro) | Verde por defecto; Material You (fondo de pantalla) opcional en Ajustes, Android 12+ | iOS ✅ · Android ✅ |
| Pantalla grande | No aplica (iPhone, siempre en vertical) | Tablet: gira, contenido centrado a 760 dp, Mantenimiento en 3 columnas. Con 900 dp o más (horizontal): resumen a la izquierda y lista a la derecha (Repostajes, Lavados), y en Vehículo datos y documentos lado a lado | Android ✅ |
| Abrir documento | Quick Look (`File.preview`) | La app que el usuario tenga para PDF o imágenes (`File.preview`) | iOS ✅ · Android ✅ |
| Gasolinera en el mapa | Apple Maps con la ruta (`maps.apple.com`) | Enlace `geo:` a la app de mapas que se tenga (Google Maps u otra) | iOS ✅ · Android ✅ |
| Widget | Widget pequeño y mediano con SwiftUI (`summary.ios.tsx`), fondo verde fijo | Widget 2×2 redimensionable con Compose (`summary.android.tsx`) | iOS y Android: hecho, se prueba con IPA/APK |
| Accesos directos del icono | Quick Actions con SF Symbols | App shortcuts (sin icono propio todavía) | Hecho, se prueba con IPA/APK |
| Ajustes | `Form` de SwiftUI con secciones agrupadas (idioma, copia) | Tarjetas Material (idioma, Material You, copia) | iOS ✅ · Android ✅ |
| Exclusivas (más adelante) | Live Activity, Siri/Atajos | — | ○ |

## Orden de trabajo
1. ✅ Rumbo decidido y documentado.
2. Android base: iconos Material en las pestañas, `GlassCard` → tarjeta Material, FAB "Añadir" en lugar del `+` de cabecera. Probar con el APK.
3. Formularios Android: fecha y selectores con Jetpack Compose (`@expo/ui/jetpack-compose`).
4. Material You (colores dinámicos) y eliminar con "Deshacer".
5. Tablet Android: barra lateral y dos columnas.
6. Funciones nuevas (mantenimiento, seguro) ya hechas para los dos sistemas a la vez.
7. Exclusivas de cada sistema (widgets).

## Notas de pruebas
Anotar aquí lo que se vea al probar en cada dispositivo: qué gusta, qué falla y qué se descarta.
- **Animación de entrada (compartida):** en iOS el splash muestra el coche a 200 pt y la animación arranca igual, sin salto. En Android 12+ el splash del sistema recorta el icono en un círculo: el splash de Android usa un coche más pequeño (`splash-icon-android.png`) y la animación arranca a ese tamaño y luego crece según la pantalla (más grande en tablet). En Expo Go se ve el splash de Expo Go, no el nuestro.
- **Iconos de la barra en Android:** contorno sin seleccionar y relleno al seleccionar (pauta de Material 3). La fuente de Material Symbols de `expo-symbols` no trae variantes rellenas, así que van como PNG en `assets/images/tabs` (`src` del icono).
- **Pestaña Vehículo (2026-12-15):** sustituye a Ajustes. Iconos PNG de `directions_car` (contorno/relleno) generados desde los SVG oficiales de Material Symbols. El engranaje va en la cabecera: botón nativo `UIBarButtonItem` en iOS e icono con onda en Android.
- **Pestaña Mantenimiento:** cuarta pestaña en los dos sistemas (`list.clipboard` en iOS, `assignment` en Android) con un cartel "En mantenimiento".
- **Listas (2026-12-15, compartido):** `SectionList` agrupada por meses con el gasto del mes en la cabecera; virtualizada para historiales largos.
- **Formularios (2026-12-15):** el error sale arriba en un aviso y se guarda el teclado. En iOS, barra "Siguiente / OK" sobre el teclado numérico (`InputAccessoryView`, que no existe en Android); en Android, la tecla "Siguiente" del propio teclado (`returnKeyType`). Vibración al guardar, avisar y borrar (`expo-haptics`).
- **Botones en Android:** texto sin mayúsculas (Material 3) y onda al pulsar; en iOS se atenúan.

### Web en la compilación nativa (2026-12-15)
Al compilar el APK, Expo Router también genera una vez el manifiesto del servidor web (`web.output: "server"`) y carga los layouts para la web. Los controles de `@expo/ui` (SwiftUI y Compose) fallan al cargarse en la web, así que todo componente con versión `.ios`/`.android` que acabe dentro de un `_layout` necesita un `.web.tsx` sencillo (`date-field.web.tsx`, `segmented-field.web.tsx`). Comprobar antes de subir: `npx expo export:embed --platform android --dev false --entry-file node_modules/expo-router/entry.js --bundle-output /tmp/b.js --assets-dest /tmp/a`.
