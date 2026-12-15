# Decisiones técnicas

Formato: fecha, decisión, motivo, alternativas descartadas.

## 2026-11-30 · Expo + TypeScript
- **Decisión:** usar Expo (React Native) con TypeScript.
- **Motivo:** una sola base de código para Android e iOS, y se puede probar en el iPhone desde Windows con Expo Go.
- **Descartado:** PWA (más simple, pero con menos acceso a notificaciones en iOS); desarrollo nativo por separado (el doble de trabajo).

## 2026-11-30 · Datos locales con SQLite
- **Decisión:** guardar todo en `expo-sqlite`, sin servidor ni cuenta.
- **Motivo:** uso personal, máxima privacidad y cero coste.
- **Descartado:** backend en la nube (complejidad innecesaria en la versión 1).
- **Consecuencia:** si se pierde el móvil se pierden los datos. Se añadirá exportación o copia de seguridad más adelante.

## 2026-11-30 · Cálculo del consumo por depósito lleno
- **Decisión:** el consumo (L/100 km) se calcula entre dos repostajes marcados como "depósito lleno": litros repostados en el segundo, divididos por los km recorridos entre ambos, por 100.
- **Motivo:** es el método fiable; sin marcar el depósito lleno el cálculo sale distorsionado.
- **Detalle:** los repostajes parciales intermedios se suman a los litros del tramo.

## 2026-11-30 · Avisos con notificaciones locales
- **Decisión:** avisar de renovaciones con `expo-notifications` programadas en el dispositivo.
- **Motivo:** no requiere servidor.
- **Pendiente:** comprobar el comportamiento en iOS y Android al reiniciar el móvil.

## 2026-12-03 · Nombre: Car-Check
- **Decisión:** la app se llama Car-Check (antes "Mi Coche", provisional).

## 2026-12-03 · Primero solo iOS (sustituida el 2026-12-10)
- **Decisión:** desarrollar y probar solo en iPhone (iOS 27). Android se adapta más adelante.
- **Motivo:** el uso diario será en el iPhone personal.

## 2026-12-03 · Estética Liquid Glass y tonos verdes
- **Decisión:** pestañas nativas de Expo Router (`expo-router/native-tabs`), que en iOS 26+ ya usan Liquid Glass, y superficies con `expo-glass-effect`. Paleta verde.
- **Motivo:** aspecto nativo de iOS actual, sin librerías de terceros (ambos vienen en la plantilla del SDK 58).
- **Descartado:** imitar el cristal con `expo-blur` (solo haría falta para Android).

## 2026-12-03 · Plantilla SDK 58 con rutas en `src/app/`
- **Decisión:** mantener la estructura de `create-expo-app` (pantallas en `src/app/`) en lugar de `app/` en la raíz.
- **Motivo:** es la convención actual de la plantilla; todo el código queda bajo `src/`.

## 2026-12-03 · Migraciones con `PRAGMA user_version`
- **Decisión:** el esquema se crea y actualiza con una lista de migraciones en `src/db/migrations.ts`, numeradas con `user_version` de SQLite. Una migración ya publicada no se edita; se añade otra al final.
- **Motivo:** poder añadir tablas (repostajes, lavados…) sin perder los datos ya guardados en el iPhone.
- **Descartado:** un ORM como Drizzle (más dependencias para un esquema pequeño).
- **Detalle:** un solo vehículo con `id = 1`, creado en la primera migración con los datos del Daewoo Lacetti.

## 2026-12-03 · Repostajes: formulario y formato
- **Decisión:** el formulario se abre como hoja modal con Cancelar/Guardar en la cabecera. La fecha usa el `DatePicker` nativo de SwiftUI de `@expo/ui` (ya incluido en la plantilla).
- **Descartado:** `@react-native-community/datetimepicker` (otra dependencia más para lo mismo).
- **Detalle:** fechas guardadas como texto `YYYY-MM-DD` en hora local; números aceptan coma o punto decimal; el total se calcula (litros × €/L) y no se guarda. Al guardar un repostaje con más km que el coche, se actualizan los km del coche.
- **Eliminar:** pulsación larga sobre la tarjeta con confirmación, o botón "Eliminar" dentro de la edición.

