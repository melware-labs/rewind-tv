<div align="center">

<img src="css/img/tele.webp" alt="El televisor retro de Rewind TV" width="460" />

# Rewind TV

**Una tele retro para descubrir videoclips, series y películas.**

[![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-7E61A8.svg)](LICENSE)

[**Abrir Rewind TV ↗**](https://melware-labs.github.io/rewind-tv/) · [Catálogo](docs/CATALOGO.md) · [Especificaciones](dbv-specs-ops/docs/SPECIFICATIONS.md)

</div>

---

## Una tele con algo que ver

Rewind TV convierte el zapping en una forma sencilla de volver a la música y las historias de otras épocas. Enciende la tele, cambia de canal y deja que empiece el siguiente videoclip; o recorre la discoteca y elige una cinta, un CD o un VHS.

Los canales emiten según la hora. Si algo te gusta, guárdalo en **Mi parrilla**, el canal 12.

## Qué puedes hacer

| | |
|---|---|
| 📺 **Hacer zapping** | Recorre canales de videoclips y fandoms con las perillas, los botones o el teclado. |
| 📼 **Elegir de la discoteca** | Pon directamente un videoclip, una canción o un título de la videoteca. |
| 🕒 **Ver la emisión en directo** | Cada canal sigue una programación continua que cambia con el reloj. |
| ⭐ **Guardar favoritos** | Tus favoritos aparecen en Mi parrilla y se conservan en este navegador. |
| 🎛️ **Disfrutar el ambiente retro** | La intro, los rótulos y los efectos de pantalla completan la experiencia de la tele. |

Los videos se reproducen con el reproductor oficial de YouTube. Rewind TV enlaza el contenido, no lo copia.

## Cómo probarla

**[Abrir la versión publicada](https://melware-labs.github.io/rewind-tv/)**. Se necesita conexión a internet para reproducir los videos.

## Ejecutarla en tu equipo

Necesitas Node.js 20 o una versión posterior. No hace falta instalar paquetes.

- En Windows, abre `start.cmd`. Se iniciará el servidor local y se abrirá la página en el navegador.
- En macOS o Linux, ejecuta `./start.sh`.
- Para cerrar el servidor, usa `stop.cmd` o `./stop.sh`, según tu sistema.

También puedes iniciar la página desde una terminal:

```bash
npm start
```

No abras `index.html` con doble clic. YouTube no permite incrustar videos desde `file://`, así que la página necesita el servidor local o la versión publicada.

## Tests

El proyecto usa el ejecutor de pruebas que viene con Node.js:

```bash
npm test
```

Los tests de la lógica están en `tests/`. Cada caso se vincula con los requisitos correspondientes.

## Tecnologías

HTML, CSS y JavaScript con módulos nativos. La lógica de canales, programación y favoritos está separada de la interfaz, y el servidor local usa `node:http`. No hay dependencias de npm.

## Estructura

```text
/
├── index.html
├── css/
│   ├── img/tele.webp
│   └── styles.css
├── src/
│   ├── data/
│   ├── domain/
│   ├── ui/
│   └── main.js
├── scripts/serve.mjs
├── tests/
├── docs/CATALOGO.md
└── dbv-specs-ops/
```

## Licencia

MIT. Consulta [LICENSE](LICENSE).

Copyright (c) 2026 Melany Martínez Pineda.
