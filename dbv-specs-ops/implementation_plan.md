# Plan de implementación: Rewind TV

> **Fase:** `/plan`
> **Estado:** reconciliado con la implementación existente
> **Fecha de revisión:** 2026-12-03

```yaml
dependencies: []
risks:
  - YouTube puede restringir o retirar la reproducción de un video.
  - La emisión compartida depende del reloj local del dispositivo.
rollback_strategy: Restaurar los archivos de la tarea con Git; no se requiere migración de datos porque la persistencia está limitada a localStorage.
```

Este plan registra el trabajo realizado y los cierres pendientes. Las tareas antiguas que describían un buscador separado, un control remoto independiente o solo ocho canales fueron reemplazadas por el alcance actual de `SPECIFICATIONS.md`.

## Fases y estado

| Fase | Entregable | Estado | Evidencia / pendiente |
|---|---|---|---|
| 1. Spec | Requisitos funcionales y no funcionales, IDs y diseño visual | Hecha, con revisión de coherencia pendiente | `docs/SPECIFICATIONS.md`, `docs/DESIGN.md`; comprobar que los requisitos reflejan la app actual y distinguir lo implementado de lo pendiente. |
| 2. Plan | Arquitectura y desglose de tareas | Hecha y actualizada | `docs/ARCHITECTURE.md`, este plan y `task.md`. |
| 3. Build | Aplicación estática, catálogo, tele, secciones y preferencias | Implementada | `src/`, `css/`, `index.html`; Melany aprobó las 337 entradas del catálogo. |
| 4. Test | Pruebas deterministas de módulos de dominio y servidor | Registrada como hecha | `tests/`; la última ejecución no se repitió durante este cierre. Ejecutar `npm test` antes de una entrega final. |
| 5. Code simplify | Revisión de bugs, seguridad y cumplimiento; simplificar con evidencia | Pendiente de cierre formal | La regla `dbv-lint.py --changed` no se pudo ejecutar porque Python no está disponible en este entorno. No se hicieron refactors sin poder comprobarlos con la suite. |
| 6. Ship | README, changelog, walkthrough, etiqueta y publicación | Documentación preparada; release pendiente | README y walkthrough actualizados; el versionado/tag y el push quedan fuera de este plan hasta definir el tipo de entrega. |

## Componentes implementados

1. Servidor local sin dependencias y scripts de inicio/cierre para Windows y Unix.
2. Separación de catálogo, reglas de dominio, interfaz y reproductor.
3. Programación por reloj, guía de canales, favoritos locales y selección a la carta.
4. Interfaz con controles en la tele, Discoteca, Videoteca, Programación y Canales.
5. Suite `node:test` y referencias `@spec` en los módulos pertinentes.

## Criterios para cerrar la entrega

- [x] Validar las 337 entradas del catálogo según RNF-06 (aprobación de Melany, 2026-12-03).
- [ ] Resolver discrepancias y marcar el estado de cada requisito en `docs/SPECIFICATIONS.md`.
- [ ] Ejecutar `npm test` y registrar el resultado.
- [ ] Completar `/code-simplify`, incluido el linter cuando Python esté disponible, o registrar por qué no aplica.
- [ ] Preparar el video demostrativo y el archivo de identificación/enlace que solicita la carpeta de la asignatura.
- [ ] Elegir si habrá cambio de versión; el flujo SDD no publica el tag ni hace push automáticamente.
