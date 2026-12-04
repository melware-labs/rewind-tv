# 📋 Especificaciones: Rewind TV

> **Fase:** `/spec` (Especificación)
> **Estado:** Validado por Melany (2026-12-03); los IDs de video se validan en /build (RNF-06)
> **Última Revisión:** 2026-12-03 (v2: REQ-14, REQ-15 y REQ-16)

---

## Estado actual de las especificaciones

El proyecto cambió después de la primera versión de esta especificación. Los identificadores son inmutables, así que se conservan los requisitos antiguos y se registra su relación con el alcance actual en vez de renumerarlos.

- Las secciones de canales 1 a 16 conservan el alcance inicial. Cuando contradicen los requisitos posteriores de catálogo, canales y controles, manda el alcance posterior de REQ-17, REQ-18, REQ-19, REQ-21 y REQ-22.
- REQ-10 fue retirado; no debe interpretarse como una función pendiente.
- El concepto de favoritos y Mi parrilla de REQ-11 se conserva; los detalles del canal y los controles se rigen por el alcance actual.
- La aplicación incluye el canal de música, la Videoteca, la Discoteca, la guía y los controles descritos en REQ-17 a REQ-22. Esto confirma implementación, no validación manual de todo el contenido.
- **Aprobación de RNF-06 por Melany (2026-12-03):** Melany autorizó el catálogo completo tal como está. Las 337 entradas de `docs/CATALOGO.md` se marcaron como "Validado".
- Las casillas de las secciones heredadas no son una medida fiable del estado actual. El estado operativo se mantiene en `task.md` y el plan as-built.

---

## 🎯 1. Contexto y Objetivos

- **Problema:** La música y las series que a Melany le gustan están repartidas entre YouTube, playlists y recuerdos. Buscar un videoclip de los 2000 o el tráiler de una saga implica abrir muchas pestañas, y no hay una forma divertida de "ponerse a ver algo" sin decidir.
- **Objetivo (Éxito):** Una página web que se vea y se maneje como una tele retro de los 2000: encender, cambiar de canal con un control remoto, encontrar cualquier video con un buscador y guardar una parrilla propia. Se considera conseguido si, en un video de 1 a 2 minutos, se enciende la tele, se hace zapping por todos los canales, se busca un video, se marca como favorito y se reproduce la parrilla propia.

## 👥 2. Usuarios y Escenarios

- **Perfil de Usuario:** Una fan de series y de la música pre-2010 (Melany) y cualquiera que abra la página: sin cuenta ni instalación.
- **Escenarios Clave:**
  - *Escenario A:* "Enciendo la tele, pulso canal arriba varias veces y voy viendo qué hay en cada canal, con estática entre uno y otro."
  - *Escenario B:* "Escribo 'Linkin Park' o '2003' en el buscador y salto al video."
  - *Escenario C:* "Marco cinco videos como favoritos, los ordeno y los pongo en el canal de mi parrilla para que se reproduzcan seguidos."
  - *Escenario D:* "Un video no se puede incrustar: la tele me avisa, me ofrece abrirlo en YouTube y pasa al siguiente sin quedarse en negro."

## ✨ 3. Funcionalidades Principales (Requisitos)

*Cada requisito lleva un ID único e inmutable. Se cita en el código y en los tests con `@spec REQ-NN`.*

### Tele y canales
- [x] **REQ-01 · Tele con pantalla de video:** La página muestra una tele con marco y una pantalla donde se reproduce el video del canal actual, mediante el reproductor oficial incrustado de YouTube. Criterio: al cargar, la tele está apagada y un botón de encendido la enciende y reproduce el canal 1.
- [x] **REQ-02 · Canales:** Hay 8 canales numerados. Canal 1: videoclips de los 90. Canal 2: videoclips de 2000 a 2009. Canales 3 a 7: Marvel, Stranger Things, Los Juegos del Hambre, Invincible y Harry Potter. Canal 8: Mi parrilla (REQ-11). Cada canal tiene un nombre visible y una lista de videos.
- [x] **REQ-03 · Zapping:** Se cambia de canal con los botones de canal arriba y abajo del control remoto en pantalla, con las flechas del teclado y tecleando el número. Al pasar del último canal se vuelve al primero y viceversa. Un número de canal inexistente se ignora.
- [x] **REQ-04 · OSD (información en pantalla):** Al cambiar de canal o de volumen se muestra durante 3 segundos el número y nombre del canal, o el nivel de volumen, y después desaparece. Muestra también el título y artista o serie del video actual. Lo que se elige en la Discoteca o la Videoteca entra por la entrada AV, como en las teles clásicas: pantalla azul de vídeo, "AV" en lugar del número y el aparato (Cinta VHS, Video CD o Casete) en el OSD, la consola y la franja. Al girar el canal o volver al directo se sale de AV.
- [x] **REQ-05 · Volumen y silencio:** El control remoto sube y baja el volumen (0 a 100, de 10 en 10) y tiene botón de silencio. El estado se refleja en el OSD.
- [x] **REQ-06 · Reproducción continua:** Al terminar un video empieza el siguiente del mismo canal; al terminar el último se vuelve al primero.
- [x] **REQ-07 · Efectos retro:** La pantalla tiene líneas de barrido y viñeteado tipo tubo, y entre canales se ve estática durante 0,5 s. Con la preferencia del sistema `prefers-reduced-motion` la estática y el parpadeo se sustituyen por un cambio inmediato.

