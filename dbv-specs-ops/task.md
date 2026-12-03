# Backlog y estado: Rewind TV

## Contexto del proyecto

- **Objetivo:** una televisión web retro con canales de música y entretenimiento, reproducción en directo según el reloj, selección a la carta y favoritos locales.
- **Estado del producto:** implementado y publicado en GitHub Pages.
- **Estado del ciclo SDD:** Spec, Plan, Build y Test están documentados. Melany aprobó las 337 entradas del catálogo; `/code-simplify` aún necesita el linter de Python; la documentación de `/ship` está preparada, pero el video de entrega y el versionado siguen pendientes.
- **Estado de este checkout:** documentación y aprobación del catálogo registradas en `b36dbdd` y sincronizadas con `origin/main`.
- **Fecha de revisión:** 2026-12-03.

## Progreso

- [x] **Bootstrap** — configuración del proyecto y activadores SDD.
- [x] **/spec** — especificaciones y diseño visual creados. Se añadió una nota de alcance porque los requisitos antiguos conviven con requisitos posteriores.
- [x] **/plan** — arquitectura as-built y plan reconciliados con los módulos actuales.
- [x] **/build** — aplicación, servidor local, catálogo e interfaz implementados.
- [x] **/test** — suite `node:test` registrada en el historial del proyecto. No se repitió durante esta actualización.
- [ ] **/code-simplify** — falta ejecutar `dbv-lint.py --changed`; Python no está disponible en este entorno. Se hizo una revisión documental y de seguridad acotada, sin cambios de código ni refactor que no pudiera comprobarse.
- [ ] **/ship** — README y walkthrough preparados. No se creó tag ni se publicó una nueva versión.

## Tareas del proyecto

- [x] T1–T8 — estructura, servidor, dominio, canales, reproductor y preferencias según el alcance inicial.
- [x] T9 — Melany aprobó las 337 entradas del catálogo según RNF-06; `docs/CATALOGO.md` refleja el estado Validado.
- [x] T10–T18 — paneles iniciales, emisión por reloj, rótulos, diseño e interfaz actuales. Los cambios posteriores de alcance quedan descritos en los requisitos nuevos.
- [x] T19 — README con presentación del producto, mapa de funciones, ejecución y enlaces al SDD.
- [x] T20 — arquitectura, plan y memoria contrastados con el código.
- [x] T21 — revisión de Bugs, Seguridad y Cumplimiento sin hallazgos críticos reportados; quedan pendientes la validación completa de los requisitos y el linter.
- [ ] T22 — preparar el video demostrativo y el archivo de texto con nombre, apellidos y enlace a GitHub para la carpeta de la asignatura.
- [ ] T23 — elegir el tipo de versión antes de crear tag o release.

## Pendientes para cerrar la entrega

1. Ejecutar `npm test` y registrar el resultado actualizado.
2. Ejecutar `python dbv-specs-ops/scripts/dbv-lint.py --changed` cuando haya Python disponible.
3. Completar el video y el archivo de identificación/enlace solicitados por la asignatura.
4. Definir si esta entrega documental necesita versión/tag.

## Snapshot de contexto

> **Última actualización:** 2026-12-03
> **Punto actual:** README, artefactos SDD y catálogo sincronizados con GitHub en `b36dbdd`; tests y linter no se ejecutaron.
> **Siguiente paso:** ejecutar tests y linter, completar los materiales de entrega y cerrar `/ship`.
