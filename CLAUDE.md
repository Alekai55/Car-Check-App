# Car-Check

App personal para llevar el control del coche: repostajes, lavados, mantenimiento y documentos con fecha de renovación. Uso personal. **iOS (iPhone, iOS 27) y Android (tablet) a la vez**, cada uno con su propio diseño nativo: misma lógica y datos, interfaz distinta. Ver `docs/PLATAFORMAS.md`.

## Diseño
- iOS: Liquid Glass. Pestañas nativas (`expo-router/native-tabs`), superficies con `expo-glass-effect`, controles SwiftUI (`@expo/ui/swift-ui`).
- Android: Material 3 Expressive. Mismas pestañas nativas (barra Material), controles Jetpack Compose (`@expo/ui/jetpack-compose`), FAB, Material You.
- Paleta en tonos verdes, definida en `src/constants/theme.ts`. Modo claro y oscuro.
- Cuando el diseño difiere: `componente.ios.tsx` / `componente.android.tsx` con la misma API. Las pantallas no preguntan por el sistema.

## Contexto del proyecto
- Visión y alcance: `docs/VISION.md`
- Diseño por sistema y comparativa: `docs/PLATAFORMAS.md`
- Decisiones técnicas y motivos: `docs/DECISIONES.md`
- Estado actual y próximos pasos: `docs/ESTADO.md`
- Guía para el usuario (nativo vs. código, iOS/Android, GitHub y workflows, cuándo generar APK/IPA): `docs/COMO-FUNCIONA.md`

Lee `docs/ESTADO.md` al empezar cada sesión y actualízalo al terminar.

## Stack
- Expo (React Native) + TypeScript, con Expo Router para la navegación
- Datos locales con `expo-sqlite` (sin servidor, sin cuenta)
- Avisos con `expo-notifications` (notificaciones locales)
- Desarrollo en Windows; pruebas en móvil con Expo Go; app instalada con GitHub Actions (`.ipa` para Sideloadly en iOS, `.apk` en Android)

## Comandos
- `npx expo start`: arranca el servidor de desarrollo (escanear el QR con Expo Go)
- `npx tsc --noEmit`: comprobar tipos
- `npx expo lint`: revisar el código
- `npm test`: pruebas de los cálculos de `src/lib/` (Jest)
- `npm run publish:ios -- --message "texto"`: publica la versión actual con EAS Update (rama `preview`) para abrirla en Expo Go sin el PC (`publish:android` para Android). Al fusionar en `main` se publica solo (workflow `Publicar en Expo Go`, necesita el secreto `EXPO_TOKEN`)
- Probar en iPhone y Android a la vez, y cómo instalar la versión final: `docs/PROBAR-EN-MOVIL.md`
- `npx expo install <paquete>`: añadir dependencias (versión compatible con el SDK). Ver `AGENTS.md`.

## Reglas de trabajo
- Responde y comenta en español; el código y los nombres de variables, en inglés.
- Cambios pequeños y que se puedan probar en el móvil; un tema por commit.
- Cada cambio de interfaz se piensa para los dos sistemas: o se comparte, o se hace la versión de cada uno. Anotar lo aprendido en `docs/PLATAFORMAS.md`.
- Antes de añadir una dependencia nueva, explica para qué sirve y qué alternativa hay.
- Toda la lógica de cálculo (consumo, gasto mensual) va en funciones puras de `src/lib/`, separadas de las pantallas.
- Los datos del usuario no salen del dispositivo. No añadir analítica ni servicios externos sin consultarlo.
- Cada decisión técnica relevante se anota en `docs/DECISIONES.md`.

## Estructura
```
src/app/        pantallas (Expo Router)
src/constants/  tema y colores
src/db/         esquema y consultas SQLite
src/lib/        cálculos (consumo, gasto, avisos)
src/components/ componentes reutilizables
docs/           visión, decisiones, estado
```
