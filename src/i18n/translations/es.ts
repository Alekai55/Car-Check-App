/**
 * Spanish: the source language. Every other language must define the same keys
 * (TypeScript checks it). `{name}` is replaced by a parameter; `{ one, other }`
 * picks the plural form from the `count` parameter.
 */
export const es = {
  // Common
  'common.save': 'Guardar',
  'common.cancel': 'Cancelar',
  'common.delete': 'Eliminar',
  'common.accept': 'Aceptar',
  'common.saved': 'Guardado',
  'common.loading': 'Cargando…',
  'common.date': 'Fecha',
  'common.optional': '{label} (opcional)',
  'common.edit': 'Editar',
  'common.next': 'Siguiente',
  'common.done': 'OK',
  'common.undo': 'Deshacer',
  'common.review': 'Revisar',
  'row.hint': 'Toca para editar. Desliza a la izquierda para eliminar.',

  // Tabs
  'tabs.refuels': 'Repostajes',
  'tabs.washes': 'Lavados',
  'tabs.maintenance': 'Mantenimiento',
  'tabs.vehicle': 'Vehículo',

  // Refuels
  'refuels.title': 'Repostajes',
  'refuels.sheetTitle': 'Repostaje',
  'refuels.new': 'Nuevo repostaje',
  'refuels.edit': 'Editar repostaje',
  'refuels.add': 'Añadir repostaje',
  'refuels.emptyTitle': 'Sin repostajes',
  'refuels.emptyMessage': 'Apunta el primero: fecha, litros, precio y kilómetros.',
  'refuels.count': { one: '{count} repostaje', other: '{count} repostajes' },
  'refuels.liters': 'Litros',
  'refuels.pricePerLiter': 'Precio por litro (€)',
  'refuels.odometer': 'Kilómetros del cuentakilómetros',
  'refuels.fullTank': 'Depósito lleno',
  'refuels.fullBadge': 'Lleno',
  'refuels.total': 'Total',
  'refuels.totalPaid': 'Total pagado (€)',
  'refuels.kmConflictTitle': 'Revisa los kilómetros',
  'refuels.kmConflict': 'El repostaje del {date} ya tenía más kilómetros ({km}). ¿Guardar igualmente?',
  'refuels.saveAnyway': 'Guardar igualmente',
  'refuels.deleted': 'Repostaje eliminado',
  'refuels.deleteTitle': 'Eliminar repostaje',
  'refuels.deleteConfirm': '¿Eliminar el repostaje del {date}?',
  'refuels.deleteButton': 'Eliminar repostaje',

  // Refuel stats
  'stats.avgConsumption': 'Consumo medio',
  'stats.needTwoFull': 'Faltan 2 depósitos llenos',
  'stats.lastConsumption': 'Último: {value}',
  'stats.avgPrice': 'Precio medio',
  'stats.thisMonth': 'Este mes',
  'stats.monthlyAverage': 'Media mensual',

  // Washes
  'washes.title': 'Lavados',
  'washes.sheetTitle': 'Lavado',
  'washes.new': 'Nuevo lavado',
  'washes.edit': 'Editar lavado',
  'washes.add': 'Añadir lavado',
  'washes.emptyTitle': 'Sin lavados',
  'washes.emptyMessage': 'Apunta el día que lavas el coche.',
  'washes.last': 'Último lavado',
  'washes.count': { one: '{count} lavado', other: '{count} lavados' },
  'washes.type': 'Tipo',
  'washes.place': 'Lugar',
  'washes.price': 'Precio (€)',
  'washes.notes': 'Notas',
  'washes.notesPlaceholder': 'Cera, aspirado, llantas…',
  'washes.deleted': 'Lavado eliminado',
  'washes.deleteTitle': 'Eliminar lavado',
  'washes.deleteConfirm': '¿Eliminar el lavado del {date}?',
  'washes.deleteButton': 'Eliminar lavado',
  'washes.type.exterior': 'Exterior',
  'washes.type.interior': 'Interior',
  'washes.type.full': 'Completo',
  'washes.place.tunnel': 'Túnel',
  'washes.place.self_service': 'Boxes',
  'washes.place.hand': 'A mano',

  // Relative time
  'ago.today': 'hoy',
  'ago.yesterday': 'ayer',
  'ago.days': { one: 'hace {count} día', other: 'hace {count} días' },
  'ago.weeks': { one: 'hace {count} semana', other: 'hace {count} semanas' },
  'ago.months': { one: 'hace {count} mes', other: 'hace {count} meses' },
  'ago.years': { one: 'hace {count} año', other: 'hace {count} años' },

  // Maintenance (placeholder)
  'maintenance.title': 'Mantenimiento',
  'maintenance.placeholderTitle': 'En mantenimiento',
  'maintenance.placeholderLead': 'Aquí apuntarás lo que le haces al coche en el taller. De momento, esto es lo que viene:',
  'maintenance.logoLabel': 'Logo de Car-Check a medio completar',
  'maintenance.oil': 'Cambio de aceite',
  'maintenance.oilDetail': 'Fecha, km y próximo cambio',
  'maintenance.tires': 'Neumáticos',
  'maintenance.tiresDetail': 'Cambios, presiones y rotaciones',
  'maintenance.itv': 'Revisiones e ITV',
  'maintenance.itvDetail': 'Con aviso antes de que caduquen',

  // Settings and vehicle
  'settings.title': 'Ajustes',
  'vehicle.title': 'Vehículo',
  'vehicle.yourCar': 'Tu coche',
  'vehicle.section': 'Vehículo',
  'vehicle.model': 'Modelo',
  'vehicle.modelPlaceholder': 'Seat Ibiza',
  'vehicle.plate': 'Matrícula',
  'vehicle.currentKm': 'Kilómetros actuales',
  'vehicle.kmPlaceholder': 'Ej. 185000',

  // Language
  'welcome.title': 'Te damos la bienvenida a Car-Check',
  'welcome.lead': 'Empieza con los datos de tu coche. Podrás cambiarlos cuando quieras en la pestaña Vehículo.',
  'welcome.start': 'Empezar',
  'welcome.import': 'Tengo una copia de seguridad',

  'language.section': 'Idioma',
  'language.system': 'Igual que el sistema',

  // Backup
  'backup.section': 'Copia de seguridad',
  'backup.description': 'Guarda todos tus datos en un archivo (por ejemplo en {cloud}) para no perderlos al cambiar de móvil o de app.',
  'backup.export': 'Exportar datos',
  'backup.import': 'Importar copia',
  'backup.dialogTitle': 'Guardar copia de Car-Check',
  'backup.exportFailed': 'No se pudo exportar',
  'backup.importFailed': 'No se pudo importar',
  'backup.invalidTitle': 'Copia no válida',
  'backup.importTitle': 'Importar copia',
  'backup.importConfirm': 'Se reemplazarán TODOS los datos actuales por los de la copia ({summary}). Esto no se puede deshacer.',
  'backup.replace': 'Reemplazar',
  'backup.importedTitle': 'Copia importada',
  'backup.imported': 'Se han cargado {summary}.',
  'backup.summary': '{refuels} y {washes}',

  // Validation errors
  'error.dateFuture': 'La fecha no puede ser futura.',
  'error.refuelLiters': 'Escribe los litros, o el precio y el total pagado.',
  'error.refuelLitersHigh': 'Revisa los litros: parecen demasiados.',
  'error.refuelPrice': 'Escribe el precio por litro (por ejemplo 1,459).',
  'error.refuelPriceHigh': 'Revisa el precio: es por litro, no el total.',
  'error.refuelKm': 'Escribe los km del cuentakilómetros.',
  'error.washPrice': 'El precio debe ser un número (por ejemplo 6,50).',
  'error.vehicleModel': 'Escribe el modelo del coche.',
  'error.vehiclePlate': 'Escribe la matrícula.',
  'error.vehicleKm': 'Los kilómetros deben ser un número entero.',
  'error.backupJson': 'El archivo no es un JSON válido.',
  'error.backupApp': 'El archivo no es una copia de Car-Check.',
  'error.backupVersion': 'Versión de copia no compatible ({version}).',
  'error.backupVehicle': 'Los datos del vehículo no son válidos.',
  'error.backupLists': 'Faltan repostajes o lavados.',
  'error.backupRefuel': 'El repostaje nº {n} no es válido.',
  'error.backupWash': 'El lavado nº {n} no es válido.',
} as const;

export type TranslationKey = keyof typeof es;
export type TranslationEntry = string | { one: string; other: string };
export type Translations = Record<TranslationKey, TranslationEntry>;
