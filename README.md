# Rewind TV

> Una tele retro interactiva: haces zapping entre videoclips de antes de 2010 y canales de tus fandoms favoritos.

## Sobre el proyecto

Rewind TV es una página web que simula una tele de tubo de los 70, con sus pulsadores y perillas. Cada canal reproduce un tipo de contenido (videoclips por época o género, o canales dedicados a series y películas) en directo según la hora, y debajo hay una discoteca de casetes, CDs y VHS con sus portadas originales para poner lo que quieras. Los favoritos se guardan en el canal 12, Mi parrilla.

El proyecto está en fase de especificación, así que esta página se irá completando en cada entrega.

**Hecho con:** HTML, CSS y JavaScript sin dependencias ni servidor. Los videos se enlazan desde YouTube mediante su reproductor oficial, no se copian.

## Requisitos

- Un navegador moderno (Chrome, Edge, Firefox o Safari).
- Conexión a internet para reproducir los videos.
- Node.js 20 o superior, solo si quieres ejecutar los tests.

## Cómo ejecutar

Aún no hay código. Cuando exista, se servirá con un servidor local sin dependencias (`start.cmd` en Windows, `./start.sh` en macOS y Linux) o desde GitHub Pages. No funciona abriendo `index.html` con doble clic, porque YouTube rechaza la incrustación desde `file://`.

## Estructura del proyecto

```
/
├── dbv-specs-ops/   # Especificaciones, plan, memoria y changelog del proyecto
├── LICENSE
└── README.md
```

## Changelog

Consulta [CHANGELOG.md](./dbv-specs-ops/CHANGELOG.md) para el historial de versiones.

## Licencia

MIT, consulta [LICENSE](./LICENSE).

Copyright (c) 2026 Melany Martínez Pineda

---

Construido con [dbv-specs-ops](https://github.com/davidbuenov/dbv-specs-ops), el framework SDD de David Bueno Vallejo.
