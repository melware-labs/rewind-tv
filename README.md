# Rewind TV

> Una tele retro interactiva: haces zapping entre videoclips de antes de 2010 y canales de tus fandoms favoritos.

**Pruébala aquí:** https://melware-labs.github.io/rewind-tv/

## Sobre el proyecto

Rewind TV es una página web que simula una tele de tubo de los 70, con sus pulsadores y perillas. Cada canal reproduce un tipo de contenido (videoclips por época o género, o canales dedicados a series y películas) en directo según la hora, y debajo hay una discoteca de casetes, CDs y VHS con sus portadas originales para poner lo que quieras. Los favoritos se guardan en el canal 12, Mi parrilla.

Al encenderla suena una pequeña intro y, cuando eliges algo de la discoteca, la tele cambia a la entrada AV, como si metieras la cinta o el disco en el aparato.

**Hecho con:** HTML, CSS y JavaScript sin dependencias. Los videos se enlazan desde YouTube mediante su reproductor oficial, no se copian.

## Requisitos

- Un navegador moderno (Chrome, Edge, Firefox o Safari).
- Conexión a internet para reproducir los videos.
- Node.js 20 o superior, solo si quieres ejecutar los tests.

## Cómo ejecutar

En Windows basta con hacer doble clic en `start.cmd`, que levanta el servidor local y abre `http://localhost:5173` en el navegador. En macOS y Linux es `./start.sh`. Para pararlo están `stop.cmd` y `./stop.sh`.

Si prefieres la terminal:

```
npm start
```

Ojo, abrir `index.html` con doble clic no funciona: YouTube no deja incrustar videos desde `file://`, por eso hace falta el servidor (no tiene dependencias, es solo Node).

## Tests

```
npm test
```

Usan `node:test`, así que no hay nada que instalar. Cada test lleva en su nombre el requisito que comprueba (REQ-xx o RNF-xx), y los requisitos están en [SPECIFICATIONS.md](./dbv-specs-ops/docs/SPECIFICATIONS.md).

## Estructura del proyecto

```
/
├── index.html          # La página: cabecera, tele y secciones
├── css/
│   ├── styles.css      # Todos los estilos
│   ├── img/tele.webp   # Foto de la tele (original, sin marcas)
│   └── fonts/          # Tipografías con su licencia OFL
├── src/
│   ├── main.js         # Arranque y conexión entre partes
│   ├── data/           # Catálogo de videos
│   ├── domain/         # Lógica pura (canales, directo, parrilla, favoritos...)
│   └── ui/             # Tele, perillas, discoteca, programación, intro...
├── scripts/serve.mjs   # Servidor estático local
├── tests/              # Tests con node:test
├── docs/CATALOGO.md    # Tabla de validación del catálogo
├── dbv-specs-ops/      # Especificaciones, diseño, plan, memoria y changelog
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
