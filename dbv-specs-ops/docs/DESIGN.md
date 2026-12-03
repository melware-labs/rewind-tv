# 🎨 Sistema de Diseño: Zapping MTV

> **Fase:** `/spec` (Especificación Visual)
> **Estado:** Borrador
> **Última Revisión:** 2026-12-03

---

```yaml
version: alpha
name: "Zapping MTV"
description: "Tele de tubo de los 2000 en un cuarto oscuro: plástico negro, pantalla con curvatura y líneas de barrido, y colores de neón (rosa, cian y amarillo) para el OSD y el control remoto."

colors:
  primary:      "#ff2d95"   # Rosa neón: botón de encendido, canal activo
  secondary:    "#19e3ff"   # Cian: OSD, números de canal
  accent:       "#ffe600"   # Amarillo: favoritos, avisos
  neutral:      "#0b0b10"   # Fondo del cuarto
  surface:      "#1a1a22"   # Carcasa de la tele y del control remoto
  on-primary:   "#0b0b10"
  on-surface:   "#f4f4f8"
  on-neutral:   "#a9a9b8"
  error:        "#ff5a5a"
  success:      "#3dff8b"
  warning:      "#ffb020"

typography:
  heading:
    fontFamily: "'Arial Black', Impact, system-ui, sans-serif"
    fontSize:   1.75rem
    fontWeight: 900
    letterSpacing: "0.04em"
  osd:
    fontFamily: "'Courier New', ui-monospace, monospace"
    fontSize:   2rem
    fontWeight: 700
    letterSpacing: "0.08em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize:   1rem
    lineHeight: 1.5

spacing:     { xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 40px }
rounded:     { screen: 28px, button: 10px, control: 18px }
```

## Filosofía

- **Nostalgia con humor, no con copia:** evoca la tele de los 2000 sin usar logos ni imágenes de marcas (RNF-05).
- **El contenido manda:** el video ocupa la mayor parte de la pantalla; el OSD es breve (3 s) y desaparece.
- **Sin dependencias:** fuentes del sistema (RNF-01); el aspecto "pixel" del OSD sale de la fuente monoespaciada y de efectos CSS.

## Componentes

| Componente | Descripción |
|---|---|
| Tele | Carcasa `surface`, pantalla 16:9 con `rounded.screen`, líneas de barrido (CSS) y viñeteado. |
| OSD | Texto `osd` en `secondary` con sombra negra, arriba a la izquierda; volumen como barra de bloques. |
| Estática | Ruido animado de 0,5 s entre canales; sin animación con `prefers-reduced-motion` (REQ-07). |
| Control remoto | Botones grandes `rounded.button`: encendido (`primary`), canal ▲▼, volumen, silencio, teclado numérico, favorito (`accent`). |
| Buscador | Campo con estilo de pantalla de menú; resultados en lista con foco visible. |
| Parrilla | Lista reordenable con botones subir y bajar (no solo arrastrar, por accesibilidad). |

## Accesibilidad

- Contraste mínimo WCAG AA para todo texto (OSD sobre video con sombra y fondo semitransparente).
- Foco visible: contorno de 3 px en `accent`.
- Objetivos táctiles de al menos 44 px (RNF-03).
