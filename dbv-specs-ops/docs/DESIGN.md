# 🎨 Sistema de Diseño: Rewind TV

> **Fase:** `/spec` (Especificación Visual)
> **Estado:** Aprobado para rediseño
> **Última Revisión:** 2026-12-03

---

```yaml
version: beta
name: "Rewind TV"
description: "Un cuarto de los 2000 de noche, color ciruela, con una tele de plástico turquesa y mostaza sobre un mueble, objetos de la época alrededor y una interfaz de reproductor multimedia."

colors:
  lavanda:   "#9B85BE"   # Degradados del fondo, etiquetas, R del logo
  coral:     "#EC6146"   # POWER, ON AIR, canal activo, TV del logo
  turquesa:  "#63B8CC"   # Frente de la tele, triángulo del logo
  mostaza:   "#FCBC0A"   # Carcasa lateral, menú activo, PLAY, indicadores
  marfil:    "#EDC8B1"   # Teclas, textos cálidos, pestaña elegida
  ciruela:   "#261B35"   # Fondo principal
  menta:     "#8ED0C8"   # Panel de controles de la tele (derivado)
  osd:       "#7FE0EE"   # OSD, reloj y números de canal (derivado del turquesa)
  texto:     "#F7EAE0"   # Texto sobre ciruela

typography:
  display: "'Arial Black', 'Segoe UI Black', Impact, sans-serif"      # títulos, logo
  etiqueta: "Bahnschrift, 'DIN Alternate', 'Arial Narrow', sans-serif" # menú, botones, rótulos de la tele
  body: "'Segoe UI', system-ui, -apple-system, Roboto, sans-serif"    # contenido
  mono: "Consolas, 'Lucida Console', 'Courier New', monospace"        # reloj, CH, OSD, consola
  mano: "'Segoe Print', 'Bradley Hand', cursive"                      # notas y etiquetas de VHS

rounded:     { tele: 5.5cqw, panel: 2.6cqw, boton: 999px, seccion: 24px }
```

## Filosofía

- **Objeto físico, no ilustración plana:** cada pieza de la tele se construye con capas de luz (arriba a la izquierda), biseles, grano de plástico, sombras de contacto y un cristal convexo con reflejos. Nada de rectángulos lisos.
- **Jerarquía de color:** ciruela domina; turquesa y mostaza son la tele; coral y mostaza marcan lo activo; marfil y lavanda claro para texto. Ningún color compite con la pantalla.
- **Nostalgia sin copiar marcas:** se evoca la época, nunca logos de MTV ni de series (RNF-05). El logo de Rewind TV es un SVG propio (`#logo-rewind`) que se reutiliza en la cabecera, la mosca de la pantalla, la cortinilla y el pie.
- **Tipografía:** Anton para titulares, Barlow Condensed para menú y textos secundarios, IBM Plex Mono para datos técnicos y reloj, y Permanent Marker para los toques escritos a mano. Todas alojadas en `css/fonts/` (RNF-01).
- **La tele:** foto de producto original generada para Rewind TV (turquesa y mostaza, bisel cromado, placa de aluminio, rejilla de lamas y zócalo de nogal), tomando como referencia el realismo de las teles de Framer. Va recortada con canto suavizado (sin halo blanco), a doble resolución, con una sombra en trama de imprenta. Detrás, una tira LED en CSS cambia de color despacio y brilla más con la tele encendida. Su tamaño se calcula con el alto de la pantalla para que siempre se vea entera al abrir. Los controles reales van sobre la placa de aluminio. La pantalla imita la emisión en cinta de los 90: imagen suave y cálida, negros lechosos, grano y rótulos con letras en relieve (RNF-01, RNF-05).

## Componentes

| Componente | Descripción |
|---|---|
| Logo | R lavanda con rebobinado mostaza, "ewinD" marfil, TV coral inclinada, subrayado mostaza y triángulo turquesa, con contorno negro y extrusión. |
| Cabecera | Pegajosa, con menú de cápsulas de plástico (activo en mostaza), cartel ON AIR y reloj LCD. |
| Tele | Carcasa mostaza con rejilla lateral, frente turquesa biselado, tubo hundido, panel menta con LED, perilla de canales cromada con dial, perilla de volumen marfil con escala, ruleta de sintonía, altavoz perforado y teclas con espesor. |
| Pantalla | Intro del canal en el primer encendido de cada visita (rebobinado, logo y jingle propio sintetizado con Web Audio en src/ui/intro.js, a su volumen y respetando MUTE). Ident con el número en el centro y después el rótulo, nunca a la vez. Entrada AV con pantalla azul. Encendido con línea que se abre, nieve y salto vertical al cambiar de canal, apagado en línea y punto luminoso; scanlines, máscara RGB y viñeta. |
| Consola | Mueble ciruela bajo la tele con celdas LCD: CANAL, NOW PLAYING y NEXT. |
| Discoteca / Videoteca | Estantes con repisa: casetes ahumados, cajas de CD con bisagra y reflejo, fundas de VHS con lomo. Hover con elevación; "En la tele" marca lo que suena. |
| Programación | Ficha mostaza "Ahora en antena" y guía de filas por canal con horario y barra de avance. |
| Canales | Botonera de presintonías con número LCD, tipo de canal y lo que suena ahora. |

## Movimiento

- Animaciones con propósito y cortas (≤ 1,1 s); el ambiente (lámpara de lava, LED) es lento y sutil.
- Con `prefers-reduced-motion` se quitan la nieve, el parpadeo, las entradas de sección y los giros.

## Accesibilidad

- Contraste WCAG AA para todo texto; OSD con sombra sobre el video.
- Foco visible: contorno de 3 px en mostaza.
- Objetivos táctiles de al menos 44 px (RNF-03). Perillas y ruleta funcionan con ratón, dedo, rueda y teclado.
