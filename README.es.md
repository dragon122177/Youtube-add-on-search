# VH Video Finder 0.7.0

Español | [English](README.md)

Extensión ligera para Firefox 140+. Interfaz en inglés y español, detección automática y selector persistente. Sin API key, servicios externos, telemetría propia ni dependencias de ejecución.

## Instalación temporal
Descarga y extrae el ZIP, abre `about:debugging#/runtime/this-firefox`, elige Cargar complemento temporal y selecciona `manifest.json`. Ancla la extensión. Para instalación permanente en Firefox estándar se requiere firma de Mozilla; aún no hay XPI firmado.

## Funciones
- Palabras, frases exactas, inclusiones/exclusiones, año/mes/intervalo (mismo inicio y fin para un día).
- Hasta cinco canales por búsqueda en pestañas fuente separadas; inclusiones, exclusiones y lista negra permanente.
- Explorador independiente, orden por antigüedad, visitas y duración; filtros numéricos y por tipo (videos, Shorts, directos), opción de incluir valores desconocidos.
- Modo videos olvidados (2008–2015, hasta 1,000 visitas), 30 búsquedas guardadas, 30 recientes, exportación CSV/JSON.
- Concentración: oculta estantes reconocidos solo en pestañas fuente; el explorador no tiene recomendaciones.
- Abre una fuente y desplázate manualmente para recopilar más; máximo 500 IDs por fuente, sin duplicados entre fuentes.

## Límites y privacidad
YouTube proporciona y puede personalizar los resultados e ignorar operadores de fecha. Las fechas relativas y visitas abreviadas son aproximadas. Solo se verifican fechas exactas si están disponibles. Datos desconocidos se excluyen cuando hay límites numéricos salvo opción explícita. Solo formatos detectados y metadatos en inglés/español; los directos dependen de etiquetas visibles. No hay índice exhaustivo, filtro por suscriptores, ocultación global del feed ni desplazamiento automático. Las fuentes pueden necesitar activación. Cerrar el explorador original termina la recopilación. Resultados en almacenamiento de sesión; preferencias, lista negra e historial locales. No lee historial de Firefox. YouTube recibe las consultas.

## Verificación
Ejecuta `node --test tests/*.test.js`. Faltan pruebas reales en Firefox/YouTube en ambos idiomas y firma de Mozilla.

## 0.3.0
- Búsqueda avanzada compacta junto al buscador de YouTube; reutiliza su consulta y abre el mismo explorador ordenado. Filtros completos desde Firefox o Más filtros.
- Una preferencia compartida (inglés, español o idioma del navegador), sincronizada entre vistas abiertas y paneles de YouTube mediante eventos de almacenamiento. No se traduce el texto de YouTube ni los videos.
- Reconocimiento mejorado de fechas en inglés/español, metadatos combinados, directos y fechas exactas disponibles. Orden por marca temporal normalizada; desconocidas siempre al final. Se muestra etiqueta original y fecha aproximada. Las fuentes conservan el orden nativo de YouTube; Abrir resultados ordenados vuelve al explorador.
- Pruebas de regresión de 4 años frente a 8 meses, desconocidos, duplicados y paridad de idiomas. Pendiente validación real en Firefox/YouTube.

## 0.4.0
- Fechas rápidas por año, últimos 2/5 años e intervalo manual. Fechas aproximadas se conservan si su intervalo estimado coincide con el solicitado; desconocidas se excluyen por defecto con filtro de fecha.
- Lista negra editable (nombres exactos, @usuarios o URLs); oculta tarjetas reconocidas en YouTube habitual y el explorador. No impide visitar canales ni reproducir videos; metadatos de canal ausentes pueden impedir ocultarlos.
- Orden por likes y exportación CSV/JSON. Cargar likes consulta explícitamente hasta 10 páginas públicas por clic, sin credenciales de cuenta; no reproduce ni da likes. Si no se reconoce el contador queda desconocido y se ordena al final. Permiso explícito de host solo para YouTube. Sin API key. Compatibilidad real pendiente.

