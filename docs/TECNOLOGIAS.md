# Car-Check: tecnologías y por qué se usan

> Guía para entender el proyecto sin tener que leer todo el código. Está basada en `docs/DECISIONES.md`, `docs/ESTADO.md`, `package.json` y el código actual (SDK 58 de Expo, a 2026-12-09). Si algo cambia, actualízala.

## 1. La app en una frase

Una app personal para llevar el control del coche (un Daewoo Lacetti): **repostajes** con su consumo y gasto, **lavados**, y una **copia de seguridad** de los datos. Los datos viven solo en tu iPhone. Siguiente en el plan: mantenimiento, seguro con aviso y una versión instalable.

## 2. Mapa de tecnologías

| Tecnología | Qué es | Para qué la usamos | Por qué esta y no otra |
|---|---|---|---|
| **React Native** | Forma de crear apps móviles con JavaScript/React que se ven y se sienten nativas | Es la base de la app | Una sola base de código sirve para iPhone y Android; el desarrollo nativo por separado sería el doble de trabajo |
| **Expo** | Conjunto de herramientas y librerías que simplifica React Native | Arrancar el proyecto, probarlo en el móvil y acceder a funciones del teléfono (base de datos, compartir archivos…) | Puedes programar en Windows y probar en iPhone sin Mac ni Xcode |
| **TypeScript** | JavaScript con tipos: avisa de errores antes de ejecutar | Todo el código | Evita errores tontos (por ejemplo, mezclar un texto con un número) y ayuda a Claude y a ti a ver qué datos espera cada función |
| **Expo Router** | Sistema de navegación basado en archivos: cada archivo de `src/app/` es una pantalla | Pestañas, formularios modales y rutas como `refuels/form?id=3` | Menos configuración que React Navigation a mano; es lo recomendado por Expo |
| **SQLite (`expo-sqlite`)** | Base de datos pequeña que vive dentro del móvil | Guardar vehículo, repostajes y lavados | Uso personal, máxima privacidad y coste cero; sin servidor ni cuenta |
| **Migraciones (`PRAGMA user_version`)** | Una lista numerada de cambios del esquema de la base de datos | Añadir tablas nuevas sin perder los datos ya guardados | Sin ellas, cada cambio de la base de datos podría borrar tus datos. Se descartó un ORM (Drizzle) por ser más dependencias para un esquema pequeño |
| **Liquid Glass (`expo-glass-effect`)** | Efecto de cristal de iOS reciente | Tarjetas `GlassCard` y pestañas nativas | Aspecto nativo de iOS sin librerías de terceros. Si no está disponible, hay una tarjeta translúcida de respaldo |
| **`@expo/ui`** | Componentes nativos de SwiftUI (selector de fecha, selector segmentado) | Formularios | Se ven como en iOS y evitan una dependencia extra |
| **`expo-symbols`** | Iconos del sistema de Apple (SF Symbols) | Iconos de las pestañas | Son los iconos oficiales de iOS |
| **`expo-sharing` y `expo-file-system`** | Menú Compartir de iOS y lectura/escritura de archivos | Exportar e importar la copia de seguridad en JSON | Oficiales de Expo, incluidas en Expo Go y sin red |
| **EAS Update** | Servicio de Expo para enviar actualizaciones del código por internet | Abrir la app en Expo Go sin tener el PC encendido (`npm run publish:ios`) | Permite usar la app de verdad mientras se decide la instalación definitiva. A Expo solo sube el código, no tus datos |
| **EAS Build** | Compilación de apps en la nube | Futuro: crear la app instalable | No necesitas un Mac |
| **ESLint** | Revisor automático de estilo y errores | `npx expo lint` | Mantiene el código ordenado y detecta fallos |
| **React Compiler** (opción activada en `app.json`) | Optimiza automáticamente el rendimiento de React | Pantallas más fluidas sin escribir optimizaciones a mano | Viene activado en la plantilla del SDK 58 |

Otras librerías del `package.json` (`react-native-reanimated`, `gesture-handler`, `screens`, `safe-area-context`, `expo-image`, `expo-font`…) vienen con la plantilla de Expo y las usan por debajo las pantallas y la navegación.

## 3. Cómo está organizado el código

```
src/app/         Pantallas (Expo Router): refuels/, washes/, settings/
src/components/  Piezas de interfaz reutilizables (GlassCard, tarjetas, campos…)
src/db/          Acceso a SQLite: esquema (migrations.ts) y consultas
src/lib/         Cálculos y validaciones en funciones puras (stats.ts, backup.ts…)
src/constants/   Tema y colores (paleta verde, modo claro y oscuro)
src/hooks/       Utilidades de React (tema, esquema de color)
docs/            Visión, decisiones y estado del proyecto
```