## 2026-12-03 · Lavados
- **Decisión:** tipo (Exterior/Interior/Completo) y lugar (Túnel/Boxes/A mano) como listas cerradas con el selector segmentado nativo de `@expo/ui`; precio y notas opcionales.
- **Motivo:** registrar un lavado con dos toques; las listas cerradas permiten estadísticas más adelante.
- **Detalle:** se guardan claves en inglés (`full`, `self_service`…) y las etiquetas en español viven en `src/lib/wash.ts`. Fila de fecha común en `src/components/date-field.tsx`.

## 2026-12-03 · Estadísticas de repostajes
- **Consumo medio:** suma de litros de todos los tramos completos entre depósitos llenos ÷ suma de km × 100 (ponderado por km, no media de medias). Los repostajes se ordenan por km del cuentakilómetros, no por fecha. Los parciales anteriores al primer depósito lleno se ignoran.
- **Precio medio:** ponderado por litros (gasto total ÷ litros totales).
- **Gasto medio mensual:** gasto total en combustible ÷ meses naturales desde el mes del primer repostaje hasta el actual, ambos incluidos. Los lavados no cuentan (por ahora).

## 2026-12-03 · Editar con el mismo formulario
- **Decisión:** una sola pantalla `form.tsx` por sección para crear y editar; si recibe `?id=` carga el registro y guarda con `UPDATE`.
- **Motivo:** no duplicar formularios ni validaciones.
- **Detalle:** editar un repostaje con más km que el coche también actualiza los km del coche; nunca los baja.

## 2026-12-03 · Botones de cabecera nativos
- **Problema:** en el iPhone (iOS 27) no se podían añadir repostajes ni lavados: el botón "+" hecho con un `Pressable` dentro de `headerRight` no respondía bien dentro de la barra de cristal.
- **Decisión:** usar `unstable_headerLeftItems` / `unstable_headerRightItems` (botones `UIBarButtonItem` nativos, helpers en `src/components/header-items.ts`) para "+", "Cancelar" y "Guardar". Además, un botón "Añadir" visible dentro de cada lista.
- **Riesgo:** la API es "unstable" en Expo Router; revisar al actualizar el SDK.

## 2026-12-03 · EAS Update para usar la app sin el PC (provisional)
- **Decisión:** proyecto vinculado a expo.dev (`@alekai/car-check`) y publicado con EAS Update en la rama `preview` (`npm run publish:ios`). Se abre en Expo Go sin `npx expo start`.
- **Motivo:** poder usar y probar la app de verdad mientras se decide la instalación definitiva.
- **Privacidad:** a Expo se sube solo el código de la app; los datos siguen en el iPhone.
- **Limitación:** los datos viven dentro de Expo Go; no se trasladan solos a otra instalación.

## 2026-12-03 · Objetivo: app instalable propia (web app)
- **Deseo del usuario:** tener su propia app instalada que guarde los datos de forma fiable, aunque no sea nativa (vale una web añadida a la pantalla de inicio).
- **Opción en estudio:** exportar a web con Expo y alojar en Vercel (gratis), instalando como PWA desde Safari. Implica sustituir los componentes nativos de SwiftUI (`@expo/ui`) y las pestañas nativas por equivalentes web con efecto cristal, y comprobar `expo-sqlite` en web.
- **Alternativa:** cuenta Apple Developer (99 €/año) + EAS Build para app nativa real.
- **Antes de migrar:** añadir exportar/importar datos para no perder lo registrado en Expo Go.

## 2026-12-03 · Exportar/importar datos (JSON)
- **Decisión:** en Ajustes, "Exportar datos" crea `car-check-AAAA-MM-DD.json` y abre el menú Compartir de iOS (guardar en Archivos/iCloud Drive, AirDrop…). "Importar copia" abre el selector de archivos y **reemplaza todos los datos** tras confirmar, en una sola transacción.
- **Dependencias:** `expo-sharing` (menú Compartir) y `expo-file-system` (escribir el archivo y elegirlo con `File.pickFileAsync`). Oficiales de Expo, incluidas en Expo Go, sin red.
- **Descartado:** `expo-document-picker` (`expo-file-system` ya trae selector); copiar/pegar texto (frágil con muchos datos).
- **Formato:** `{ app: "car-check", version: 1, exportedAt, vehicle, refuels[], washes[] }` sin ids. Validación en `src/lib/backup.ts`: si un solo registro es inválido, no se importa nada.

