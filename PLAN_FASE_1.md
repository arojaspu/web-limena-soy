# Plan de ejecución — Limeña Soy, Fase 1

## Objetivo y fecha límite

Entregar para la demo con el director del **3 de diciembre de 2026** un sistema de matrícula e inscripciones estático, usable desde el celular y publicable en GitHub Pages. Debe permitir consultar el concurso del 5 de diciembre y solicitar una clase particular por WhatsApp, con una edición demostrativa de disponibilidad en el navegador.

El brief aprobado está en [AGENTS.md](./AGENTS.md). Es la fuente de verdad para contenido y diseño: no completar datos faltantes por inferencia.

## Alcance de la demo

**Imprescindible**

- Landing de una página, mobile first, en HTML, CSS y JavaScript vanilla; sin dependencias ni backend.
- Datos editables en `config/site.json`, `config/eventos.json` y `config/horarios.json`; rutas relativas para GitHub Pages.
- Evento del 5 de diciembre con fecha, hora, lugar, costo, artistas, cuenta regresiva e inscripción por WhatsApp. Mantener «CSCM Breña» tal como está publicado.
- Calendario de clases particulares con slots de demostración claramente rotulados; los espacios libres abren WhatsApp con el mensaje de reserva y los ocupados no se pueden reservar.
- `?admin=1` habilita alternar disponibilidad y guardar los cambios en `localStorage`; «Restablecer» vuelve a la disponibilidad original.
- Contacto e Instagram, navegación clara y botón flotante de WhatsApp.
- Verificación móvil a 375 px y publicación desde la rama `main`, raíz del repositorio.

**Si el tiempo lo permite, sin bloquear la demo**

- Listado de otros próximos eventos y archivo plegable de eventos pasados, alimentados por el mismo JSON.
- Comunicados breves.
- Secciones de niveles, horarios grupales, tarifas, preguntas frecuentes y galería. Mostrar `[POR CONFIRMAR]` donde corresponda; omitir la galería si no hay material autorizado.

**Fuera de Fase 1:** Google Sheets, formularios con confirmación, recordatorios automáticos, pagos en línea y constancias digitales.

## Etapas y dependencias

| Etapa | Trabajo y entregable | Criterio de salida |
|---|---|---|
| 1. Base del proyecto | Crear `index.html`, `styles.css`, `app.js`, los tres JSON de `config/` y las carpetas necesarias de `assets/`. Definir carga de datos con rutas relativas y enlaces de contacto centralizados en configuración. | La página abre mediante un servidor estático y carga configuración sin errores. |
| 2. Dirección visual y estructura | Aplicar el brief visual confirmado: azul petróleo, dorado y crema; voz cálida en español peruano; identidad de marinera limeña, comunidad y música en vivo. Ordenar portada, evento y reserva antes del contenido informativo. | La primera pantalla deja claro qué es Limeña Soy y ofrece reservar clase o inscribirse al concurso. No se inventan fotografías, testimonios ni afirmaciones. |
| 3. Evento y contacto | Construir la ficha destacada desde `eventos.json`, formato de fecha en hora de Lima, cuenta regresiva y enlace de WhatsApp con mensaje prellenado. Resolver visibilidad de próximos/pasados según fecha. | El concurso muestra los datos confirmados y el enlace dirige al número configurado. Si falta afiche autorizado, se usa una presentación textual; nunca un afiche inventado. |
| 4. Calendario y modo demo | Renderizar días y horarios desde `horarios.json`, ocultar espacios pasados, diferenciar libres y ocupados, y construir el mensaje de reserva. Implementar edición sólo con `?admin=1`, persistencia local y restablecimiento. | Un slot libre abre WhatsApp; uno ocupado no. En modo admin se alterna estado, se conserva tras recargar y se restablece al JSON original. |
| 5. Secciones restantes | Añadir pasos de reserva, contenido grupal/tarifas/FAQ con marcadores de confirmación, Instagram, dirección pendiente y acceso flotante a WhatsApp. Agregar galería sólo con recursos autorizados. | El contenido pendiente está rotulado, no se confunde con información real y todos los botones tienen destino o indicación clara. |
| 6. Revisión y publicación | Revisar móvil primero (375 px), escritorio, teclado, contraste, etiquetas accesibles, enlaces y consola. Publicar `main` desde la raíz en GitHub Pages y comprobar la URL pública. | Demo navegable desde otro dispositivo; evento, reserva y modo admin comprobados en la URL publicada. |

