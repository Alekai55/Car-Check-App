# Cómo funciona Car-Check por dentro

> Guía para entender el proyecto sin leer el código: qué cambios son "nativos", cómo está hecha la app en iOS y en Android, cómo está montado GitHub y cuándo generar el `.apk` y el `.ipa`. Escrita a partir del código y los workflows reales a 2026-12-11 (Expo SDK 58, versión `1.0.0`). Si algo cambia, actualízala.

Índice
1. [¿Cómo sé si un cambio es nativo?](#1-cómo-sé-si-un-cambio-es-nativo)
2. [El código en iOS y en Android](#2-el-código-en-ios-y-en-android)
3. [GitHub: ramas, PR y Actions](#3-github-ramas-pr-y-actions)
4. [Generar el APK y el IPA: qué tener en cuenta y cuándo](#4-generar-el-apk-y-el-ipa-qué-tener-en-cuenta-y-cuándo)

---

## 1. ¿Cómo sé si un cambio es nativo?

### La idea: una caja y su contenido

Una app de Expo tiene **dos capas**:

```mermaid
flowchart TB
  subgraph APP["App instalada en el móvil"]
    direction TB
    JS["🟩 Contenido (JavaScript)<br/>pantallas, cálculos, textos, colores,<br/>imágenes que usa el código"]
    NAT["🟫 Caja nativa (Swift / Kotlin compilado)<br/>nombre, icono, splash, permisos,<br/>librerías con código nativo, versión de Expo"]
    JS --> NAT
  end
```

- **La caja (capa nativa)** se fabrica al **compilar**: es lo que genera el workflow del `.apk` o del `.ipa`. Si cambia algo de la caja, hace falta **instalar un archivo nuevo**.
- **El contenido (capa JavaScript)** es el código de `src/`. Se puede **cambiar sin compilar**: Expo Go lo descarga por internet (EAS Update o `npx expo start`).

**Expo Go** es una "caja" ya fabricada por Expo que trae dentro casi todas las librerías nativas de Expo. Por eso en Expo Go ves al momento cualquier cambio de contenido, pero **nunca** ves los cambios de caja (el icono, el nombre o el splash que ves son los de Expo Go).

### Regla rápida: mira qué archivos toca el cambio

En cada PR de GitHub, pestaña **Files changed**:

| Si el cambio toca… | ¿Es nativo? | Ejemplo real en Car-Check |
|---|---|---|
| Solo `src/**` (pantallas, componentes, `lib`, `db`, `theme.ts`) | **No.** Llega a Expo Go solo | Quitar el botón + de Lavados (PR #10), la pestaña Mantenimiento (PR #13/#14), la animación de entrada (PR #12) |
| Imágenes de `assets/` que se cargan con `require(...)` desde `src/` | **No** | Iconos de pestaña de Android (`assets/images/tabs/*.png`), capas de la animación (`assets/images/intro/*.png`) |
| `app.json` | **Casi siempre sí** | Ver la lista de abajo |
| Imágenes de `assets/` que se usan desde `app.json` | **Sí** | `icon.png`, `expo.icon/`, `android-icon-*.png`, `splash-icon*.png` |
| `package.json` (añadir o actualizar una librería) | **Depende** de si la librería tiene código nativo | Ver abajo |
| Subir de SDK de Expo (`expo` 58 → 59) | **Sí, siempre** | Cambia toda la caja y la versión de Expo Go necesaria |
| `docs/`, `.github/`, `scripts/`, `CLAUDE.md` | **No afecta a la app** | Esta guía |

### Lo que es nativo dentro de `app.json`

Todo lo que se "graba" en la caja al compilar:

| Campo de `app.json` | Qué controla |
|---|---|
| `name` (`Car-Check`) | Nombre bajo el icono |
| `icon`, `ios.icon` (`assets/expo.icon`), `android.adaptiveIcon` | Icono de la app (iOS por capas con Liquid Glass; Android adaptativo y monocromo) |
| `plugins` → `expo-splash-screen` | Pantalla de inicio (color `#1F8A4C`, coche de 200 pt en iOS y 288 dp en Android) |
| `plugins` → `expo-router`, `expo-sqlite`, `expo-sharing`, `expo-status-bar` | Configuran la parte nativa de cada librería |
| `ios.bundleIdentifier`, `android.package` (`com.alekai.carcheck`) | "DNI" de la app. **No cambiarlo nunca**: el sistema lo vería como otra app y los datos se perderían |
| `scheme` (`carcheck`) | Enlaces `carcheck://` que abren la app |
| `orientation`, `userInterfaceStyle` | Solo vertical; modo claro/oscuro automático |
| `android.predictiveBackGestureEnabled` | Gesto de "atrás predictivo" de Android |
| `version` (`1.0.0`) y `runtimeVersion` | Versión de la app. Con `policy: appVersion`, la versión **también decide a qué actualizaciones de EAS se apunta** (ver sección 3) |
| `updates.url` | Dirección de EAS Update |

Hay dos excepciones que **no** son nativas aunque estén en `app.json`: `experiments.reactCompiler` y `experiments.typedRoutes` (afectan al JavaScript), y `extra` (datos que lee el código).

### Librerías: ¿tienen código nativo?

Todas las que empiezan por `expo-` o `react-native-` del `package.json` actual **tienen parte nativa** (`expo-sqlite`, `expo-glass-effect`, `@expo/ui`, `react-native-reanimated`…). Hoy no dan problemas porque **Expo Go ya las trae**. La pregunta útil al añadir una nueva es:

```mermaid
flowchart TD
  A["¿Añades o actualizas una librería?"] --> B{"¿Tiene código nativo?<br/>(expo-*, react-native-*, o lo dice su web)"}
  B -- No --> OK["✅ Solo JavaScript.<br/>Funciona en Expo Go y llega por EAS Update"]
  B -- Sí --> C{"¿Viene incluida en Expo Go<br/>(la instalas con npx expo install)?"}
  C -- Sí --> D["✅ Funciona en Expo Go.<br/>⚠️ En la app instalada hace falta APK/IPA nuevo"]
  C -- No --> E["❌ Expo Go no la puede abrir.<br/>Hace falta development build o APK/IPA"]
```

Ejemplos de lo que pediría compilar en el futuro: **widgets** de iOS o Android, **permisos** nuevos (cámara para fotos del ticket, ubicación de gasolineras), **notificaciones** (`expo-notifications` necesita su plugin en `app.json`), cambiar icono o splash.

### Y en la app instalada, ¿qué pasa con los cambios de código?

Ojo: las apps instaladas (`.apk` / `.ipa`) **no reciben** las publicaciones de EAS Update (no tienen canal configurado; está decidido así en `DECISIONES.md` para no romperlas). O sea:

| Dónde usas la app | Cambio solo de código (`src/`) | Cambio nativo |
|---|---|---|
| **Expo Go** | Llega solo a los pocos minutos de fusionar en `main` | No se ve (o, si es una librería que Expo Go no trae, la app falla) |
| **App instalada** | **No llega**: hay que instalar un `.apk` / `.ipa` nuevo | Hay que instalar un `.apk` / `.ipa` nuevo |

---

## 2. El código en iOS y en Android

### Una sola app, dos caras

```mermaid
flowchart TB
  subgraph COMUN["Compartido (se escribe una vez)"]
    APP["src/app/ — pantallas y navegación"]
    LIB["src/lib/ — cálculos: consumo, gasto, validaciones, formato"]
    DB["src/db/ — base de datos SQLite y copia de seguridad"]
    THEME["src/constants/theme.ts — paleta verde clara y oscura"]
  end
  subgraph COMP["src/components/ — piezas de interfaz"]
    SHARED["Mismo archivo para los dos<br/>(con pequeños 'si es iOS…')"]
    SPLIT["Archivo distinto por sistema<br/>date-field · segmented-field"]
  end
  COMUN --> COMP
  COMP --> IOS["📱 iPhone<br/>Liquid Glass + SwiftUI"]
  COMP --> AND["🤖 Android<br/>Material 3 + Jetpack Compose"]
```

### Las carpetas

```
src/
├── app/                   Pantallas (cada archivo es una pantalla — Expo Router)
│   ├── _layout.tsx        Raíz: tema claro/oscuro, base de datos, animación de entrada y pestañas
│   ├── index.tsx          Redirige a Repostajes al abrir
│   ├── refuels/           Repostajes: lista (index) y formulario (form)
│   ├── washes/            Lavados: lista y formulario
│   ├── maintenance/       Mantenimiento: cartel "en mantenimiento" de momento
│   └── settings/          Ajustes: datos del coche y copia de seguridad
├── components/            Piezas reutilizables (tarjetas, botones, campos…)
├── constants/theme.ts     Colores, espaciados y radios
├── db/                    Tablas, migraciones y consultas SQLite
├── hooks/                 useTheme (colores según claro/oscuro)
└── lib/                   Cálculos puros, sin interfaz (se pueden probar solos)
```

**Todo `src/app/`, `src/lib/`, `src/db/` y `theme.ts` es idéntico en los dos sistemas.** Las pantallas no preguntan en qué sistema están: usan componentes, y son los componentes los que se adaptan.

### Las tres formas de adaptarse a cada sistema

| Forma | Cuándo se usa | Dónde está |
|---|---|---|
| **Archivo aparte** `componente.android.tsx` | El control es de otra tecnología en cada sistema (SwiftUI no existe en Android) | `date-field.tsx` (iOS) / `date-field.android.tsx`; `segmented-field.tsx` (iOS) / `segmented-field.android.tsx` |
| **`Platform.OS` / `Platform.select`** dentro del archivo | Diferencias pequeñas | `tab-stack.tsx` (cabecera), `header-items.tsx` (botones de cabecera), `backup-section.tsx` (texto "iCloud Drive" / "Google Drive"), `intro-animation.tsx` (tamaño inicial del coche) |
| **Preguntar si existe la función** | Algo que solo hay en iOS reciente | `glass-card.tsx`: `isLiquidGlassAvailable()` → cristal en iOS 26+, tarjeta con borde en el resto |

Sobre los archivos aparte: cuando existe `x.android.tsx`, Android usa ese y **iOS usa `x.tsx`** (el que no lleva sufijo). En este repo el archivo sin sufijo es el de iOS; no hay ningún `.ios.tsx`. Los dos archivos tienen exactamente la misma "forma" (mismas props), así que la pantalla del formulario los usa sin saber cuál le ha tocado.

### Pieza a pieza: cómo se ve hoy

| Pieza | iPhone (iOS 27) | Android (Nokia G21 / tablet) | Archivo |
|---|---|---|---|
| Barra de pestañas | `UITabBar` de cristal que se encoge al hacer scroll; iconos SF Symbols (`fuelpump`, `drop`…) | Barra de navegación Material; iconos Material en PNG, contorno y **relleno al seleccionar** | `app-tabs.tsx` (mismo archivo: `sf` para iOS, `src` para Android) |
| Cabecera | Título grande que se encoge, transparente (cristal) | Cabecera sólida del color de fondo, título de 24 px | `tab-stack.tsx` |
| Botones de cabecera (Guardar, Cancelar) | Botones nativos `UIBarButtonItem` con cápsula de cristal | Botones de texto en mayúsculas con ripple; "Cancelar" se oculta (ya está la flecha atrás) | `header-items.tsx` |
| Tarjetas | `GlassView`: cristal teñido de verde | Tarjeta blanca/oscura con borde verde suave | `glass-card.tsx` |
| Campo de fecha | `DatePicker` compacto de **SwiftUI** | Fecha en una "pastilla"; al tocarla, diálogo de calendario **Material 3** (Jetpack Compose) | `date-field(.android).tsx` |
| Opciones (tipo y lugar del lavado) | `Picker` segmentado de **SwiftUI** | `SegmentedButton` de **Material 3** (Jetpack Compose) | `segmented-field(.android).tsx` |
| Botón "Añadir" | Botón verde dentro de la lista | Igual (el FAB de Material está pendiente) | `primary-button.tsx` |
| Eliminar | Pulsación larga → alerta de confirmación | Igual, alerta del sistema (con estilo Android) | pantallas `index.tsx` |
| Colores | Paleta verde de `theme.ts` | Misma paleta (Material You pendiente) | `theme.ts` |
| Animación de entrada | Compartida; arranca con el coche a 200 pt | Compartida; arranca más pequeña (el splash de Android recorta en círculo) | `intro-animation.tsx` |

### Semejanzas

- **Mismos datos y misma lógica**: la base de datos `car-check.db`, los cálculos de consumo y gasto, las validaciones y el formato de la copia de seguridad son el mismo código. Un `.json` exportado en el iPhone se importa en Android y al revés.
- **Mismas pantallas y misma navegación**: cuatro pestañas (Repostajes, Lavados, Mantenimiento, Ajustes) y formularios que se abren encima.
- **Todo es nativo de verdad**: no se "dibuja" una imitación. Las pestañas, los selectores y la fecha son los controles reales de cada sistema (por eso se ven como el resto del móvil).
- **Misma paleta verde**, modo claro y oscuro automático.

### Diferencias principales

1. **Material visual**: iOS usa **cristal** (Liquid Glass) en barra, cabecera, tarjetas y botones. Android usa **superficies sólidas** con color y bordes, como pide Material.
2. **Controles de formulario**: SwiftUI en iOS, Jetpack Compose en Android. Por eso son dos archivos distintos.
3. **Cabecera**: grande y transparente en iOS; compacta y sólida en Android.
4. **Iconos**: SF Symbols (de Apple) frente a Material Symbols (de Google).
5. **Navegación atrás**: en Android hay flecha y gesto del sistema, así que sobra "Cancelar".

### Límites de cada uno

**iOS**
- Liquid Glass solo existe en **iOS 26 o superior**; en versiones anteriores sale la tarjeta de respaldo.
- Los botones nativos de cabecera usan una función marcada como **`unstable_`** en Expo Router: podría cambiar de nombre en un SDK futuro.
- Sin pagar Apple Developer, la app instalada **caduca a los 7 días** y como mucho 3 apps a la vez con Sideloadly (ver sección 4).
- Widgets, Live Activities o Siri necesitan código nativo propio: no funcionarían en Expo Go.

**Android**
- No hay título grande ni cabecera transparente (se solaparía con el contenido), por eso es sólida.
- No hay cristal: la tarjeta es la de respaldo. Pendiente: tarjeta Material "de verdad", **FAB**, **Material You** (colores del fondo de pantalla) y "Deshacer" al borrar.
- La barra de pestañas de Material admite **5 pestañas como máximo** (hoy hay 4).
- En tablet aún se ve como un móvil grande (falta barra lateral y dos columnas).
- El `.apk` va firmado con la clave de pruebas de Expo: vale para instalar a mano, no para Google Play.

**Los dos (con Expo Go)**
- Solo funcionan las librerías nativas que Expo Go trae. Hoy no es un problema.
- No se ven el icono, el nombre ni el splash propios.

---

## 3. GitHub: ramas, PR y Actions

### Cómo está ahora (11-12-2026)

- **`main`**: la versión buena. Todo lo que entra aquí se publica en Expo Go.
- **Ramas `claude/...`**: una por cada tarea que hago. De ellas sale un **pull request (PR)** hacia `main`.
- **PR**: 16 en total. 15 fusionados (#1–#15) y **1 abierto: #16** (solo cambia `docs/ESTADO.md`).
- Quedan **12 ramas antiguas** ya fusionadas (`claude/project-thread-…`, `fix-ruta-inicial`). No molestan; se pueden borrar cuando quieras desde la pestaña *Branches*.

### El recorrido de un cambio

```mermaid
sequenceDiagram
  participant C as Claude
  participant R as Rama claude/…
  participant PR as Pull request
  participant APK as Workflow "Android APK"
  participant AM as Workflow "Auto-merge"
  participant M as main
  participant EX as Workflow "Publicar en Expo Go"
  participant M2 as 📱 Expo Go

  C->>R: commit + push
  C->>PR: abre el PR
  PR->>APK: si toca la app, compila Android (~20 min)
  APK-->>AM: "he terminado" (bien o mal)
  AM->>AM: ¿todas las comprobaciones en verde?
  AM->>M: sí → fusiona (squash) y borra la rama
  AM->>EX: si el PR toca la app, lo lanza
  EX->>M2: eas update → rama preview
```

### Qué es GitHub Actions (en general)

Son **robots que GitHub ejecuta en sus máquinas** cuando pasa algo en el repositorio. Cada robot es un archivo `.yml` en `.github/workflows/`. Las piezas de un workflow:

| Pieza | Qué es | Ejemplo |
|---|---|---|
| `name` | Nombre que ves en la pestaña **Actions** | `Android APK` |
| `on` (disparador) | Cuándo se ejecuta | `workflow_dispatch` = botón **Run workflow**; `pull_request` = al abrir/actualizar un PR; `push` = al entrar commits en una rama; `workflow_run` = cuando termina otro workflow |
| `paths` | Filtro: solo si el cambio toca estos archivos | `src/**`, `app.json`… |
| `jobs` | Trabajos. Cada uno corre en una máquina limpia | `build`, `publish`, `automerge` |
| `runs-on` | Qué máquina | `ubuntu-latest` (Linux) o `xcode-27` (Mac con Xcode) |
| `steps` | Pasos en orden. `uses:` usa una acción ya hecha; `run:` ejecuta comandos | `uses: actions/checkout@v4` descarga el código |
| `secrets` | Contraseñas guardadas en GitHub, que no se ven en el código | `EXPO_TOKEN` |
| `artifact` | Archivo que deja la ejecución para descargar (14 días aquí) | `car-check-apk`, `car-check-ipa` |
| Resumen | Texto que el workflow escribe al final de la ejecución | Los enlaces de Expo Go |

Coste: en un repositorio privado con el plan gratuito hay un cupo de minutos al mes, y los minutos en **Mac** gastan el cupo mucho más deprisa que los de Linux ([cómo se cuentan](https://docs.github.com/en/billing/concepts/product-billing/github-actions)). Por eso el `.ipa` no se compila en cada PR.

### Los cuatro workflows del repo

#### 1. `Android APK` (`android-apk.yml`)

| | |
|---|---|
| **Cuándo** | A mano (**Run workflow**) **y** en cada PR que toque `src/`, `assets/`, `app.json`, `package.json`, `package-lock.json` o el propio workflow |
| **Máquina** | Linux, máx. 90 min (suele tardar ~20) |
| **Secretos** | Ninguno |
| **Resultado** | Artefacto `car-check-apk` (un `.zip` con `car-check.apk`), 14 días |

Pasos:
1. Descarga el código, instala Node 22, Java 17 y Gradle.
2. `npm ci`: instala las librerías exactas del `package-lock.json`.
3. `expo prebuild --platform android --clean`: **fabrica la caja nativa** (carpeta `android/`) a partir de `app.json`. Esa carpeta no está en el repo: se genera cada vez.
4. Pone el **`versionCode`** = número de ejecución. Así cada APK es "más nuevo" que el anterior y se instala encima.
5. `gradlew assembleRelease`: compila para todos los procesadores (móviles ARM y tablets x86).
6. **Verifica** firma, alineado y datos del APK; si algo está mal, falla en vez de darte un APK que Android rechace.
7. Sube el `.apk`.

Además sirve de **comprobación**: si un PR rompe la compilación de Android, sale en rojo y no se fusiona.

#### 2. `iOS IPA (sin firmar)` (`ios-ipa.yml`)

| | |
|---|---|
| **Cuándo** | **Solo a mano** (y en PR que cambien este mismo archivo) |
| **Máquina** | Mac con Xcode 27, máx. 60 min |
| **Secretos** | Ninguno (no firma: firma Sideloadly con tu Apple ID) |
| **Resultado** | Artefacto `car-check-ipa` (`car-check.ipa`), 14 días |

Pasos: código → Node 22 → `npm ci` → `expo prebuild --platform ios` (fabrica `ios/`) → `pod install` (librerías nativas de iOS) → `xcodebuild` **sin firma** → mete la `.app` en una carpeta `Payload` y la comprime como `.ipa`.

Importante: como no se compila en cada PR, **un cambio puede romper la compilación de iOS sin que nadie se entere** hasta que lanzas este workflow.

#### 3. `Publicar en Expo Go` (`eas-update.yml`)

| | |
|---|---|
| **Cuándo** | Cuando `Auto-merge` fusiona un PR que toca la app, en cada push a `main` que toque `src/`, `assets/`, `app.json`, `package.json` o `package-lock.json` (por ejemplo, una fusión a mano), y a mano |
| **Máquina** | Linux, máx. 30 min |
| **Secretos** | `EXPO_TOKEN` (ya configurado: las últimas ejecuciones han ido bien). Sin él, avisa y termina sin error |
| **Resultado** | Nueva versión en la rama `preview` de EAS Update + enlaces en el resumen |

Pasos: comprueba el token → código y Node → instala la herramienta `eas` → `npm ci` → crea el canal `preview` si no existe → `eas update --branch preview` (iOS y Android) con el mensaje del commit → escribe el enlace fijo `exp://u.expo.dev/…?channel-name=preview&runtime-version=1.0.0` y el enlace con QR.

Si dos fusiones llegan seguidas, cancela la publicación anterior y deja solo la última (`concurrency`).

Ojo con la versión: el enlace fijo lleva `runtime-version=1.0.0` escrito a mano en el workflow (`RUNTIME_VERSION`). Si algún día se sube `version` en `app.json`, hay que cambiarlo también ahí.

#### 4. `Auto-merge` (`auto-merge.yml`)

| | |
|---|---|
| **Cuándo** | Al abrir/actualizar un PR (`pull_request`) **y** al terminar `Android APK` o `iOS IPA` en un PR (`workflow_run`) |
| **Solo actúa si** | La rama empieza por `claude/`, es de este repositorio y el PR **no es borrador** |
| **Máquina** | Linux, máx. 5 min |
| **Secretos** | Ninguno: usa el permiso automático de GitHub (`github.token`) para fusionar |
| **Resultado** | Fusiona en `main` (squash: todo el PR queda como un commit), borra la rama y, si el PR toca la app, lanza `Publicar en Expo Go` |

Pasos: espera 45 s a que arranquen las demás comprobaciones → busca el PR → mira todas las comprobaciones del último commit: si **alguna falla**, no fusiona (y sale en rojo); si **alguna sigue en marcha**, no hace nada y espera a que el workflow que termina lo vuelva a llamar; si **todo está en verde**, fusiona.

No descarga ni ejecuta el código del PR (solo habla con la API de GitHub), por seguridad.

Por qué lanza `Publicar en Expo Go` él mismo: lo que fusiona el permiso automático de GitHub no dispara otros workflows con `push` (GitHub lo evita para que no se encadenen sin fin).

Historia: al principio se disparaba con `pull_request_target` y acababa en **"startup failure"**, porque desde el 2 de diciembre de 2026 GitHub bloquea ese disparador por defecto en repositorios públicos. Los PR que solo tocaban documentos se quedaban abiertos. Ahora usa `pull_request`, que funciona igual para ramas de este mismo repositorio.

### Para revisar un cambio antes de que se fusione

Pídeme el PR **como borrador**: el auto-merge no toca los borradores. Y cualquier cambio fusionado se deshace con el botón **Revert** del PR.

---

## 4. Generar el APK y el IPA: qué tener en cuenta y cuándo

### ¿Cuándo hace falta?

```mermaid
flowchart TD
  A["Ha entrado un cambio en main"] --> B{"¿Usas la app en Expo Go<br/>o instalada?"}
  B -- Expo Go --> C{"¿Es nativo?<br/>(sección 1)"}
  C -- No --> D["✅ Nada que hacer: llega solo"]
  C -- Sí --> E["Se verá solo en la app instalada.<br/>Genera APK/IPA cuando quieras verlo"]
  B -- Instalada --> F["Genera APK/IPA nuevo<br/>si quieres tener el cambio<br/>(los cambios de código tampoco llegan solos)"]
```

Recomendación práctica:
- **Día a día y pruebas**: Expo Go. Se actualiza solo y no caduca.
- **Genera APK/IPA** cuando: (a) haya un cambio **nativo** que quieras ver (icono, splash, permisos, librería nueva, nuevo SDK); (b) junte varias mejoras y quieras la versión "de verdad" instalada; (c) en iPhone, si se pasa la caducidad de 7 días y no la refrescaste.
- No hace falta compilar en cada cambio: agrupa.

### Antes de instalar (los dos sistemas)

1. **Exporta los datos**: Ajustes > **Exportar datos** (`car-check-AAAA-MM-DD.json`). Expo Go y la app instalada **no comparten datos**, y si hay que desinstalar se pierden.
2. Comprueba que el workflow terminó en **verde** antes de descargar.
3. El artefacto **se borra a los 14 días**: descárgalo y guárdalo si quieres conservarlo.

### Android (`.apk`)

| Tema | Qué saber |
|---|---|
| **Cómo** | Actions > **Android APK** > **Run workflow**, o descárgalo de la ejecución del último PR que tocó la app (ya está compilado) |
| **Actualizar** | Instala el nuevo **encima**: el `versionCode` crece en cada ejecución y los datos se conservan |
| **Si dice "La aplicación no se ha instalado"** | Normalmente es un APK más antiguo que el instalado o con otra firma. Exporta datos → desinstala → instala → importa |
| **Firma** | Clave de pruebas que crea `expo prebuild`. Vale para instalar a mano; no para Google Play. El paso "Verificar firma" de la ejecución muestra el certificado si hay que comparar |
| **Avisos** | "Instalar apps desconocidas" (permitirlo a Archivos) y Play Protect → "Instalar de todos modos" |
| **No caduca** | Funciona para siempre sin el PC |

### iPhone (`.ipa` con Sideloadly)

| Tema | Qué saber |
|---|---|
| **Cómo** | Actions > **iOS IPA (sin firmar)** > **Run workflow** (~20-30 min) → descomprimir → Sideloadly con el iPhone por cable |
| **Primera vez** | Modo de desarrollador activado y **Confiar** en tu Apple ID (Ajustes > General > VPN y gestión de dispositivos) |
| **Caduca a los 7 días** | Con Apple ID gratuito. Refresca con Sideloadly antes (tiene refresco automático por wifi con el PC encendido). Si caduca, la app no abre, pero **los datos siguen**: al refrescar vuelven |
| **Actualizar** | Instala el `.ipa` nuevo **encima** con el mismo Apple ID: los datos se conservan. **No borres la app** antes, o se pierden |
| **Límites** | Máx. 3 apps instaladas así a la vez con un Apple ID gratuito |
| **Firma** | El workflow no firma; firma Sideloadly con tu Apple ID en el PC |
| **Riesgo** | Como el `.ipa` no se compila en cada PR, puede fallar la primera vez después de muchos cambios. Si sale en rojo, pásame el enlace de la ejecución |

### Versión

- `app.json` → `version: "1.0.0"`. Hoy **no hace falta subirla** para instalar una versión nueva: Android usa el `versionCode` automático e iOS se reinstala encima.
- Si algún día se sube (por ejemplo a `1.1.0`): Expo Go necesitará el enlace con la nueva `runtime-version`, y hay que cambiar `RUNTIME_VERSION` en `eas-update.yml`.
- **Nunca** cambiar `com.alekai.carcheck` (`bundleIdentifier` / `package`): sería otra app y sin datos.

### Lista corta

- [ ] Exporté los datos.
- [ ] El cambio que quiero ver ya está en `main` (PR fusionado).
- [ ] Workflow en verde y artefacto descargado (menos de 14 días).
- [ ] Android: instalo encima. iPhone: Sideloadly con el mismo Apple ID, sin borrar la app.
- [ ] iPhone: apunto cuándo caduca (7 días) o dejo el refresco automático activo.
- [ ] Si algo falla: importar la copia `.json`.
