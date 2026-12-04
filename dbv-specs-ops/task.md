# Backlog y estado: Rewind TV

## Contexto del proyecto

- **Objetivo:** una televisión web retro con canales de música y entretenimiento, reproducción en directo según el reloj, selección a la carta y favoritos locales.
- **Estado del producto:** implementado y publicado en GitHub Pages.
- **Estado del ciclo SDD:** Spec, Plan, Build y Test completos: los 27 requisitos vigentes están marcados como cumplidos y cada uno tiene su prueba con etiqueta `@spec` (88 pruebas en verde). `/code-simplify`: `dbv-lint.py` sin errores; el único aviso es REQ-10, retirado. `/ship`: README reescrito y video de demostración grabado (escritorio y teléfono), pendientes de la revisión de Melany antes de subirlos.
- **Estado de este checkout:** rediseño en pixel art de la sala y las secciones en la rama `rediseno-collage`, sin subir todavía.
- **Fecha de revisión:** 2026-12-04.

## Progreso

- [x] **Bootstrap** — configuración del proyecto y activadores SDD.
- [x] **/spec** — especificaciones y diseño visual creados. Se añadió una nota de alcance porque los requisitos antiguos conviven con requisitos posteriores.
- [x] **/plan** — arquitectura as-built y plan reconciliados con los módulos actuales.
- [x] **/build** — aplicación, servidor local, catálogo e interfaz implementados.
- [x] **/test** — suite `node:test` registrada en el historial del proyecto. No se repitió durante esta actualización.
- [x] **/code-simplify** — revisiones de Bugs, Seguridad y Cumplimiento registradas; `dbv-lint.py --changed` ejecutado con Python 3.14.10, 0 errores y avisos de trazabilidad Spec-to-Test. No se cambió código de la aplicación ni se ejecutaron tests en este cierre.
- [ ] **/ship** — README y walkthrough preparados. No se creó tag ni se publicó una nueva versión.

## Tareas del proyecto

- [x] T1–T8 — estructura, servidor, dominio, canales, reproductor y preferencias según el alcance inicial.
- [x] T9 — Melany aprobó las 337 entradas del catálogo según RNF-06; `docs/CATALOGO.md` refleja el estado Validado.
- [x] T10–T18 — paneles iniciales, emisión por reloj, rótulos, diseño e interfaz actuales. Los cambios posteriores de alcance quedan descritos en los requisitos nuevos.
- [x] T19 — README con presentación del producto, mapa de funciones, ejecución y enlaces al SDD.
- [x] T20 — arquitectura, plan y memoria contrastados con el código.
- [x] T21 — revisión de Bugs, Seguridad y Cumplimiento sin hallazgos críticos reportados; linter ejecutado, con 0 errores y avisos de trazabilidad documentados.
- [ ] T22 — (video grabado: `video-demo-rewind-tv.mp4`; falta subirlo con el texto tras la revisión de Melany) preparar el video demostrativo y el archivo de texto con nombre, apellidos y enlace a GitHub para la carpeta de la asignatura.
- [ ] T23 — elegir el tipo de versión antes de crear tag o release.

## Pendientes para cerrar la entrega

1. Ejecutar `npm test` y registrar el resultado actualizado.
2. Completar el video y el archivo de identificación/enlace solicitados por la asignatura.
3. Definir si esta entrega documental necesita versión/tag.

## Snapshot de contexto

> **Última actualización:** 2026-12-03
> **Punto actual:** README, artefactos SDD y catálogo sincronizados con GitHub; linter ejecutado sin errores y con avisos de trazabilidad pendientes.
> **Siguiente paso:** completar los materiales de entrega y decidir si se crea un tag o release.
