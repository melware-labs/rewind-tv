# 🧠 Memory & Context

> **Frontera de uso (Memory vs. Tasks):**
> - `task.md` → progreso **operativo**: checklist de tareas, Snapshot de Contexto (el paso exacto siguiente), y estado de la sesión.
> - `memory.md` → contexto **cualitativo y temático**: conocimiento persistente, decisiones técnicas profundas, lecciones, y el área del producto en foco (no el paso específico).
> Si hay info que sirva para los dos, prioriza: datos con fecha/paso exacto → `task.md`; razonamiento/por-qué/lecciones → `memory.md`.
>
> *Instrucción para la IA: Consulta este archivo al inicio de cada sesión para recuperar el hilo técnico. Actualiza las secciones correspondientes cuando el workflow lo indique (triggers en `/plan`, `/build`, `/test` y gate en `/ship`).*

## 🎯 Contexto Activo
- **Estado actual:** Rewind TV está implementado y publicado en GitHub Pages. El código vive en `src/`, la interfaz en `src/ui/` y las pruebas en `tests/`.
- **Foco inmediato:** cerrar la revisión SDD. Melany aprobó las 337 entradas actuales del catálogo; `/code-simplify` necesita el linter cuando Python esté disponible.
- **No asumir:** la última ejecución documentada de pruebas no se repitió en esta sesión; consultar `task.md` antes de afirmar resultados recientes.

## 🏗️ Log de Decisiones Técnicas (ADR Ligero)
*Registro de por qué se tomaron ciertas rutas (ej. cambios en librerías, arquitectura o patrones). Formato: `- **AAAA-MM-DD - Título:** decisión y motivo.`*

- **2026-12-03 - Sin dependencias y lógica pura separada de la interfaz:** permite probar con node:test sin navegador (RNF-01).
- **2026-12-03 - Servidor estático local:** YouTube rechaza la incrustación desde file:// (RNF-07).
- **2026-12-03 - Guía calculada con el reloj de emisión:** la Programación usa programacionDesde (src/domain/parrilla.js), que parte de posicionEnDirecto; así la guía nunca se desfasa de lo que se ve (REQ-22).
- **2026-12-03 - Pausa solo a la carta:** el botón PLAY no detiene el directo para no contradecir REQ-14; avisa en el OSD.
- **2026-12-03 - Ruleta con espera antes de fijar canal:** cada paso de giro solo mueve el número y la nieve; el video se carga 450 ms después del último giro, para no pedir un video a YouTube por paso.
- **2026-12-03 - Logo en CSS:** el logo elegido se recrea con texto y CSS porque RNF-05 no permite imágenes propias en la página.
- **2026-12-03 - Nombre Rewind TV:** sustituye a "Zapping MTV" para no evocar una marca (RNF-05).

## ⚠️ Lecciones Aprendidas / Errores Evitados
*Notas sobre bugs específicos, configuraciones que fallaron o refactors intentados para no repetirlos.*

- **2026-12-03 - Tele de los 60:** Melany eligió una tele portátil de los 60 sobre mueble con visor LED, sin control remoto en pantalla y sin números. Todos los mandos de la foto funcionan: CANAL y SINTONÍA (perillas grandes), MUTE, LIVE, INFO, FAV y PLAY (las cinco perillas pequeñas, con su nombre reimpreso), VOLUME y POWER; la guía es el botón rojo del mueble. Los ajustes de imagen (COLOR, TINT...) se descartaron por inútiles.
- **2026-12-03 - Escritorio en pixel art:** Melany rechazó las tarjetas de la portada y el lema "Revive • Disfruta • Repite". En su lugar va un escritorio de noche en pixel art con movimiento (vapor, polvo en la luz, parpadeo de lámpara, parallax) y pósters oficiales pasados a pixel art en un canvas (src/ui/escritorio.js).
- **2026-12-03 - Lámpara de lava:** el código fuente del widget importa `twgl.js` por nombre y rompe la página sin build; se usa su versión empaquetada (`dist/lava-lamp-widget.esm.js`).

## 🚫 Rejection Memory (Caminos Descartados)
*Enfoques probados o evaluados y descartados (una arquitectura que no superó el Architect Review, un arreglo o un refactor que hubo que revertir). La IA la lee antes de proponer un enfoque en `/plan`, `/test`, `/code-simplify` y `/maintain` para no repetirlos. Es evidencia, no una orden: si el contexto cambia, se reabre explicándolo. El número es el máximo + 1 y nunca se reutiliza; una entrada que deja de aplicar se tacha y se anota por qué. Formato: `- **REJECTED-NN** (AAAA-MM-DD) · Ámbito: <dónde aplica> — Intento: <qué se probó> → Motivo: <evidencia del fallo> → En su lugar: <alternativa>`.*

- **REJECTED-01** (2026-12-03) · Ámbito: producto — Intento: asistente de IA integrado (Desktop AI Assistant) → Motivo: pensado para apps de escritorio; en una página sin servidor la clave de API quedaría expuesta → En su lugar: ninguno (Melany lo dejó en No).
- **REJECTED-02** (2026-12-03) · Ámbito: ejecución — Intento: abrir index.html con doble clic → Motivo: YouTube rechaza la incrustación desde file:// → En su lugar: servidor local sin dependencias o GitHub Pages.

