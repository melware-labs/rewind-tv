<div align="center">

<img src="css/img/tele.webp" alt="Televisor retro de Rewind TV" width="420" />

# Rewind TV

**Una televisión retro para volver a la música, las series y las películas.**

[![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-7E61A8.svg)](LICENSE)

[**Abrir Rewind TV ↗**](https://melware-labs.github.io/rewind-tv/) · [Catálogo](docs/CATALOGO.md) · [Especificaciones](dbv-specs-ops/docs/SPECIFICATIONS.md) · [SDD](dbv-specs-ops/README.md)

</div>

---

## Una programación que se mueve contigo

Enciende la tele y deja que el canal elija el siguiente programa, o entra a la Discoteca y busca algo concreto. La emisión se calcula con el reloj; tus favoritos quedan guardados en este navegador para volver a ellos después.

| Sección | Qué encuentras |
|---|---|
| **Tele** | Emisión de YouTube, controles integrados, rótulos y modos en directo o a la carta. |
| **Discoteca** | Videoclips y canciones presentados como casetes y CDs. |
| **Videoteca** | Series y películas organizadas por canal, con carátulas. |
| **Programación** | Qué está en antena y qué viene después en cada canal. |
| **Canales** | Acceso directo a las señales y a lo que se está emitiendo. |
| **Mi parrilla** | Tus favoritos, guardados localmente. |

```mermaid
flowchart LR
    A[Canales] --> T[Tele]
    D[Discoteca] --> T
    V[Videoteca] --> T
    P[Programación] --> T
    T --> F[Mi parrilla]
    F --> T
```

Los videos se reproducen desde YouTube. Rewind TV no los descarga ni guarda copias; hace falta conexión a internet para verlos.

## Cómo probarla

**[Abrir la versión publicada](https://melware-labs.github.io/rewind-tv/).** Desde una pantalla pequeña, la interfaz adapta sus controles al espacio disponible.

## Ejecutarla en tu equipo

Necesitas Node.js 20 o posterior. No hace falta instalar paquetes.

- En Windows, abre `start.cmd`.
- En macOS o Linux, ejecuta `./start.sh`.
- Para detener el servidor, usa `stop.cmd` o `./stop.sh`.

También puedes iniciar el servidor desde una terminal:

```bash
npm start
```

La página debe servirse por HTTP. YouTube no permite incrustar videos desde `file://`.

## Pruebas

El proyecto usa el ejecutor integrado en Node.js:

```bash
npm test
```

Los casos están en `tests/` y cubren reglas del dominio, el catálogo, el almacenamiento y el servidor. No se ejecutó la suite durante esta actualización documental.

## Desarrollo guiado por especificaciones

El proyecto se organizó con el ciclo de `dbv-specs-ops`: especificar, planificar, construir, probar, simplificar y entregar. Los documentos del ciclo están disponibles en `dbv-specs-ops/`.

| Fase | Estado documentado |
|---|---|
| Spec | Especificaciones y sistema visual creados. Se necesita conciliar requisitos antiguos con la interfaz y el catálogo actuales. |
| Plan | Arquitectura y plan de implementación ya describen los módulos actuales. |
| Build | Aplicación implementada; Melany aprobó las 337 entradas actuales del catálogo. |
| Test | Hay suite automatizada en `tests/`. La última ejecución registrada no se repitió en esta actualización. |
| Code simplify | `dbv-lint.py --changed` ejecutado con Python 3.14.10: 0 errores y avisos de IDs repetidos y trazabilidad Spec-to-Test. |
| Ship | README y resumen de trabajo preparados; el video de entrega sigue pendiente. |

Consulta el [backlog](dbv-specs-ops/task.md), la [arquitectura](dbv-specs-ops/docs/ARCHITECTURE.md), el [plan](dbv-specs-ops/implementation_plan.md) y el [resumen de entrega](dbv-specs-ops/walkthrough.md).

## Tecnologías

HTML, CSS y JavaScript con módulos nativos. La lógica del dominio está separada de la interfaz; el servidor local usa `node:http`. No hay dependencias de npm ni backend de producto.

## Licencia

MIT. Consulta [LICENSE](LICENSE). Copyright (c) 2026 Melany Martínez Pineda.