Las etapas 1–4 son el camino crítico. Si el tiempo se acorta, posponer el contenido de «Si el tiempo lo permite» antes que reducir las pruebas del evento, WhatsApp o modo demo.

## Decisiones de diseño y contenido (Impeccable)

- **Modo de la superficie:** Persuade. La tarea principal es convertir interés en una reserva de clase o inscripción al evento.
- **Tesis de experiencia:** presentar primero la actividad inmediata y su acción; el evento real y el calendario demuestran cómo se inscribe la persona, no sólo describen la academia.
- **Jerarquía:** portada y llamadas a la acción → concurso destacado → pasos simples → calendario particular → información grupal y tarifas → preguntas frecuentes → galería autorizada → contacto.
- **Lenguaje visual:** respetar los colores y rasgos de marca dados en el brief. Comunicar familia, celebración y música en vivo sin recurrir a recursos visuales genéricos que desplacen la identidad de la escuela.
- **Interacción distintiva:** el calendario funciona como pieza estrella; reservar requiere elegir un slot libre y continuar por WhatsApp. La edición de disponibilidad es una herramienta de demostración local, no una gestión compartida en línea.
- **Criterio de datos:** todo contenido editable vive en `config/`. Datos pendientes se muestran como `[POR CONFIRMAR]` o se omiten; slots de ejemplo se identifican explícitamente como demostración.

## Confirmaciones necesarias, no bloqueantes

1. El usuario confirmó que **986731753** puede recibir solicitudes de clases particulares además de inscripciones al concurso. No presentarlo como WhatsApp general oficial de la academia sin confirmación adicional.
2. Obtener permiso y archivo del logo y del afiche antes de publicarlos; verificar también permisos de fotografías o videos.
3. Revisar la publicación del 8 de noviembre sobre otro concurso o «Acervo 2026» sólo si se puede confirmar su contenido a tiempo.
4. Mantener dirección exacta del evento y de la academia, tarifas, horarios grupales, niveles, edades, docentes y respuestas de FAQ como pendientes hasta recibir confirmación.

Las confirmaciones 2–3 no detienen la estructura ni los datos que ya están confirmados. El calendario puede usar el número para solicitudes de clases, pero el sitio no lo declara como WhatsApp general oficial; no mostrar direcciones, imágenes ni datos adicionales sin autorización.

## Definición de terminado

- [x] Se ve y se puede usar a 375 px, además de escritorio.
- [x] Concurso del 5 de diciembre visible con cuenta regresiva y botón de inscripción por WhatsApp.
- [x] Slots de demostración etiquetados; slot libre abre el mensaje de reserva correcto y los ocupados aparecen deshabilitados/tachados.
- [x] `?admin=1` alterna estados, persiste en `localStorage` y permite restablecer.
- [x] No hay datos reales inventados, rutas absolutas ni recursos sin autorización.
- [x] GitHub Pages sirve la versión publicada desde `main` y la URL pública responde.
- [ ] Abrir la URL pública desde otro dispositivo físico.

### Estado de ejecución — 2 de diciembre de 2026

La implementación, las verificaciones funcionales/responsivas y la publicación están completas. El repositorio es público y GitHub Pages sirve el sitio desde `main` en https://arojaspu.github.io/web-limena-soy/; se comprobó la respuesta HTTP 200 y la experiencia a 375 px. Sólo falta abrir la URL en otro dispositivo físico.

## Riesgos y mitigaciones

- **Plazo corto:** priorizar evento, calendario, admin y publicación; dejar secciones secundarias para después.
- **Número general sin confirmar:** usar 986731753 para reservas de clase y concurso según lo aprobado, sin afirmar que es el contacto general de la academia.
- **Afiche o logo no disponibles:** conservar una ficha tipográfica atractiva y accesible; no usar imágenes sustitutas que parezcan oficiales.
- **Cambios de admin sólo locales:** indicar que son cambios de demostración en este navegador; no implican disponibilidad compartida ni actualizan el JSON publicado.
- **Prueba directa con `file://`:** validar con un servidor HTTP estático, ya que el navegador puede bloquear la carga de archivos JSON desde disco.