## 2026-12-09 · App nativa en el iPhone con Sideloadly (sin cuenta de pago)
- **Decisión:** generar un `.ipa` sin firmar con GitHub Actions (`.github/workflows/ios-ipa.yml`, runner `xcode-27`) e instalarlo con Sideloadly, que lo firma con un Apple ID gratuito.
- **Motivo:** app nativa real sin pagar Apple Developer (99 €/año) ni tener Mac.
- **Descartado:** EAS Build/TestFlight (exigen cuenta de pago para instalar en el dispositivo); PWA (habría que sustituir los componentes nativos).
- **Consecuencias:** la app caduca cada 7 días y hay que refrescarla con Sideloadly (tiene refresco automático por wifi); máx. 3 apps con Apple ID gratuito. `ios.bundleIdentifier` = `com.alekai.carcheck`: no cambiarlo, o se pierden los datos al reinstalar. Los datos de Expo Go no pasan solos: exportar JSON en Expo Go e importarlo en la app instalada.

## 2026-12-10 · Logo de la app
- **Decisión:** icono verde con coche y portapapeles (`assets/images/logo-source.jpeg`, original). De él salen `icon.png` (fondo a sangre, sin esquinas: iOS y Android las recortan), el icono por capas de iOS 26+ (`assets/expo.icon`, símbolo blanco sobre degradado verde `#1F8A4C`, con efecto Liquid Glass), el icono adaptativo de Android (primer plano en zona segura, fondo verde, monocromo para iconos temáticos), splash y favicon.

## 2026-12-10 · iOS + Android: seguir con Expo, no migrar a Flutter
- **Pregunta:** usar Flutter para la lógica común y código nativo para el diseño de cada sistema.
- **Decisión:** seguir con Expo (React Native). Ya hace eso: lógica y datos compartidos (`src/lib`, `src/db`) y componentes nativos reales en cada sistema.
- **Motivo:** las pestañas nativas (`expo-router/native-tabs`) son `UITabBar` con Liquid Glass en iOS y barra Material 3 en Android; `@expo/ui` ofrece SwiftUI (`@expo/ui/swift-ui`) y Jetpack Compose (`@expo/ui/jetpack-compose`). Flutter dibuja sus propios widgets: Liquid Glass solo con paquetes de terceros (vistas nativas incrustadas). Migrar = reescribir todo.
- **Cómo:** pantallas comunes; cuando el diseño difiera, archivos `*.ios.tsx` / `*.android.tsx` (Metro elige el suyo) o `Platform.OS`. `GlassCard` en Android → tarjeta Material.
- **APK Android:** workflow de GitHub Actions (`expo prebuild` + `gradlew assembleRelease`), gratis y sin cuenta; se instala el `.apk` directamente.

## 2026-12-11 · Fusión automática de los PR de Claude
- **Decisión:** `.github/workflows/auto-merge.yml` fusiona en `main` (squash) los PR de ramas `claude/...` de este repositorio y borra la rama. Si el PR lanza otras comprobaciones (`Android APK`), espera a que terminen y solo fusiona si van bien; si fallan, el PR se queda abierto.
- **Motivo:** proyecto personal de una sola persona; aprobar cada PR a mano no aporta nada.
- **Por qué un workflow:** el auto-merge nativo de GitHub y las reglas de rama no están disponibles en repositorios privados con el plan gratuito.
- **Consecuencias:** las ramas que no empiezan por `claude/` y los PR en borrador no se fusionan solos. Para revisar un cambio antes, abrir el PR como borrador. Un cambio fusionado se deshace con "Revert" en el PR.

## 2026-12-11 · Auto-merge con `pull_request` en vez de `pull_request_target`
- **Problema:** la parte de `Auto-merge` que se lanza al abrir el PR acababa en "startup failure". Desde el 2 de diciembre de 2026 GitHub bloquea `pull_request_target` por defecto en repositorios públicos ([aviso](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2)). Los PR que no lanzan `Android APK` (solo docs) no se fusionaban.
- **Decisión:** usar `pull_request`. Las ramas `claude/...` son de este repositorio, así que el token tiene permiso de escritura y no hace falta `pull_request_target` ni cambiar la política de Actions.
- **Consecuencia:** lo que fusiona `github.token` no dispara `push`, así que `Auto-merge` lanza `Publicar en Expo Go` (`workflow_dispatch`, con el título del PR como mensaje) cuando el PR toca la app.

