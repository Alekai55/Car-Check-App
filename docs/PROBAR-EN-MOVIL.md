# Probar Car-Check en el iPhone y en el Android

Guía paso a paso para ver la app en los dos móviles a la vez mientras se desarrolla (con **Expo Go**) y para instalar la **versión final** cuando esté lista.

Móviles de prueba: iPhone (iOS 27) y Nokia G21 (Android 13).

---

## 1. Preparación (solo la primera vez)

1. **En el iPhone:** instala **Expo Go** desde la App Store.
2. **En el Android:** instala **Expo Go** desde Google Play.
3. Si Expo Go ya estaba instalado, **actualízalo**. Tiene que ser la versión para el SDK 58; si no, al abrir la app sale un aviso de "proyecto incompatible".
4. **En el PC:** abre una terminal (PowerShell) en la carpeta del proyecto y ejecuta una vez:
   ```
   npm install
   ```

## 2. Abrir la app en los dos móviles a la vez

1. Conecta el **PC y los dos móviles a la misma wifi**.
2. En la terminal del PC, dentro de la carpeta del proyecto:
   ```
   npx expo start
   ```
   Aparece un **código QR** en la terminal. Es el mismo para los dos móviles.
3. La primera vez, Windows puede preguntar si deja a **Node.js** usar la red: marca **Redes privadas** y pulsa **Permitir**.
4. **iPhone:** abre la app **Cámara**, apunta al QR y toca el aviso amarillo "Abrir en Expo Go".
5. **Android:** abre **Expo Go** y toca **Scan QR code**. Apunta al mismo QR.
6. Listo: la app se abre en los dos. Cada vez que se guarda un cambio en el código, los dos móviles se recargan solos.

Atajos útiles en la terminal mientras está en marcha:
- `r`: recargar la app en los dos móviles.
- `Ctrl + C`: parar el servidor.

### Si un móvil no conecta
- Comprueba que está en la **misma wifi** que el PC (no en datos móviles ni en una wifi de invitados).
- Prueba el modo túnel, que funciona aunque estén en redes distintas:
  ```
  npx expo start --tunnel
  ```
  La primera vez pide instalar una herramienta (`@expo/ngrok`): responde que sí. Es más lento, pero suele funcionar siempre. Por el túnel solo pasa el código de la app; los datos siguen en el móvil.

### Sin el PC encendido
Ver el punto **5. Usar la app con el PC apagado**.

---

## 3. Qué se ve en Expo Go y qué no

Expo Go ya trae todo lo que usa Car-Check hoy (pestañas nativas, `expo-glass-effect`, `@expo/ui` con SwiftUI y Jetpack Compose, SQLite, compartir y archivos). No hace falta ninguna compilación especial para probar.

| Parte | iPhone (Expo Go) | Android (Expo Go) |
|---|---|---|
| Pestañas inferiores | ✅ Barra de cristal (Liquid Glass) | ✅ Barra Material |
| Tarjetas (`GlassCard`) | ✅ Cristal verde | ✅ Tarjeta sólida (Android no tiene Liquid Glass; es el diseño previsto) |
| Fecha en los formularios | ✅ Selector compacto de iOS | ✅ Diálogo de calendario Material (`date-field.android.tsx`) |
| Tipo y lugar del lavado | ✅ Selector segmentado de iOS | ✅ Botones segmentados Material (`segmented-field.android.tsx`) |
| Botones de cabecera e iconos | ✅ | Se adaptan en el cambio "Adaptar pantallas a Android" |
| Base de datos y copia de seguridad | ✅ | ✅ |
| Nombre, icono y pantalla de inicio propios | ❌ Se ve el de Expo Go | ❌ Se ve el de Expo Go |

Lo único que Expo Go no enseña es el **icono, el nombre y la pantalla de inicio** de Car-Check, porque la app que se abre es Expo Go. Eso solo se ve en la versión instalada (punto 4).

