# VH Video Finder 0.1.0

Prototipo WebExtension para Firefox 140 o posterior. Sin dependencias de ejecución, API key, servicios externos ni telemetría propia. Los términos de búsqueda se envían a YouTube; los filtros guardados y la última búsqueda se conservan localmente en Firefox.

## Prueba temporal
1. Extraer el ZIP en una carpeta.
2. Abrir `about:debugging#/runtime/this-firefox` en Firefox.
3. Seleccionar «Cargar complemento temporal» y abrir `manifest.json` de la carpeta extraída.
4. Abrir el icono VH Video Finder desde el menú de extensiones; se puede anclar a la barra.
5. Al reiniciar Firefox se elimina la instalación temporal. Para instalación permanente en Firefox estándar se requiere una versión firmada por Mozilla.

## Uso
- Introducir palabras y/o canal. `@handle`, URL de canal o ID UC abren su búsqueda interna (o su pestaña de videos si no hay términos). Un nombre sin @ busca globalmente y filtra los nombres visibles por coincidencia parcial.
- Fecha: rango, año o mes. Se construye una consulta `after:` y `before:`. El límite superior se expresa como el día siguiente. YouTube decide cómo interpreta ambas fechas; no se verifican fechas individuales y puede devolver videos fuera del intervalo.
- Las frases obligatorias y excluidas se separan con comas. Si se activa la comprobación de título, se filtran los videos detectados que no cumplen esas condiciones. La búsqueda libre se deja a YouTube.
- Los filtros de Shorts y estantes solo operan sobre elementos reconocidos en resultados cargados, no modifican la portada, el historial, ni el algoritmo. Un canal sin búsqueda abre su pestaña de videos, cuyo diseño puede variar. El contador no representa un total de la plataforma y no cuenta todos los estantes ocultos.
- Puedes pausar los filtros locales desde el panel inferior de resultados. Los operadores enviados a YouTube no se eliminan con la pausa.
- Guardar hasta 30 combinaciones de búsqueda. Selecciona una guardada para restaurar sus campos. El botón Limpiar no elimina las guardadas.

## Permisos
`storage`: preferencias locales y configuración temporal por pestaña. Script de contenido limitado a `https://www.youtube.com/*`, activo funcionalmente en la página que abrió la extensión. No se solicita acceso a otros sitios ni lectura del historial de Firefox. Las peticiones a YouTube siguen sujetas a sus reglas de personalización.

## Verificación
`node --test tests/core.test.js` valida la lógica de consulta. Se requiere prueba manual de integración en Firefox y YouTube reales; los selectores de YouTube pueden cambiar. No se ha firmado el complemento. No se implementó aún una vista independiente de resultados, orden cronológico local, ni verificación exacta de publicación.