## 2026-12-11 · Expo Go en iPhone y Android a la vez
- **Decisión:** seguir probando con Expo Go en los dos móviles (`npx expo start`, mismo QR). No hace falta *development build*: Expo Go incluye `expo-glass-effect`, las pestañas nativas y `@expo/ui` (SwiftUI y Jetpack Compose).
- **Android:** `@expo/ui/swift-ui` no existe en Android, así que `DateField` y `SegmentedField` tienen variante `*.android.tsx` con la misma API: diálogo de fecha Material 3 (`DatePickerDialog`) y `SingleChoiceSegmentedButtonRow`. Sin dependencias nuevas.
- **Detalle:** Material 3 trabaja con días UTC; la fecha se convierte a día local al entrar y salir del diálogo.
- **Cuándo cambiar a development build:** widgets, librerías nativas que no sean de Expo o notificaciones push remotas.
- **Guía para el usuario:** `docs/PROBAR-EN-MOVIL.md`.

## 2026-12-10 · APK de Android para probar
- **Decisión:** `.github/workflows/android-apk.yml` (runner `ubuntu-latest`, Java 17) compila un `.apk` release firmado con la clave de depuración que genera `expo prebuild`, para arm64 y armv7. Se descarga como artefacto `car-check-apk`.
- **Motivo:** ver la app en Android gratis, sin cuenta de Google Play.
- **Consecuencias:** `android.package` = `com.alekai.carcheck`: no cambiarlo. La clave de depuración cambia en cada compilación, así que para instalar una versión nueva hay que desinstalar la anterior (se pierden los datos: exportar JSON antes). Si se usa a diario, crear una clave propia guardada en los secretos de GitHub.

## 2026-12-10 · Adaptación a Android sin dependencias nuevas
- Iconos: SF Symbols en iOS y Material Symbols en Android con lo que ya trae `expo-symbols` (`name={{ ios, android }}`) y la prop `md` de las pestañas nativas. Alternativa descartada: `@expo/vector-icons` (dependencia extra innecesaria).
- Cabecera: en Android no hay título grande ni cabecera transparente, así que se usa una cabecera sólida del color de fondo (`Platform.select` en `tab-stack.tsx`).
- Botones de cabecera: `unstable_header*Items` solo existe en iOS; `headerButtons()` usa botones nativos en iOS y `headerRight` con React en Android. "Cancelar" no se muestra en Android (ya está la flecha atrás).
- Se prefiere `Platform.select` dentro del componente a archivos `.android.tsx` mientras las diferencias sean pequeñas.
## 2026-12-10 · iOS y Android a la vez, cada uno con su diseño
- **Decisión:** desarrollar las dos plataformas en paralelo. Lógica y datos comunes; interfaz propia de cada sistema: Liquid Glass y SwiftUI en iOS, Material 3 Expressive y Jetpack Compose en Android (Material You, FAB, Snackbar, diseño de tablet).
- **Motivo:** el objetivo no es solo tener la app, sino probar qué ofrece el diseño de cada sistema y cómo conviven en la misma app.
- **Sustituye a:** "Primero solo iOS" (2026-12-03).
- **Cómo:** variantes `*.ios.tsx` / `*.android.tsx` con la misma API; comparativa y notas de pruebas en `docs/PLATAFORMAS.md`. Las funciones nuevas se entregan para los dos sistemas.
- **Pruebas:** iPhone con Expo Go o el `.ipa`; Android con Expo Go o el `.apk` del workflow. `@expo/ui/jetpack-compose` viene incluido en Expo Go.

## 2026-12-11 · Animación de entrada con las capas del logo
- **Decisión:** al abrir la app, el splash nativo (ahora solo el coche, centrado, sobre `#1F8A4C`) da paso a `IntroAnimation` (`src/components/intro-animation.tsx`): el coche se coloca en su sitio del logo, entra el portapapeles con muelle y cada fila se "tacha" con su tick. Después el logo crece y se desvanece mostrando la app (~2,6 s).
- **Cómo:** capas PNG generadas desde `assets/expo.icon/Assets/car-check-symbol.png` con `scripts/make-intro-layers.py` (coche completado en espejo, portapapeles con halo verde, líneas y ticks sueltos). Animado con `react-native-reanimated` (ya instalado). Sin dependencias nuevas; alternativa descartada: Lottie o `react-native-svg` (dependencia extra para algo que se resuelve con imágenes).
- **Compartida en iOS y Android:** es una pieza de marca, no un control del sistema. Con "Reducir movimiento" activado solo hace un fundido corto.

