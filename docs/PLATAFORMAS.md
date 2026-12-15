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
| Acción "Añadir" | Botón `+` nativo (`UIBarButtonItem`) en la cabecera | Botón flotante (FAB) extendido abajo a la derecha | iOS ✅ · Android ○ |
| Tarjetas | `GlassView` (cristal teñido de verde) | `Card` de Compose con elevación tonal | iOS ✅ · Android ○ |
| Formulario | Hoja modal con Cancelar/Guardar arriba | Pantalla completa o `ModalBottomSheet`, botón Guardar | iOS ✅ · Android ○ |
| Fecha | `DatePicker` compacto de SwiftUI | `DateTimePicker` de Compose (diálogo de calendario Material) | iOS ✅ · Android ○ |
| Opciones (tipo, lugar) | `Picker` segmentado de SwiftUI | `SegmentedButton` o `Chip` de Compose | iOS ✅ · Android ○ |
| Eliminar | Alerta de confirmación; pulsación larga con menú contextual | Eliminar al momento y `Snackbar` con "Deshacer" | iOS ✅ (alerta) · Android ○ |
| Colores | Paleta verde fija de `theme.ts` (claro/oscuro) | Material You: colores del fondo de pantalla, con el verde como alternativa | iOS ✅ · Android ○ |
| Pantalla grande | No aplica (iPhone) | Tablet: lista y detalle en dos columnas | Android ○ |
| Exclusivas (más adelante) | Widget y Live Activity, Siri/Atajos | Widget de pantalla de inicio, accesos directos del icono | ○ |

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