### Contenido
- [x] **REQ-08 · Catálogo de datos:** Los videos viven en un archivo de datos propio, separado de la lógica. Cada entrada tiene: ID de video de YouTube (11 caracteres), título, artista o serie, año, canal, tipo (`videoclip`, `cancion` o `trailer`), duración en segundos y, opcionalmente, una nota. No hay ningún video en el catálogo que Melany no haya validado (RNF-06).
- [x] **REQ-09 · Validación del catálogo:** Al cargar, el catálogo se valida: se descartan las entradas con ID mal formado, campos vacíos, tipo desconocido, duración que no sea un entero entre 10 y 7200 segundos, nota de más de 120 caracteres, canal inexistente o, en los canales 1 y 2, un año fuera de su rango; se avisa en consola de cuáles y la tele sigue funcionando con las válidas.
- [x] ~~**REQ-10 · Buscador global:**~~ *Retirado el 2026-12-03 a pedido de Melany: la discoteca (REQ-21) ya permite elegir cualquier video.* Un campo de búsqueda filtra todo el catálogo por título, artista o serie y año, sin distinguir mayúsculas ni acentos. Elegir un resultado cambia al canal del video y lo reproduce. Sin resultados, muestra un mensaje claro.
- [x] **REQ-11 · Favoritos y Mi parrilla:** Cada video se puede marcar o desmarcar como favorito. Los favoritos forman el último canal, Mi parrilla (canal 12). Se marcan y desmarcan con la estrella del control remoto; el panel para reordenarla se retiró el 2026-12-03 porque la discoteca lo hacía innecesario. Si está vacía, el canal 8 muestra una pantalla de "sin programación".
- [x] **REQ-12 · Persistencia local:** Favoritos, orden de la parrilla, volumen y último canal se guardan en el navegador y se recuperan al volver. Si los datos guardados están corruptos o el navegador no permite guardar, la tele arranca con los valores por defecto sin errores visibles.
- [x] **REQ-13 · Video no disponible:** Si YouTube informa de que un video no se puede reproducir o incrustar, la tele muestra un aviso con un enlace "Abrir en YouTube", y pasa al siguiente video tras 5 segundos sin quedarse en negro.