### ¿Hace falta un "development build"?
**Hoy no.** Un *development build* es una versión de Expo Go hecha a medida para la app. Solo hará falta si en el futuro se añade algo que Expo Go no trae, por ejemplo:
- widgets de pantalla de inicio (iOS o Android),
- una librería con código nativo que no sea de Expo,
- notificaciones push desde un servidor (las locales, que son las previstas, sí funcionan).

Si llega ese momento, se puede hacer con los mismos workflows de GitHub Actions, sin pagar.

---

## 4. Cuando tengas una versión final

La app de Expo Go y la app instalada son **apps distintas**: los datos **no pasan solos** de una a otra. Por eso el primer paso es siempre la copia de seguridad.

### Antes de nada (en cada móvil)
1. Abre Car-Check en **Expo Go** > **Ajustes** > **Exportar datos**.
2. Guarda el archivo `car-check-AAAA-MM-DD.json` (iPhone: en Archivos / iCloud Drive; Android: en Google Drive o Descargas).

### iPhone: instalar el `.ipa` con Sideloadly
1. En GitHub: **Actions** > **iOS IPA (sin firmar)** > **Run workflow**. Tarda unos 20-30 minutos.
2. Cuando termine (círculo verde), entra en la ejecución y descarga **car-check-ipa** (un `.zip`). Descomprímelo en el PC: dentro está `car-check.ipa`.
3. Conecta el iPhone al PC por cable y abre **Sideloadly**. Arrastra el `.ipa`, escribe tu Apple ID y pulsa **Start**.
4. En el iPhone, la primera vez:
   - **Ajustes > Privacidad y seguridad > Modo de desarrollador**: activarlo (el iPhone se reinicia).
   - **Ajustes > General > VPN y gestión de dispositivos**: toca tu Apple ID y **Confiar**.
5. Abre Car-Check > **Ajustes** > **Importar copia** y elige el `.json` guardado.
6. Con un Apple ID gratuito la app **caduca a los 7 días**: hay que refrescarla con Sideloadly (tiene refresco automático por wifi si el PC está encendido). Los datos se conservan al refrescar.

### Android: instalar el `.apk`
1. En GitHub: **Actions** > **Android APK** > **Run workflow**. Tarda unos 20-30 minutos.
2. Cuando termine, descarga **car-check-apk** (un `.zip`) y descomprímelo: dentro está `car-check.apk`.
3. Pasa el `.apk` al Nokia (por cable, Google Drive o descargándolo directamente desde el móvil) y ábrelo con la app **Archivos**.
4. Android pedirá permiso para **instalar aplicaciones desconocidas** desde esa app: concédelo e instala. Si sale un aviso de Play Protect, toca **Instalar de todos modos**.
5. Abre Car-Check > **Ajustes** > **Importar copia** y elige el `.json`.

### Para actualizar más adelante
- Repite el workflow e instala el archivo nuevo **encima** del anterior: los datos se conservan.
- Si Android dice "La aplicación no se ha instalado", exporta los datos, desinstala Car-Check, instala la nueva e importa la copia.
- Haz una copia de seguridad (Exportar datos) de vez en cuando: los datos solo viven en el móvil.

---

## 5. Usar la app con el PC apagado

Hay dos formas. Las dos funcionan sin `npx expo start` y sin el PC encendido.

| | Expo Go + publicación automática | App instalada (`.apk` / `.ipa`) |
|---|---|---|
| Cómo llegan los cambios | Solos, unos minutos después de cada cambio en `main` | Hay que instalar un archivo nuevo |
| PC necesario | No | Android: no. iPhone: sí cada 7 días (refresco de Sideloadly) |
| Icono y nombre propios | No (se abre dentro de Expo Go) | Sí |

Recomendación: **Expo Go** en el iPhone para el día a día (no caduca) y en el Android, cualquiera de las dos.

### Expo Go con publicación automática (configurar una sola vez)

