# Arquitectura actual: Rewind TV

> **Fase:** `/plan`
> **Estado:** As-built, contrastada con el código del repositorio
> **Revisión:** 2026-12-03

## Resumen

Rewind TV es una aplicación web estática. `index.html` carga los módulos ES de `src/`; `src/main.js` prepara el catálogo, crea el estado inicial y conecta las reglas del dominio con los componentes de interfaz. No hay backend de producto ni dependencias de npm. `scripts/serve.mjs` solo sirve los archivos locales para desarrollo; GitHub Pages publica la versión web.

```mermaid
flowchart LR
    A[index.html] --> B[src/main.js]
    B --> C[src/data/catalog.js]
    B --> D[src/domain]
    B --> E[src/ui]
    D --> F[Reglas: canales, directo, parrilla y almacenamiento]
    E --> G[Tele, cabecera, discoteca, programación y canales]
    E --> H[YouTube IFrame Player]
    D --> I[localStorage del navegador]
    J[Apple Music / TMDB] --> E
```

## Módulos

| Ruta | Responsabilidad |
|---|---|
| `src/main.js` | Arranque y coordinación: estado de la aplicación, eventos, selección de canal y conexión entre dominio e interfaz. |
| `src/data/catalog.js` | Catálogo de canales y programas. |
| `src/domain/catalog.js` | Validación de canales y elementos del catálogo. |
| `src/domain/channels.js` | Búsqueda y selección de canales. |
| `src/domain/directo.js` | Cálculo de la posición de emisión a partir de la hora y la duración de los programas. |
| `src/domain/parrilla.js` | Guía y horarios derivados de la emisión actual. |
| `src/domain/playlist.js`, `storage.js` | Favoritos, estado persistido y recuperación ante datos inválidos. |
| `src/domain/osd.js`, `formatos.js`, `estado.js`, `result.js`, `playback.js` | Presentación de metadatos, estado inicial, resultados y decisiones de reproducción. |
| `src/ui/` | Componentes de pantalla: tele, reproductor, controles, cabecera, secciones, discoteca, canales y programación. |
| `tests/` | Pruebas de módulos de dominio, catálogo, almacenamiento y servidor. |
| `scripts/serve.mjs` | Servidor local estático sin dependencias. |

## Datos y servicios externos

- El catálogo vive en el repositorio y se valida al iniciar.
- Los favoritos y preferencias se guardan en `localStorage`; no hay cuentas ni sincronización entre dispositivos.
- Los videos se reproducen con el reproductor oficial de YouTube. No se descargan ni se copian al proyecto.
- Las carátulas se cargan desde las fuentes permitidas descritas en `SPECIFICATIONS.md`.
- La aplicación no tiene backend. Node.js se usa para servirla localmente y ejecutar la suite de pruebas.

## Decisiones de diseño

- HTML, CSS y módulos JavaScript nativos mantienen pequeño el despliegue en GitHub Pages.
- Las reglas de programación, canales y persistencia se mantienen separadas de los componentes del navegador para poder probarlas con `node:test`.
- El reloj local determina el punto de entrada a cada emisión. Los favoritos se reproducen a la carta.
- Las especificaciones y el sistema visual son la fuente funcional y visual; esta arquitectura describe la implementación actual, no una estructura planeada que ya cambió.

## Límites conocidos

- La emisión depende del reloj del dispositivo y de la disponibilidad de YouTube.
- El estado local no se comparte entre navegadores.
- Melany aprobó las 337 entradas actuales del catálogo el 2026-12-03. YouTube todavía puede retirar o restringir videos en el futuro.

## Trazabilidad

El inventario de tareas y sus estados está en [`../task.md`](../task.md). El plan de implementación está en [`../implementation_plan.md`](../implementation_plan.md). Los requisitos vigentes y los cambios de alcance están en [`SPECIFICATIONS.md`](SPECIFICATIONS.md).