### Tele en directo, rótulos y mezclas
- [x] **REQ-14 · Televisión en directo:** Los canales 1 a 11 emiten según el reloj: cada canal repite su lista en bucle y la posición (qué video y en qué segundo) se calcula con la hora, así que a la misma hora todos ven lo mismo. Al cambiar de canal se entra a mitad del video, como en una tele real. Mi parrilla (canal 12) empieza siempre desde el principio. Un video elegido en el buscador o en la parrilla se ve desde el principio ("a la carta"), y el botón EN VIVO (tecla L) vuelve a la emisión. El OSD indica EN DIRECTO o A LA CARTA. Si un video falla, el siguiente empieza en el segundo 0. El reproductor no muestra controles de pausa ni de avance, porque la tele en directo no se pausa.
- [x] **REQ-15 · Rótulos de canal de música:** Al empezar cada video aparece durante 8 segundos una barra inferior con AHORA SUENA (artista, título, año y tipo) y A CONTINUACIÓN (el siguiente del canal, o ninguno si es el último de la parrilla). La tecla I la vuelve a mostrar. Con la preferencia de reducir movimiento aparece sin animación.
- [x] **REQ-16 · Mezclas con sentido:** Los canales de fandom mezclan tráilers con canciones ligadas a la obra (que suenan en ella o son de su banda sonora). Cada canción lleva una nota con el vínculo, que se ve en el rótulo y en el buscador, y la búsqueda por el nombre de la serie también encuentra sus canciones. Solo se incluyen vínculos comprobados en una fuente y validados por Melany.
- [x] **REQ-17 · Solo contenido completo, repartido en canales con nombre propio:** No hay escenas ni recortes: solo videoclips y canciones completos, episodios de 17 minutos o más y películas de 60 minutos o más. Hay 12 canales: música (Hits 90 Replay, Pop Princess, Boy Band Zone, Rock Alterno, Hip Hop Block, Latino Vibes), Multiverso Marvel (series y películas de Marvel), Soundtrack FM (canciones de series y películas), Cartoon Club (series animadas), Teen Zone (series juveniles), Cine en Casa (películas) y Mi parrilla. El doblaje de series y películas es en español latino. Se usan canales oficiales y de fans; la tabla de validación dice quién publicó cada uno. Con más de 9 canales, teclear un 1 espera un momento por si sigue un 0 o un 1.
- [x] **REQ-18 · Sin tráilers:** El catálogo no incluye tráilers, ni como programa ni como anuncio. (La función de intercalar anuncios sigue en el código, sin uso, por si más adelante se quiere.)

### Televisor, control y discoteca
- [x] **REQ-19 · Controles en la tele:** La propia tele tiene los pulsadores POWER, MUTE, MENU, INFO, LIVE y FAV, y dos perillas: canal (mitad izquierda baja, derecha sube) y volumen. No hay control remoto aparte; los números de canal se escriben con el teclado. MENU (o la tecla H) abre una guía con todos los controles; se cierra con Esc, con la X o haciendo clic fuera, y el foco vuelve al botón. Las perillas también se giran arrastrando con el ratón o el dedo y con la rueda del ratón.
- [x] **REQ-22 · Programación, canales y estado de emisión:** (2026-12-03) No hay barra superior: la pantalla de la radio reloj del mueble marca la hora y un indicador ON AIR que solo se enciende con la tele emitiendo, y el logo es la placa de marca de la tele. El menú (Inicio, Discoteca, Videoteca, Programación, Canales y la guía de controles) se despliega dentro de la pantalla con la tecla MENU de la columna derecha, funciona con la tele apagada, se maneja con flechas, Enter y Escape, y marca la sección visible. Bajo la tele, una consola indica CANAL, NOW PLAYING y NEXT. La sección Programación muestra, calculado con el mismo reloj que la emisión (REQ-14), el programa en antena de cada canal en directo con su horario y avance, y los siguientes; la sección Canales es una botonera con los 12 canales y lo que suena en cada uno. Elegir un canal en cualquiera de las dos lo sintoniza y enciende la tele si está apagada. De las dos perillas grandes, la de arriba cambia de canal (arrastrar, rueda, flechas con foco o un clic a cada lado), muestra nieve mientras gira y fija el canal al soltarla, y la de abajo es el volumen. En la columna derecha hay además un botón PLAY que pausa y sigue solo los videos a la carta: en directo avisa que la emisión no se pausa. Nada de esto inventa contenido: todo sale del catálogo.
- [x] **REQ-21 · Discoteca y Videoteca:** Debajo de la tele hay estantes con la portada original del álbum o de la obra: en la Discoteca, casetes (música de los 90) y CDs (música de los 2000); en la Videoteca, VHS de series y películas agrupados por canal. Al pasar el cursor la caja se eleva, el CD sale del estuche y gira, y las ruedas del casete giran. El disco que está sonando en la tele se marca como "En la tele". Al elegir uno se pone en la tele.

