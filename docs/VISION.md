# Visión: Car-Check

## Problema
Las fechas y datos del coche (aceite, neumáticos, seguro, repostajes) se apuntan en notas u hojas sueltas que se pierden o se olvidan.

## Para quién
Para mí, en mi iPhone (uso diario) y en mi tablet Android. Uso personal; no se publica.

También es un banco de pruebas: la misma app aprovechando lo mejor del diseño de cada sistema (Liquid Glass en iOS, Material 3 en Android) para comparar cómo resuelve cada uno lo mismo.

Coche: Daewoo Lacetti.

## Qué debe resolver
- Saber de un vistazo cuándo toca renovar el seguro o hacer la próxima revisión.
- Registrar repostajes en pocos segundos y ver el consumo real y el gasto medio al mes.
- Tener el historial de mantenimiento en un solo sitio.

## Versión 1 (alcance mínimo)
Se construye de menos a más. Primera entrega: vehículo, repostajes y lavados.

1. Un vehículo (matrícula, modelo, km actuales).
2. Repostajes: fecha, litros, precio por litro, km del cuentakilómetros, indicador de depósito lleno.
3. Lavados: fecha, tipo (exterior, interior, completo), precio, lugar (túnel, a mano, boxes…) y notas.
4. Estadísticas: consumo medio (L/100 km), precio medio del litro y gasto medio mensual.
5. Mantenimiento: tipo (aceite, neumáticos, otro), fecha y km.
6. Seguro: fecha de renovación con aviso previo.

## Fuera de la versión 1
- Varios vehículos
- Copia de seguridad o sincronización entre dispositivos
- Fotos de facturas
- Android Auto / CarPlay
- Versión web

## Principios
- Simple y rápida de usar: registrar un repostaje en menos de 20 segundos.
- Los datos viven en mi dispositivo.
- Crecer por pasos, sin rehacer lo anterior.
- Cada sistema con su diseño nativo; la lógica y los datos, compartidos.

## Ideas para más adelante
- ITV y otros documentos con vencimiento
- Recordatorios por kilómetros (por ejemplo, aceite cada 15.000 km)
- Exportar a CSV
- Varios vehículos
- Copia de seguridad

## Preguntas abiertas
- ¿Qué más datos quiero guardar? (neumáticos por eje, averías, peajes, parking)
- ¿Quiero avisos por fecha, por kilómetros o por ambos?