**Idea clave:** separar tres capas.
1. **Pantalla** (`app/`, `components/`): solo muestra cosas y recoge toques.
2. **Lógica** (`lib/`): calcula y valida, sin saber nada de la pantalla. Es fácil de probar y de cambiar.
3. **Datos** (`db/`): lee y escribe en SQLite.

## 4. Cómo funcionan las piezas importantes

**Consumo (L/100 km)**: se calcula entre dos repostajes marcados como "depósito lleno": litros repostados ÷ km recorridos × 100. Los repostajes parciales entre medias se suman. El consumo medio pondera por km, no hace media de medias. Está en `src/lib/stats.ts`.

**Precio medio del litro**: ponderado por litros (gasto total ÷ litros totales).

**Gasto mensual**: gasto total en combustible ÷ meses naturales desde el primer repostaje. Los lavados todavía no cuentan.

**Una sola pantalla para crear y editar**: `form.tsx` en cada sección. Si recibe `?id=` carga el registro y guarda con `UPDATE`; si no, crea uno nuevo.

**Copia de seguridad**: Ajustes exporta un `.json` y lo abre con el menú Compartir. Al importar se valida todo el archivo; si un solo registro es inválido, no se importa nada, y la importación reemplaza todos los datos en una sola transacción (`src/lib/backup.ts`).

## 5. Decisiones y riesgos a tener presentes

- **Los datos viven solo en el dispositivo.** Si pierdes el móvil o reinstalas, se pierden, salvo que hayas exportado una copia. Haz copias con regularidad.
- **Datos dentro de Expo Go**: no se trasladan solos a otra instalación. Antes de migrar a una app instalable, exporta la copia.
- **Botones de cabecera `unstable_*`**: se usan APIs marcadas como inestables en Expo Router. Revísalas cada vez que se actualice el SDK.
- **Expo cambia mucho entre versiones.** Por eso `AGENTS.md` obliga a Claude a consultar la documentación de la versión instalada antes de tocar APIs de Expo.
- **Decisión pendiente (la más importante):** cómo tener la app instalada de forma fiable.
  - *Opción A, nativa:* cuenta Apple Developer (99 €/año) + EAS Build + TestFlight. Mantiene Liquid Glass y SwiftUI.
  - *Opción B, web/PWA:* exportar a web, alojar en Vercel (gratis) e instalar desde Safari. Obliga a sustituir los componentes nativos de SwiftUI y las pestañas nativas, y a comprobar que `expo-sqlite` funciona en web.
  - Como esta app es de uso personal y de portfolio, la opción A da la mejor experiencia y es la más cercana a publicar en una tienda en el futuro; la B es gratis pero obliga a rehacer parte de la interfaz.

## 6. Cómo trabajamos con Claude en este proyecto

1. Claude lee `docs/ESTADO.md` al empezar y lo actualiza al terminar.
2. Pide un plan antes de cambios grandes, hace commits pequeños y explica cada dependencia nueva.
3. Antes de dar algo por terminado ejecuta: `npx tsc --noEmit` (tipos) y `npx expo lint` (estilo).
4. Las dependencias se añaden con `npx expo install <paquete>`, no con `npm install`, para que la versión sea compatible con el SDK.
5. Cada decisión técnica relevante se anota en `docs/DECISIONES.md`.

## 7. Comandos útiles

| Comando | Qué hace |
|---|---|
| `npx expo start` | Arranca la app para probarla (escanea el QR con Expo Go) |
| `npx tsc --noEmit` | Comprueba los tipos |
| `npx expo lint` | Revisa el código |
| `npx expo install <paquete>` | Instala una librería compatible con el SDK |
| `npx expo-doctor` | Diagnostica problemas de dependencias |
| `npm run publish:ios -- --message "texto"` | Publica la versión actual por EAS Update (rama `preview`) |

## 8. Glosario rápido

- **SDK**: la versión de Expo (ahora la 58). Cada una trae cambios importantes.
- **Expo Go**: app para iPhone que ejecuta tu proyecto sin instalarlo.
- **Compilación nativa (build)**: crear el archivo instalable de la app (`.ipa` en iOS, `.apk`/`.aab` en Android).
- **Dependencia**: una librería externa que usa tu app.
- **Migración**: cambio versionado en la estructura de la base de datos.
- **Función pura**: función que, con los mismos datos de entrada, siempre devuelve lo mismo y no toca nada fuera de ella. Fácil de probar.
- **Commit**: foto guardada del estado del código en Git, con un mensaje que explica qué cambió.
- **TestFlight**: forma oficial de Apple de instalar versiones de prueba en un iPhone.

## 9. Ideas para empezar a trabajar (por orden)

1. Decidir la opción A o B para tener la app instalada (ver apartado 5).
2. Exportar una copia de seguridad antes de cualquier migración.
3. Mantenimiento (aceite y neumáticos) y seguro con aviso de renovación.
4. Adaptar a Android (tablet) cuando esté estable en iPhone.