## 2026-12-11 · Iconos rellenos en la barra de Android
- **Decisión:** iconos de pestaña en Android como PNG de Material Symbols (contorno / relleno, sacados del repositorio oficial `google/material-design-icons`) con `src={{ default, selected }}`.
- **Motivo:** la fuente de `expo-symbols` solo trae la versión de contorno. Alternativa descartada: `@expo/vector-icons` (dependencia extra y otro estilo de iconos).

## 2026-12-11 · Publicar en Expo Go automáticamente al fusionar en main
- **Decisión:** workflow `Publicar en Expo Go` (`.github/workflows/eas-update.yml`): en cada push a `main` que toque la app ejecuta `eas update --branch preview` (iOS y Android) y crea el canal `preview` si falta. Usa el secreto `EXPO_TOKEN`; sin él, avisa y no falla.
- **Motivo:** usar y probar la app en el iPhone y el Nokia con el PC apagado, sin publicar a mano.
- **Alcance:** solo llega el código JS y los recursos. Lo nativo (icono, splash, permisos, librerías nativas) pide `.apk` / `.ipa` nuevo. Las apps instaladas no reciben estas publicaciones (no tienen canal configurado): así una publicación nunca rompe una app instalada con nativo antiguo.
- **Privacidad:** a Expo solo se sube el código; los datos siguen en el móvil.
- **Alternativa descartada:** enviar las actualizaciones también a las apps instaladas (canal en `app.json`). Con `runtimeVersion` por versión de app, un cambio nativo sin subir la versión podría romperlas.

## 2026-12-15 · Idiomas: español, catalán, gallego, euskera e inglés
- **Decisión:** textos de la app en `src/i18n/translations/` (un archivo por idioma; `es.ts` es la fuente y TypeScript obliga a que los demás tengan las mismas claves). `useI18n()` da `t()` para textos, `tm()` para los mensajes que devuelve `src/lib` y `f` con fechas, números y euros en el idioma elegido.
- **Idioma:** por defecto el del sistema (el primero de la lista del móvil que tengamos); si no hay ninguno, inglés. Se puede fijar en Ajustes. La elección se guarda con `expo-sqlite/kv-store` (ya incluido, lectura síncrona al arrancar).
- **Dependencia nueva:** `expo-localization` (oficial, incluida en Expo Go) para leer los idiomas del móvil y enterarse si cambian. Alternativa descartada: `i18next` / `i18n-js` (más peso para una app pequeña; con un diccionario tipado basta).
- **Lógica sin textos:** las validaciones de `src/lib` devuelven claves (`'error.refuelLiters'`), no frases, y las pantallas las traducen.
- **Revisión:** catalán, gallego y euskera están traducidos por Claude; conviene que los revise alguien nativo.

## 2026-12-15 · Pestaña Vehículo con engranaje de Ajustes
- **Decisión:** la cuarta pestaña pasa de "Ajustes" a "Vehículo" (coche en el icono: `car` en iOS, `directions_car` de Material Symbols en Android, contorno y relleno). Tiene los datos del coche; el engranaje de la cabecera abre "Ajustes" (idioma y copia de seguridad) como pantalla de la misma pila.
- **Motivo:** la pestaña habla del coche, que es lo que se consulta; los ajustes de la app se usan poco y no necesitan pestaña propia. Ahí irán también los documentos del vehículo.
- **Detalle:** los campos del vehículo están en `VehicleFields`, para reutilizarlos en la bienvenida. "Guardado" desaparece a los 2 s.

## 2026-12-15 · Bienvenida: cada persona elige su vehículo
- **Decisión:** una instalación nueva empieza sin vehículo y muestra la bienvenida (`src/components/welcome.tsx`) con modelo, matrícula y km, o "Tengo una copia de seguridad" para importar un `.json`. Hasta entonces no se ven las pestañas.
- **Cómo:** la migración v1 ya publicada seguía creando el Daewoo Lacetti 8008CSK; la v4 lo borra solo si está intacto (sin km, sin repostajes ni lavados). Quien ya usa la app conserva sus datos.

## 2026-12-15 · Animación de entrada solo la primera vez
- **Decisión:** la animación del logo se ve la primera vez que se abre la app. Después, la pantalla de carga nativa se funde directamente con la app, como en las apps habituales. Volver desde segundo plano nunca la repetía.
- **Cómo:** marca `introSeen` en `expo-sqlite/kv-store` (lectura síncrona al arrancar, sin dependencias nuevas).