## 🗺️ Mapa de Relaciones
*Breve descripción de cómo interactúan los módulos actuales para ayudar a la IA a navegar el código.*

- `src/main.js` coordina catálogo, estado de reproducción, controles y componentes de `src/ui/`.
- `src/data/catalog.js` exporta los datos que valida `src/domain/catalog.js`.
- `src/domain/directo.js` calcula el punto de emisión; `src/domain/parrilla.js` usa ese reloj para construir la guía.
- `src/domain/playlist.js` y `src/domain/storage.js` mantienen favoritos y preferencias en `localStorage`.
- `src/ui/player.js` integra el reproductor oficial de YouTube; los componentes restantes de `src/ui/` dibujan la tele y sus secciones.
- `tests/` cubre reglas de dominio, catálogo, almacenamiento y servidor.

---

## 🧹 Política de Mantenimiento

*Aplicar en cada `/ship` de tipo Major, o cuando este fichero supere las 200 líneas activas (Hot/Warm/Cold, ver `<context_management>` de `MASTER_PROMPT.md`):*

- **Consolida** decisiones relacionadas en una sola entrada.
- **Archiva** los ADRs antiguos y las lecciones ya internalizadas en el código: muévelos a `memory.archive.md` (créalo si no existe) y deja en este fichero una línea por ADR: `- (AAAA-MM-DD) <título>: decisión → motivo clave (detalle en memory.archive.md)`.
- **Elimina** entradas que describan decisiones revertidas o ya obsoletas.
- **Objetivo:** mantener `memory.md` por debajo de ~200 líneas activas para que la IA pueda leerlo íntegramente en cada sesión sin pérdida de atención.

- **ADR (2026-12-03) · Tele de frente con efecto de tubo realista:** Melany quiere sentir que mira una tele de tubo real, no una escena 3D ni una foto. Tele de CSS de frente según la referencia que dio Melany (tele de plástico de los 70: panel lateral, túnel hundido alrededor del tubo, rejilla de altavoz, perilla chica en nicho cuadrado, perilla grande con aro de cobre en nicho redondo, ventilas, teclas y zócalo negro), con controles funcionales, con la paleta "Friends" (lavanda #9D85BE, coral #EC6146, turquesa #63B8CC, mostaza #FCBC0A, marfil #EDC8B1) y la pantalla lleva un efecto CRT suave, para que el video se vea bien: líneas de barrido, máscara RGB, parpadeo, banda de refresco, grano, viñeteado, reflejo del cristal, resplandor y animación de encendido y apagado.
- **REJECTED-03** (2026-12-03) · Ámbito: diseño — Intento: foto de una sala con botones transparentes encima → Motivo: no es una tele real → En su lugar: tele de CSS con efecto de tubo.
- **REJECTED-04** (2026-12-03) · Ámbito: diseño — Intento: sala y tele en 3D con Three.js (carteles, VHS, cámara que se mueve) → Motivo: a Melany no le gustó; no quiere 3D → En su lugar: tele de frente con efecto de tubo realista.
- **ADR (2026-12-03) · Reconstrucción fiel a la imagen A (sustituye a la tele de CSS):** Melany pidió reproducir la imagen A tal cual (cabecera compacta, tele CRT turquesa y mostaza sobre un mueble con objetos, y tres módulos debajo: Discoteca, Programación y Videoteca). La escena (pared, objetos, carcasa y mueble) es un webp propio sacado de A (`css/img/`), con el hueco del tubo transparente: el video va debajo y encima van los controles reales dibujados con HTML y CSS (perillas que giran, teclas que se hunden, piloto que se enciende). Así no se repite REJECTED-03: ningún botón es una zona transparente sobre una foto, cada control se ve y responde. RNF-05 se amplió para permitir esos webp; los logotipos de MTV y de series siguen prohibidos.
- **ADR (2026-12-03) · Tele modelada en 3D con Three.js (sustituye a la carcasa recortada de la imagen A):** Melany rechazó la carcasa sacada de la foto ("la tele la tienes que hacer tú, no recortar imágenes") y también una versión en SVG plana ("de juguete"). Eligió modelarla en 3D. A diferencia de REJECTED-04, aquí solo la tele es 3D: la cámara está fija y mira de frente (proyección descentrada, el plano frontal cae exacto en las coordenadas de siempre), así que el video, el panel y los controles siguen siendo HTML alineados encima, y el resto de la página no cambia. Three.js 0.187 (MIT) va copiado en `src/vendor/three/`, sin npm; si no hay WebGL queda una carcasa CSS de respaldo. Se quitó `css/img/tele.webp` y RNF-05 ya no admite imágenes propias.
- **ADR (2026-12-03) · Tele como foto original generada con capa editorial (sustituye al modelo 3D):** a Melany no le interesa el 3D. Tomó como referencia tres teles de Framer (Retro TV, TV Play y Retro TV Tilt Axis: fotos realistas con el video dentro) y pidió mezclar una imagen original generada, el realismo de una foto real y un toque ilustrado. Se generó en Figma una tele original sin marcas (turquesa, mostaza, cromo, aluminio y nogal), se recortó con el cristal transparente (`css/img/tele.webp`) y se le añadió un collage en CSS y SVG: borde de papel, sombra de trama y anotaciones a rotulador. Se quitó Three.js del proyecto.