### No funcionales
- [x] **RNF-01 · Sin dependencias ni compilación:** Solo HTML, CSS y JavaScript, sin npm ni paso de build.
- [x] **RNF-02 · Accesibilidad:** Todo se puede manejar solo con teclado, los botones tienen nombre accesible, el foco es visible y el texto del OSD cumple contraste WCAG AA.
- [x] **RNF-03 · Responsive:** Se usa en escritorio y en pantalla de teléfono: la tele se ve entera, sin recortarse por los lados, y sus mandos pasan a un panel propio debajo de la sala (encender, canal, volumen, MUTE, LIVE, INFO, FAV, PLAY y MENU) con botones de al menos 44 px que ejecutan las mismas acciones que los mandos de la tele. El menú se desliza en horizontal.
- [x] **RNF-04 · Privacidad:** Sin cuentas, sin analítica y sin cookies propias; solo almacenamiento local del navegador. Se usa el dominio `youtube-nocookie.com` para el reproductor. Las portadas se piden a Apple sin enviar la página de origen (`referrerpolicy="no-referrer"`).
- [x] **RNF-05 · Marcas e imágenes:** No se usan logotipos de MTV ni de ninguna serie o saga. Las imágenes propias son `css/img/tele.webp` y las piezas en pixel art de la portada, generadas para Rewind TV sin marcas ni texto: `sala.webp` (la sala de noche con el mueble de tele de los 70, con los estantes vacíos), `cintas.webp` (las cintas del mueble: cada favorito ocupa un hueco del estante, la música en la fila de casetes y los videos en la de VHS, muestra su título al pasar el cursor y al tocarlo suena en la tele), `radio.webp` (la radio reloj del hueco del mueble) y cinco sprites animados de cuatro fotogramas (`sprite-lava.webp`, `sprite-planta.webp`, `sprite-pie.webp`, `sprite-tocadiscos.webp` y `sprite-gata.webp`) que se animan en bucle y reaccionan al tocarlos. Las secciones de abajo son muebles de la misma sala y cada una tiene su aparato, también un sprite de cuatro fotogramas: el radiograbador de la Discoteca (`sprite-radiograbador.webp`) y la videocasetera de la Videoteca (`sprite-video.webp`) ponen algo al azar de su estante y reciben volando la caja elegida, la antena de la Programación (`sprite-antena.webp`) vuelve al directo y el control remoto de Canales (`sprite-remoto.webp`) hace zapping. Las portadas de los estantes se pasan a pixel art en el navegador con la paleta de la sala. La tele es una foto original de una tele portátil de los 60, generada para Rewind TV (sin marcas ni números en las esferas), con el cristal recortado para que el video quede dentro. Sus mandos son controles reales hechos con recortes de la misma foto: las dos perillas grandes (CHANNEL y VOLUME) giran, las seis perillas pequeñas son las teclas MUTE, LIVE, INFO, FAV, PLAY y MENU, y la palanca es POWER. No se dibujan ilustraciones ni stickers en SVG propios: los elementos decorativos nuevos se toman de componentes existentes con licencia que lo permita. El logo de Rewind TV está hecho con texto y CSS, y la consola de la radio, las teclas, el piloto y el efecto de tubo y de cinta son HTML y CSS reales. Fuera de eso, las únicas imágenes son las portadas originales de la discoteca (REQ-21), que se cargan desde el servidor de imágenes de Apple Music (`is*-ssl.mzstatic.com`) o, para películas y series que Apple ya no ofrece, desde el de TMDB (`image.tmdb.org`), y solo si el catálogo trae una URL de uno de esos dos servidores. Los pósters de papel de la pared de la sala (margen claro con bisel y, en algunos, la esquina despegada, hechos con CSS; la imagen con tramado por canal para que se reconozca) son el arte oficial de bandas sonoras de películas (`src/data/posters.js`) y algunas portadas del catálogo, también desde `is*-ssl.mzstatic.com` y sin referrer, pasados a pixel art en el navegador.
- [x] **RNF-06 · Datos validados:** Ningún dato (título, artista, año, serie) entra en el catálogo sin que Melany lo haya revisado; no se escribe nada de memoria sin comprobarlo.
- [x] **RNF-07 · Servido por HTTP:** La página debe funcionar servida por HTTP(S), con un servidor local sin dependencias y en GitHub Pages, porque YouTube rechaza la incrustación desde `file://`.

## 🏗️ 4. Propuesta de Solución Técnica (Resumen)

- **Enfoque:** Página estática. La lógica pura (validación del catálogo, búsqueda, cambio de canal, parrilla) va en módulos de JavaScript sin dependencias del navegador, para poder probarla con `node:test`; la interfaz (tele, control remoto, OSD) los consume. Detalle en `ARCHITECTURE.md` (fase `/plan`).
- **Dependencias Críticas:** YouTube IFrame Player API (reproductor). Node.js solo para tests y para el servidor estático local.
- **Oportunidades de Skills y MCPs:** No aplica: no hay lógica interna que exponer a agentes.
- **Sistema de Diseño:** Ver `docs/DESIGN.md`.