## 2026-12-15 · Errores de experiencia y gestos propios de cada sistema
- **Borrar:** en iOS, menú contextual nativo al mantener pulsado (`Link.Menu` de Expo Router) y deslizar; pide confirmación. En Android, deslizar borra al momento y un snackbar ofrece "Deshacer" durante 5 s (vuelve a insertar el registro). Deslizar usa `ReanimatedSwipeable` de `react-native-gesture-handler`, ya instalado.
- **Añadir:** `+` nativo en la cabecera en iOS y FAB extendido en Android; el botón grande queda solo para la lista vacía.
- **Repostaje:** se puede escribir el total pagado en lugar de los litros (litros = total ÷ precio, en `refuelPreview`). Aviso si los km son menores que los de un repostaje anterior (`odometerConflict`), con "Guardar igualmente". El precio del último repostaje y los km del coche salen como sugerencia.
- **Dependencia nueva:** `expo-haptics` (oficial, incluida en Expo Go) para la vibración. Alternativa: `Vibration` de React Native, sin patrones suaves como los del sistema.
- **Pendiente:** Material You (colores del fondo de pantalla) se deja para después: varios controles de Compose piden colores en texto y los colores dinámicos de Android llegan como `PlatformColor`.

## 2026-12-15 · Mantenimiento con avisos
- **Qué se apunta:** cambio de aceite, revisión de neumáticos, presión de las ruedas, revisión del anticongelante, líquido de frenos e ITV. Cada registro: fecha, km, coste y notas (opcionales).
- **Cuándo toca:** cada elemento tiene un intervalo en meses y/o km, "lo que llegue antes" (`DEFAULT_INTERVALS` en `src/lib/maintenance.ts`: aceite 12 meses o 15.000 km, neumáticos 6 meses o 10.000 km, presión 1 mes, anticongelante 12 meses, líquido de frenos 24 meses). Se puede cambiar en la pantalla de cada elemento; solo se guardan los cambiados (`maintenance_interval`).
- **Km a fecha:** con el ritmo real (km/día del último año, de repostajes y mantenimientos) se estima cuándo se llegará a los km y se avisa por la fecha que llegue antes.
- **ITV:** regla de turismos particulares en España a partir de la fecha de matriculación (nuevo campo opcional del vehículo): la primera a los 4 años, cada 2 años hasta los 10 y después anual. El intervalo depende de la edad del coche en la última ITV.
- **Avisos:** notificaciones locales con `expo-notifications` (oficial; en Expo Go funcionan las locales, no las push): una semana antes y el mismo día a las 10:00. Cada vez se cancelan todas y se vuelven a planificar (al abrir la app, al volver a ella, al guardar), así nunca quedan avisos viejos. Sin servidor.
- **Copia de seguridad v2:** incluye mantenimiento, intervalos cambiados y fecha de matriculación. Las copias v1 se siguen importando.

## 2026-12-15 · Documentos del vehículo
- **Qué:** en la pestaña Vehículo, una sección "Documentación" para guardar el seguro, el permiso de circulación, la ficha técnica u otros, como PDF o foto, con fecha de caducidad opcional. Tocar un documento lo abre con el visor del sistema (Quick Look en iOS, la app elegida en Android, con `File.preview` de `expo-file-system`); si no se puede, se comparte. Mantener pulsado o el menú abre la edición.
- **Dónde se guardan:** se copian a `documents/` dentro de la app (`Paths.document`) y en SQLite solo va el nombre del archivo (migración v6). No salen del móvil.
- **Avisos:** un documento con fecha de caducidad avisa una semana antes y el día, igual que el mantenimiento. Así se cubre "seguro con aviso" sin una sección aparte.
- **Copia de seguridad:** los archivos no entran en el `.json` (podrían pesar mucho); se avisa en Ajustes de que se guarden también en la nube.
- **Dependencia nueva:** `expo-image-picker` (oficial, incluida en Expo Go) para hacer la foto con la cámara. Para elegir un archivo se usa `File.pickFileAsync` de `expo-file-system`, ya instalado. Alternativa: `expo-document-picker`, que no hace fotos. Se pide solo permiso de cámara, no de galería ni micrófono.
- **Borrar:** pide confirmación también en Android, porque borra el archivo y no se puede deshacer.

