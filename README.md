<div align="center">

<img src="docs/assets/hero.webp" alt="La sala de Rewind TV: una tele de los 60 sobre un mueble, rodeada de pósters, lámpara de lava, planta y tocadiscos" width="100%" />

<br />

# Rewind TV

**Una tele retro para volver a los videoclips, las series y las películas de antes.**

[**Abrir Rewind TV ↗**](https://melware-labs.github.io/rewind-tv/) · [Catálogo](docs/CATALOGO.md) · [Especificaciones](dbv-specs-ops/docs/SPECIFICATIONS.md) · [Licencia MIT](LICENSE)

</div>

<br />

<p align="center">
  <img src="docs/assets/demo.gif" alt="Se enciende la tele, suena la intro del canal y empieza la emisión" width="720" />
</p>

<br />

## Qué es

Una sala de noche en pixel art con una tele de los 60 en el centro. La enciendes con la palanca de POWER, suena la intro del canal y empieza la emisión, que se calcula con el reloj: si entras a las 21:07, ves lo que toca a las 21:07, como en la tele de verdad.

Hay doce canales (videoclips de los 90 y los 2000, fandoms, bandas sonoras, dibujos, series teen y cine) y los videos se reproducen desde YouTube. Debajo de la sala, cada sección es un mueble con su aparato: un radiograbador, una videocasetera, una antena y un control remoto.

Está hecha con HTML, CSS y JavaScript sin dependencias ni paso de compilación.

<br />

## Qué hace

| | Comportamiento |
|---|---|
| **Emite en directo** | Cada canal tiene su parrilla y la tele entra en el punto que marca la hora. LIVE vuelve al directo. |
| **Tele con mandos reales** | Las perillas CH y VOL giran (clic, arrastre, rueda o teclado) y las teclas MUTE, LIVE, INFO, FAV, PLAY y MENU funcionan. Al cambiar de canal pasa estática. |
| **Intro del canal** | El primer encendido de la visita suena con un jingle propio, sintetizado en el navegador. |
| **Discoteca** | Casetes de los 90 y CDs de los 2000 con su carátula. Al elegir uno, la caja vuela al radiograbador y suena en la tele por AV. |
| **Videoteca** | Series y películas en VHS, separadas por fandom, con la misma entrada AV. |
| **Programación** | Qué hay en antena y qué viene después. Tocar una fila cambia de canal; la antena vuelve al directo. |
| **Canales** | Las doce presintonías en una lista. El control remoto hace zapping a un canal al azar. |
| **Mi parrilla** | FAV guarda lo que suena. Los favoritos forman el canal 12 y van llenando los estantes del mueble de la sala: al pasar el cursor se ve el título y al tocarlos vuelven a la tele. |
| **Sala viva** | La lámpara de lava y la de pie se apagan, la planta se agita, el tocadiscos gira y la gata se despierta. Los pósters son arte oficial pasado a pixel art en el navegador. |
| **En el teléfono** | La tele se ve entera y sus mandos pasan a un panel de pixel art con botones grandes (POWER, canal, volumen, MUTE, LIVE, INFO, FAV, PLAY y MENU). Las secciones se apilan en una columna. |
| **Accesible** | Todo se maneja con teclado y respeta `prefers-reduced-motion`. |

<br />

## Cómo se usa

Abre la [versión publicada](https://melware-labs.github.io/rewind-tv/) y pulsa **POWER**. Desde ahí, los atajos de teclado:

| Tecla | Qué hace |
|---|---|
| `P` | Enciende y apaga la tele (POWER) |
| `↑` `↓` | Cambia de canal |
| `0`–`9` | Va directo a un canal, del 1 al 12 |
| `←` `→` `+` `−` | Baja y sube el volumen |
| `M` | Silencio (MUTE) |
| `L` | Vuelve al directo (LIVE) |
| `I` | Muestra el rótulo del video (INFO) |
| `F` | Guarda el video en Mi parrilla (FAV) |
| `Espacio` | Pausa o sigue un video a la carta (PLAY); el directo no se pausa |
| `H` | Abre la guía de controles (MENU) |

La misma guía está dentro de la tele, en la perilla de la radio o con la tecla `H`.

<br />

## Ejecutarla en tu equipo

Necesitas Node.js 20 o posterior. No hay paquetes que instalar.

**1.** Arranca el servidor local:

| Sistema | Iniciar | Detener |
|---|---|---|
| Windows | `start.cmd` | `stop.cmd` |
| macOS o Linux | `./start.sh` | `./stop.sh` |

O desde una terminal:

```bash
npm start
```

**2.** Abre `http://localhost:5173` en el navegador.

La página tiene que servirse por HTTP: YouTube no deja incrustar videos desde `file://`. Para ver los videos hace falta conexión a internet; Rewind TV no descarga ni guarda copias.

<br />

## Pruebas

Usa el ejecutor de pruebas que trae Node.js:

```bash
npm test
```

Son 88 pruebas en [`tests/`](tests/) y cubren los canales, la emisión en directo, la parrilla, el catálogo, los formatos, el almacenamiento, el servidor y los requisitos no funcionales. Cada prueba lleva la etiqueta `@spec` del requisito que comprueba.

<br />

## Hecha con dbv-specs-ops

El proyecto sigue el ciclo de desarrollo guiado por especificaciones de [dbv-specs-ops](https://github.com/davidbuenov/dbv-specs-ops): primero se escribe qué tiene que hacer, después se planifica, se construye y se prueba contra esa especificación.

| Fase | Qué quedó |
|---|---|
| `/spec` | [SPECIFICATIONS.md](dbv-specs-ops/docs/SPECIFICATIONS.md) con 28 requisitos (REQ y RNF). Todos cumplidos salvo REQ-10, que se retiró. |
| `/plan` | [Arquitectura](dbv-specs-ops/docs/ARCHITECTURE.md) y [plan de implementación](dbv-specs-ops/implementation_plan.md): dominio separado de la interfaz. |
| `/build` | La aplicación y el catálogo de 337 entradas, revisado entrada por entrada. |
| `/test` | 88 pruebas en verde. 27 de los 28 requisitos tienen prueba (el que falta es el retirado). |
| `/code-simplify` | `dbv-lint.py` sin errores. |
| `/ship` | Este README, el [resumen de entrega](dbv-specs-ops/walkthrough.md) y la versión publicada en GitHub Pages. |

El historial de decisiones está en [memory.md](dbv-specs-ops/memory.md) y el backlog en [task.md](dbv-specs-ops/task.md).

<br />

## Estructura

```
├── index.html            # La sala, la tele y las secciones
├── css/
│   ├── styles.css        # Todo el estilo, del pixel art de la sala al tubo de la tele
│   ├── img/              # Sala, tele, cintas y sprites de 4 fotogramas (webp)
│   └── fonts/            # VT323 (licencia OFL)
├── src/
│   ├── main.js           # Une el estado, la tele y las secciones
│   ├── data/             # Catálogo de canales y videos, pósters de la pared
│   ├── domain/           # Reglas sin DOM: directo, parrilla, canales, favoritos
│   └── ui/               # Tele, perillas, intro, secciones, aparatos y pixel art
├── scripts/serve.mjs     # Servidor local con node:http
├── tests/                # Pruebas con node --test
├── docs/                 # Catálogo revisado e imágenes de este README
└── dbv-specs-ops/        # Especificación, plan, memoria y backlog del ciclo SDD
```

<br />

## Licencia

[MIT](LICENSE) © 2026 Melany Martínez Pineda

Los videos son de YouTube y las carátulas y pósters se cargan desde los servidores de Apple Music y TMDB. Rewind TV no usa logotipos de cadenas ni de series.

## Autora

**Melany Martínez** · [@melware-labs](https://github.com/melware-labs)