### 4.1. Agent Readiness Checklist (Proyectos Web)
No aplica: `Agent Readiness (Web): No` en `project.config.md` (página local de un solo usuario). Si se publica en GitHub Pages se puede reabrir.

### 4.2. Subsistema de IA Generativa de Escritorio
No aplica: `Desktop AI Assistant: No`.

## 🚫 5. Fuera de Alcance (Out of Scope)

- [x] Asistente o recomendador con IA (decidido: se deja en No).
- [x] Cuentas de usuario, backend, base de datos y sincronización entre dispositivos.
- [x] Buscar videos en YouTube desde la app (requeriría clave de API).
- [x] Descargar o copiar videos: solo se incrustan desde YouTube.
- [x] App móvil o de escritorio nativa.
- [x] Subir videos propios.
- [x] Cine y series clásicos de dominio público (canal extra): se estudiará después, verificando título por título.

## ⚠️ 6. Riesgos y Mitigación

- **Riesgo:** Los relojes de los dispositivos pueden estar desajustados, así que la emisión en directo no coincidiría exactamente entre dos personas.
  - **Mitigación:** Se usa `Date.now()` del dispositivo; unos segundos de diferencia no se notan, y se documenta. Las duraciones del catálogo son las que devuelve YouTube; si un video termina antes de lo previsto, se pasa al siguiente sin repetir el final.
- **Riesgo:** Un vínculo entre canción y obra que no sea cierto.
  - **Mitigación:** REQ-16 y RNF-06: cada nota se comprobó en Wikipedia y se muestra en `docs/CATALOGO.md` para que Melany la valide.
- **Riesgo:** Muchos videoclips, sobre todo de discográficas, tienen la incrustación desactivada y no se reproducen dentro de la tele.
  - **Mitigación:** Al construir el catálogo se comprueba cada video; REQ-13 cubre los que fallen después, con enlace a YouTube y salto al siguiente.
- **Riesgo:** Un video puede ser eliminado o hacerse privado con el tiempo.
  - **Mitigación:** REQ-13 y REQ-09; el catálogo es un archivo de datos fácil de corregir.
- **Riesgo:** El reproductor no arranca desde `file://`.
  - **Mitigación:** RNF-07: servidor estático local (`start.cmd` / `start.sh`) y publicación en GitHub Pages; el README lo explica.
- **Riesgo de Seguridad y Privacidad:** Entradas del catálogo o datos de `localStorage` manipulados que inyecten HTML.
  - **Mitigación:** Todo texto del catálogo y del buscador se inserta como texto (`textContent`), nunca como HTML; se valida en REQ-09 y REQ-12.
- **Riesgo de contenido:** Datos inventados o erróneos sobre canciones y series.
  - **Mitigación:** RNF-06; los datos se validan con Melany antes de entrar.
- **Riesgo de marcas y derechos:** Usar logos de MTV o de las sagas.
  - **Mitigación:** RNF-05. Los videos se incrustan desde el canal oficial de YouTube sin copiarlos.

## ❓ 7. Preguntas Abiertas

- [x] **(Resuelta) Catálogo de videoclips:** Melany aprobó los 12 candidatos (Spice Girls, Backstreet Boys, Nirvana, Britney Spears, Avril Lavigne, Linkin Park, Beyoncé, OutKast, Green Day, Gorillaz, My Chemical Romance y Rihanna). Los IDs se buscan en `/build`, se comprueba que se pueden incrustar y Melany los revisa en una tabla antes de entrar al catálogo (RNF-06).
- [x] **(Resuelta) Canales de fandom:** Tráilers oficiales publicados en los canales oficiales de YouTube. Los títulos concretos se proponen en `/build` y Melany los valida igual que los videoclips.
- [x] **(Resuelta) Nombre:** Rewind TV (antes "Zapping MTV"), para evitar evocar una marca. Se mantiene la carpeta local `zapping-mtv`, que se puede renombrar después.

## 🧪 8. Criterios de Evaluación y Evals (No Deterministas)

No aplica: no hay componentes de IA ni prompts. La validación se hace con tests deterministas con `node:test` (ver `/test`).

---
**Instrucción para la IA:** No pases a la fase `/plan` hasta que las "Preguntas Abiertas" críticas hayan sido resueltas o tengan un camino de solución definido.