## 2026-12-15 · Precios de gasolineras cercanas (primer servicio externo)
- **Qué:** en Repostajes, "Precios de gasolineras cerca" abre la lista de gasolineras con el precio del combustible elegido (95, 98, diésel o GLP), ordenadas por precio o por distancia. Tocar una abre la ruta en Apple Maps (iOS) o en la app de mapas (Android, enlace `geo:`).
- **De dónde:** datos abiertos del Ministerio para la Transición Ecológica (Geoportal de Gasolineras), servicio REST público y gratuito, sin clave: `EstacionesTerrestres/FiltroProvincia/{código}`. El usuario lo aprobó al pedir esta función.
- **Privacidad:** la ubicación no sale del móvil. Con ella se elige la provincia en el propio móvil (capital más cercana, y también la segunda si está casi igual de cerca, por si se está en el límite) y se miden las distancias. Al servidor solo va el código de provincia. Sin ubicación se puede elegir la provincia a mano.
- **Caché:** cada provincia se guarda 30 minutos en `expo-sqlite/kv-store`; si no hay conexión se usa la última copia. Deslizar hacia abajo recarga.
- **Dependencia nueva:** `expo-location` (oficial, incluida en Expo Go), solo permiso "mientras se usa". Alternativa: elegir siempre la provincia a mano, sin distancias.
- **Cálculos:** lectura del JSON, distancias (haversine), filtro de 10 km y orden en funciones puras de `src/lib/stations.ts`.
- **Sin probar desde aquí:** el servidor del Ministerio no es accesible desde el entorno de desarrollo; el formato se ha tomado de clientes públicos que usan este mismo servicio. Hay que comprobarlo en el móvil.

## 2026-12-15 · Material You opcional en Android
- **Decisión:** en Ajustes (solo Android) hay un interruptor "Colores del fondo de pantalla". Apagado por defecto: la app sigue con su verde. Encendido (Android 12+), los colores salen del fondo de pantalla.
- **Cómo:** `useMaterialColors`/`getMaterialColors` de `@expo/ui/jetpack-compose` devuelven la paleta Material 3 como texto `#RRGGBBAA`, así que vale para todos los componentes (también los de Compose, que piden colores en texto). `use-theme.android.ts` traduce los roles de Material 3 a los nombres de color de la app. Sin dependencias nuevas.
- **Motivo:** mantener el diseño verde que identifica la app y dar la opción a quien prefiera Material You.

## 2026-12-15 · Tablet: girar la pantalla y ancho de lectura
- **Decisión:** los móviles siguen en vertical; las tablets (lado corto ≥ 600 dp) pueden girar. `app.json` permite todas las orientaciones y al arrancar se bloquea en vertical si no es tablet (`use-orientation-lock.ts`).
- **Diseño:** en pantallas anchas el contenido no pasa de 760 dp y queda centrado (`MAX_CONTENT_WIDTH`), y Mantenimiento usa 3 columnas. La vista de lista y detalle en dos columnas queda para más adelante.
- **Dependencia nueva:** `expo-screen-orientation` (oficial, incluida en Expo Go). Alternativa: dejar `portrait` fijo, y en la tablet no se podría girar.

## 2026-12-15 · Widget "Car-Check" en la pantalla de inicio
- **Qué:** un widget (pequeño y mediano en iOS, 2×2 redimensionable en Android) con el coche, lo próximo que toca (mantenimiento o documento que caduca, con su color de estado) y el consumo medio y el último €/L.
- **Cómo:** `expo-widgets` (oficial, SDK 58). Diseño con SwiftUI (`summary.ios.tsx`) y Jetpack Compose (`summary.android.tsx`) desde Expo UI; la función con `'widget'` se ejecuta fuera de la app, así que la app le manda los textos ya traducidos (`src/widgets/index.ts`, `updateSnapshot`). Se actualiza a la vez que los avisos: al abrir la app, al volver a ella, al salir y al guardar.
- **Expo Go:** no incluye `expo-widgets`. La app comprueba si el módulo existe (`requireOptionalNativeModule`) y, si no, no hace nada. Solo se ve en el APK y el IPA.
- **Sin `initialLayout`:** el script que genera el diseño inicial falla al evaluarse (`__d is not defined`) en esta versión; sin él, el widget aparece en cuanto se abre la app una vez.
- **iOS con Sideloadly:** el widget necesita un App Group (`group.com.alekai.carcheck`). Con un Apple ID gratuito puede que Sideloadly no lo firme; probarlo al instalar el IPA.

