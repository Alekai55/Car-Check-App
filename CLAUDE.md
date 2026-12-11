# Car-Check

App personal para llevar el control del coche: repostajes, lavados, mantenimiento y documentos con fecha de renovación. Uso personal. **Primero solo iPhone (iOS 27)**; Android (tablet) más adelante.

## Diseño
- Estética Liquid Glass de iOS: pestañas nativas (`expo-router/native-tabs`) y superficies con `expo-glass-effect`.
- Paleta en tonos verdes, definida en `src/constants/theme.ts`. Modo claro y oscuro.

## Contexto del proyecto
- Visión y alcance: `docs/VISION.md`
- Decisiones técnicas y motivos: `docs/DECISIONES.md`
- Estado actual y próximos pasos: `docs/ESTADO.md`

Lee `docs/ESTADO.md` al empezar cada sesión y actualízalo al terminar.

## Stack
- Expo (React Native) + TypeScript, con Expo Router para la navegación
- Datos locales con `expo-sqlite` (sin servidor, sin cuenta)
- Avisos con `expo-notifications` (notificaciones locales)
- Desarrollo en Windows; pruebas en móvil con Expo Go; compilaciones iOS con EAS Build

## Comandos
- `npx expo start`: arranca el servidor de desarrollo (escanear el QR con Expo Go)
- `npx tsc --noEmit`: comprobar tipos
- `npx expo lint`: revisar el código
- `npm run publish:ios -- --message "texto"`: publica la versión actual con EAS Update (rama `preview`) para abrirla en Expo Go sin el PC (`publish:android` para Android)
- Probar en iPhone y Android a la vez, y cómo instalar la versión final: `docs/PROBAR-EN-MOVIL.md`
- `npx expo install <paquete>`: añadir dependencias (versión compatible con el SDK). Ver `AGENTS.md`.

## Reglas de trabajo
- Responde y comenta en español; el código y los nombres de variables, en inglés.
- Cambios pequeños y que se puedan probar en el móvil; un tema por commit.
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