Cada vez que se fusiona un cambio en `main`, GitHub publica la app en Expo (workflow **Publicar en Expo Go**). Para eso GitHub necesita una "llave" de tu cuenta de Expo, el **EXPO_TOKEN**.

**1. Cuenta de Expo** (gratis). El proyecto ya está en la cuenta `alekai` de expo.dev. Si no recuerdas la contraseña, entra en https://expo.dev, pulsa **Log in** > **Forgot password**.

**2. Crear el token en Expo**
1. Entra en https://expo.dev con la cuenta `alekai`.
2. Arriba a la derecha, toca tu avatar > **Account settings** > **Access tokens** (directo: https://expo.dev/settings/access-tokens).
3. Comprueba que arriba pone la cuenta `alekai`.
4. Pulsa **Create token**. Nombre: `github-car-check`. Pulsa **Create**.
5. **Copia el token** que aparece (solo se enseña una vez).

**3. Guardarlo en GitHub**
1. Abre el repositorio en GitHub > pestaña **Settings** > **Secrets and variables** > **Actions** (directo: https://github.com/Alekai55/Car-Check-App/settings/secrets/actions/new).
2. Si no se abre el formulario, pulsa el botón verde **New repository secret**.
3. Rellena:
4. **Name:** `EXPO_TOKEN` (así, en mayúsculas). **Secret:** pega el token. Pulsa **Add secret**.

**4. Primera publicación**
1. GitHub > pestaña **Actions** > **Publicar en Expo Go** (a la izquierda) > **Run workflow** > **Run workflow**.
2. Tarda unos 3-5 minutos. Cuando salga el círculo verde, entra en la ejecución: abajo aparecen los enlaces.

**5. Abrirla en los móviles** (iPhone y Android igual)
1. Abre **Expo Go** > pestaña o icono de perfil > **Log in** con la misma cuenta de Expo (`alekai`).
2. En la pantalla de inicio de Expo Go aparece el proyecto **car-check**. Tócalo > rama **preview** > abre la última actualización.
3. Otra forma: en el resumen de la ejecución de GitHub abre el enlace de expo.dev ("Esta versión") y escanea su QR (iPhone: con la Cámara; Android: con "Scan QR code" de Expo Go).

Desde entonces ya no hace falta el PC: cada cambio que entra en `main` se publica solo, y Expo Go lo descarga la siguiente vez que abres la app (si no aparece, ciérrala del todo y vuelve a abrirla).

**A mano, desde el PC** (opcional): `npm run publish:ios -- --message "texto"` y `npm run publish:android -- --message "texto"`.

### Qué llega solo y qué no
- **Llega solo:** todo el código de la app (pantallas, cálculos, textos, colores, imágenes que usan las pantallas).
- **No llega:** lo nativo, que vive en la app instalada: icono, nombre, pantalla de inicio (splash), permisos y librerías nuevas con código nativo. En Expo Go eso da igual (se ve el de Expo Go); en la app instalada hace falta un `.apk` / `.ipa` nuevo.
- La app instalada (`.apk` / `.ipa`) **no** recibe estas publicaciones: lleva el código dentro y funciona sola, sin PC ni internet, pero solo cambia al instalar un archivo nuevo.

### Los datos
- Los datos de Expo Go se guardan en el móvil, dentro de Expo Go. Al publicar una versión nueva **no se borran**.
- Expo Go y la app instalada no comparten datos. Para pasar de una a otra: **Ajustes > Exportar datos** en una e **Importar copia** en la otra.
- A Expo solo se sube el código de la app, nunca tus repostajes ni lavados.

### Si Expo Go dice "proyecto incompatible"
Car-Check usa el **SDK 58**. Actualiza Expo Go desde la App Store / Google Play. Si la tienda todavía no tiene la versión para SDK 58, usa la app instalada (`.apk` / `.ipa`) hasta que salga.