## 2026-12-15 · Accesos directos del icono
- **Qué:** al mantener pulsado el icono: "Añadir repostaje", "Añadir lavado" y "Gasolineras cerca". Abren la pantalla con Expo Router (`params.href`). Los títulos siguen el idioma de la app.
- **Dependencia nueva:** `expo-quick-actions` 6.0.2, de Evan Bacon (Expo), no oficial del SDK pero la usada en proyectos Expo. Versión fijada (sin `^`). Alternativa: un plugin propio con `shortcuts.xml` en Android y código nativo en iOS para recibir el acceso directo.
- **Expo Go:** sin el módulo nativo no hace nada. Iconos: SF Symbols en iOS; en Android, sin icono propio por ahora.

## 2026-12-15 · Tablet en horizontal: dos columnas
- **Decisión:** con la ventana a 900 dp o más, `RecordList` pone el resumen (estadísticas, gasolineras, último lavado) en una columna fija de 360 dp a la izquierda y la lista a la derecha. En Vehículo, los datos del coche y los documentos van lado a lado (`TwoColumns`). En vertical o en el móvil, todo sigue en una columna.
- **Motivo:** aprovechar la tablet sin pantallas nuevas; las mismas pantallas se recolocan según el ancho.

## 2026-12-15 · Avisos 30, 7 y 1 día antes
- **Decisión:** cada mantenimiento y documento con fecha avisa 30 días, 7 días y 1 día antes, y el mismo día, siempre a las 10:00. Antes era una semana antes y el día.
- **Límite:** iOS guarda como mucho 64 avisos programados; la app programa los 60 más cercanos y vuelve a planificar cada vez que se abre, así que los lejanos entran solos más adelante (`src/lib/reminders.ts`).

## 2026-12-15 · Pruebas automáticas de los cálculos
- **Qué:** pruebas con Jest de las funciones puras de `src/lib/` (consumo, gasto, repostaje, mantenimiento e ITV, avisos, copia de seguridad, gasolineras, widget). Se lanzan con `npm test` y en cada PR, antes de compilar el APK: si fallan, el PR no se fusiona.
- **Dependencias nuevas (solo de desarrollo, no van en la app):** `jest`, `jest-expo` (el preset oficial de Expo) y `@jest/globals`. Alternativa: probar a mano en el móvil cada cambio de cálculo.
- **Zona horaria:** las pruebas se ejecutan con la hora de Madrid (`jest.global-setup.js`) para que las fechas den lo mismo en cualquier ordenador y se pruebe el cambio de hora.

## 2026-12-15 · Datos del vehículo con guardado automático
- **Decisión:** en Vehículo ya no hay botón Guardar: los cambios se guardan solos un momento después de dejar de escribir (0,8 s), al pulsar "Hecho" en el teclado y al salir de la pestaña. Si algo no es válido se muestra el error y no se guarda. Igual en iOS y Android.

## 2026-12-15 · Ajustes de iOS con formulario nativo
- **Decisión:** en iOS, Ajustes es un `Form` de SwiftUI (`@expo/ui/swift-ui`): secciones agrupadas como en la app Ajustes del iPhone, idioma con lista de selección y botones de copia con iconos. En Android siguen las tarjetas Material (con Material You). Componente `settings-content.tsx` / `.android.tsx` (y `.web.tsx` para la exportación web).

## 2026-12-15 · Duplicar y vista previa (iOS), FAB que se encoge (Android)
- **iOS:** al mantener pulsado un repostaje o un lavado, la tarjeta se levanta y sale el menú con Editar, **Duplicar** y Eliminar. Sin `Link.Preview` de la ficha: el formulario es una hoja modal y su vista previa no se ha podido probar, así que se usa la tarjeta, que es lo que iOS muestra por defecto. Duplicar abre uno nuevo con los mismos datos para hoy (en repostajes, los km se dejan vacíos). Funciones `duplicateRefuelForm` y `duplicateWashForm`.
- **Android:** Duplicar está como acción de accesibilidad (TalkBack); las listas de Material no usan menús contextuales. El FAB se encoge al botón redondo al bajar por la lista y vuelve a mostrar el texto al subir (`useCollapseOnScroll`).
