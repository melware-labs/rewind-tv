# Changelog

Todos los cambios relevantes de Rewind TV se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

---

## [Sin publicar]

### Cambiado
- README ampliado con el mapa de secciones, el flujo de uso y el estado del ciclo SDD.
- Arquitectura y plan de implementación reconciliados con los módulos actuales; se conservaron los IDs de requisitos y se documentó la validación manual pendiente del catálogo.
- Snapshot de tareas y mapa de módulos de memoria actualizados para retirar el estado obsoleto "sin código".
- Las 337 filas del catálogo quedaron en estado "Validado" tras la aprobación explícita de Melany.

### Revisión
- Revisión documental y de seguridad sin hallazgos críticos reportados. `dbv-lint.py --changed` se ejecutó con Python 3.14.10 y terminó con 0 errores; mantiene avisos de IDs repetidos y trazabilidad Spec-to-Test. No se ejecutaron tests.

### Añadido
- REQ-22: cabecera con logo recreado en CSS, menú de secciones, cartel ON AIR y reloj; consola CANAL / NOW PLAYING / NEXT; secciones Programación (guía en directo con horarios) y Canales (botonera de presintonías); ruleta de sintonía y botón PLAY (pausa solo a la carta).
- REQ-21: Videoteca con los VHS agrupados por canal; el disco que suena en la tele se marca como "En la tele".
- REQ-19: botón MENU y tecla H con la guía de controles.
- REQ-21: discoteca con casetes, CDs y VHS con la portada original (Apple Music) y animaciones al pasar el cursor.
- REQ-19: la perilla de canales tiene impresos los números del 1 al 12 y su aguja apunta al canal actual; la de volumen gira según el volumen.
- Catálogo ampliado de 88 a 337 videos: 249 videoclips oficiales completos (canales 1 a 6), verificados como incrustables y de entre 90 s y 12 min, con portada cuando Apple Music la tiene. Quedan como "Pendiente" en docs/CATALOGO.md (RNF-06).

### Cambiado
- Rediseño visual completo con la paleta lavanda, coral, turquesa, mostaza, marfil y ciruela: tele de plástico turquesa con carcasa mostaza, perillas que se giran arrastrando o con la rueda, apagado con punto luminoso y salto de imagen al cambiar de canal; fondo ciruela con grano, mueble y objetos de la época.
- La tele ocupa el hero: logo compacto y tele completa en la primera pantalla. Gabinete de metal gastado, marco cromado, rejilla de madera, placa de aluminio, tubo apagado gris verdoso y sombra en el piso.
- La app se llama ahora Rewind TV (antes RetroZap). La clave del almacenamiento local no cambia, así que los favoritos guardados se conservan.
- Se quitó el control remoto: los controles están en la propia tele (se agregó el pulsador FAV). Los números de canal se escriben con el teclado.
- Se quitaron los paneles de Buscar y Mi parrilla: con la discoteca ya se elige cualquier video. La estrella del control sigue guardando favoritos en el canal 12.
- La tele pasa a ser una de los 70, más grande, inspirada en el componente "Retro TV" de Framer: gabinete de metal gastado, tubo abombado con marco cromado, rejilla de madera y placa con pulsadores (POWER, MUTE, MENU, INFO, LIVE) y perillas de canal y volumen que funcionan.
- El televisor copia el de My90sTV: pantalla 4:3 con bisel fino y marco gris claro, bocinas de malla, franja de botones con interruptor y base de granito con la barra de texto verde. Los videos 16:9 llenan la pantalla de alto.
- Control remoto más pequeño con cruceta (CH arriba y abajo, VOL a los lados, MENU al centro), botones de colores de la paleta y stickers retro en la tele.
- La fila de años y las categorías se probaron y se quitaron porque no gustaron.
- Tele plateada de tubo con bocinas de rejilla, botoncitos bajo la pantalla, base negra rugosa y panel de control aparte con botones de píldora (look de la tele de los 90 de myretrotvs.com, recreado solo con CSS).
- Paleta de colores tomada del tablero de Pinterest «paleta de colores MTV» (Vice City, MTV EMA, Klein/Cítrico y arcoíris) y tipografía gruesa en mayúsculas para logo, títulos y rótulo.
- Barra LCD en el pie de la tele con artista, título y año (idea tomada de myretrotvs.com), panel lateral más compacto y ayuda de teclado movida al pie de la página.
- Tele de plástico marfil con marco azul en la pantalla, panel lateral oliva con perillas oscuras y rejilla de listones, fondo oscuro con humo azul y magenta (copia la tele del logo MTV en neón).
- El número del canal se muestra en el centro unos segundos para tapar el botón de pausa que YouTube dibuja al empezar cada video (no demora el cambio de canal).
- Diseño nuevo inspirado en fotos de teles retro de MTV: cartel de neón, tele de madera con antena, perillas cromadas, panel de marfil con rejilla, cintas VHS para las listas, grano y viñeteado. Sin formas planas.
- Se quitaron todos los tráilers. Series y películas se reparten en 5 canales (Multiverso Marvel, Cartoon Club, Teen Zone, Cine en Casa y Soundtrack FM de canciones). Mi parrilla pasa al canal 12.
- Catálogo solo con contenido completo: se quitaron todas las escenas. 11 canales con nombre propio y 40 videoclips oficiales de la época MTV repartidos por género (REQ-17).
- El reproductor se recorta para que no se vea el título de YouTube,.
- Canales de dos cifras: un 1 espera un momento por si sigue otro dígito.

### Agregado
- Tele en directo según el reloj, con botón EN VIVO (tecla L) y modo a la carta (REQ-14).
- Rótulo AHORA SUENA / A CONTINUACIÓN de 8 s, tecla I (REQ-15).
- Canciones ligadas a cada fandom, con nota verificada (REQ-16).
- Canal 8 de series de los 90 y 2000 en español latino, con canales oficiales y de fans (REQ-17). Mi parrilla pasa al canal 9.
- Escenas en español latino para cada fandom y películas en el canal 8 (renombrado Series y películas) y en Marvel.
- Rediseño Y2K: tele CRT con controles integrados (perillas, panel y rejilla), OSD verde, grano de película y tono retro sobre el video.
- Los tráilers pasan a ser anuncios entre programas, con rótulo EN BREVE (REQ-18).
- El reproductor ya no muestra controles de pausa ni avance.

### Added
- Bootstrap del proyecto: configuración, archivos de activación, licencia MIT y README.
- Especificaciones (REQ-01 a REQ-13, RNF-01 a RNF-07) y sistema de diseño.
- Estructura del proyecto, `package.json`, servidor estático local (`scripts/serve.mjs`) con `start`/`stop` para Windows y Unix (RNF-01, RNF-07).
- Almacenamiento seguro de preferencias (REQ-12) y validación del catálogo (REQ-08, REQ-09), con tests.
- Canales y zapping, errores del reproductor, búsqueda y favoritos con parrilla (REQ-02, REQ-03, REQ-06, REQ-10, REQ-11, REQ-13).
- Catálogo con 8 canales y 28 videos verificados con oEmbed (REQ-02, REQ-08). Pendiente de revisión de Melany.
- Interfaz completa: tele con OSD, estática y líneas de barrido, control remoto con teclado, reproductor de YouTube con aviso de video no disponible, buscador, favoritos y parrilla (REQ-01, REQ-03, REQ-04, REQ-05, REQ-07, REQ-10, REQ-11, REQ-13).
- Funciones puras para OSD, volumen, estática y estado inicial, y tests de los requisitos no funcionales (60 tests en total). Tabla de validación del catálogo en docs/CATALOGO.md.