## 0.5.0
- Explorador rediseñado: consulta e intervalo visibles, controles compactos, cobertura de datos, 40 resultados por página, filtro local de título/canal, deshacer bloqueo y nueva búsqueda.
- Cargar más activa la fuente y desplaza una vez; cerrar fuentes es explícito y solo cierra las pestañas que conservan la búsqueda original. Los resultados se conservan hasta cerrar el explorador. Sin desplazamiento en bucle ni cierre automático.
- La consulta de likes ahora intenta leer fecha exacta, visitas, duración y likes de páginas públicas, 10 por clic, con reintento de páginas no disponibles. También permite consultar resultados excluidos por fecha desconocida. Sin permisos nuevos. Los datos públicos pueden faltar o cambiar; pendiente verificar Firefox real.

Las fechas de carga se identifican cuando la fecha de publicación no está disponible.

## 0.5.1 — mantenimiento
- Conserva resultados recopilados al recargar fuentes, serializa escrituras y limpieza, detiene la recopilación cuando termina la sesión y evita activar fuentes que cambiaron de página. Sin permisos nuevos.
- Conserva mayúsculas/minúsculas de IDs de canales, normaliza usuarios y enlaces y evita duplicados de la misma clave textual. Reintenta metadatos parcialmente ausentes sin borrar campos recuperados. Falta prueba manual en Firefox real.

- Pruebas de regresión de escrituras simultáneas, recarga, navegación y limpieza de sesión mediante API de navegador simulada.

## 0.6.0 — recuperación y seguridad
- Guarda explícitamente hasta cinco copias locales de resultados (primeros 500 videos únicos recopilados por copia; almacenamiento total acotado, sin eliminación silenciosa). Abre desde Resultados guardados tras reiniciar. Conservan filtros originales y no tienen pestañas fuente activas. Elimina copias individualmente. Consultas y metadatos se conservan localmente cuando guardas.
- Cancela consultas públicas de metadatos; se detienen ante HTTP 429/503, limitan respuestas a 5 MB y conservan fechas/likes de mayor calidad. Sin permisos ni dependencias nuevos.
- Evita escrituras DOM redundantes en el modo concentración. Falta validación en Firefox real.

- Los controles y filtro local se conservan al recargar dentro de la sesión. Las copias avisan si se recortan. Ejecuta `npm test` con Node.js 20+ (sin instalación de dependencias).

## 0.7.0 — búsqueda visual
- Cuadrícula y lista con miniaturas de YouTube de carga diferida y duración superpuesta, compartidas entre el explorador y la vista integrada. Si falla una imagen queda un fondo neutro. Las miniaturas se solicitan al CDN de YouTube (`i.ytimg.com`), sin referente; sin permisos de host nuevos.
- La búsqueda normal o de un canal desde la barra de YouTube abre la fuente con un panel ordenado dentro de YouTube, encima de los resultados nativos. El explorador separado sigue creándose en segundo plano para funciones completas, múltiples canales y metadatos. Varios canales abren el explorador. La vista integrada muestra solo datos recopilados de esa fuente; desplázate por los resultados nativos para cargar más. No modifica su orden. Alterna con Ver ordenados aquí / Ocultar vista ordenada. Pendiente probar Firefox/YouTube real.

## 0.8.0 — controles integrados
- Completar fechas/likes, cancelar, guardar resultados, filtrar títulos/canales e incluir fechas desconocidas directamente en YouTube. Las consultas comparten bloqueo por sesión y autorización de fuente; solo solicitan IDs recopilados. Sin bucle automático.
- Pausar/reactivar la lista negra persistente en todas las vistas y tarjetas nativas detectadas, sin borrar entradas. Deshacer el último bloqueo integrado. La pausa persiste hasta reactivarla. Sin permisos nuevos. Pendiente validación real.
