# Backlog - Rewind TV

## Contexto del Proyecto (Context Snapshot)
* **Objetivo**: Una tele retro interactiva en el navegador donde se hace zapping entre videoclips pre-2010 y canales de fandoms (Marvel, Stranger Things, Los Juegos del Hambre, Invincible, Harry Potter), con buscador y programación propia.
* **Estado actual**: /build terminado (T1 a T10). Verificado en Chrome: encendido, zapping, teclado numérico, búsqueda, favoritos y aviso de video no disponible. Pendiente: /test final, /code-simplify, /ship y entrega.
* **Última decisión técnica**: JavaScript ESM sin dependencias; lógica pura en `src/domain/` probada con node:test; servidor estático local porque YouTube rechaza `file://`.
* **Próximo paso**: Melany revisa el catálogo (T9); luego /test, /code-simplify y /ship.

## Checklist de Tareas

- [x] **Bootstrap del framework** — configuración, activadores, git, licencia y README
- [x] **/spec** — REQ-01..REQ-13 y RNF-01..RNF-07; DESIGN.md
- [x] **/plan** — ARCHITECTURE.md e implementation_plan.md
- [x] **T1** — Estructura, `package.json`, `serve.mjs`, `index.html`, `styles.css` (RNF-01, RNF-07)
- [x] **T2** — `result.js` y `storage.js` (REQ-12)
- [x] **T3** — Validación del catálogo (REQ-08, REQ-09)
- [x] **T4** — Canales y zapping (REQ-02, REQ-03, REQ-06)
- [x] **T5** — Búsqueda (REQ-10)
- [x] **T6** — Favoritos y Mi parrilla (REQ-11)
- [x] **T7** — Tele, OSD, estática y control remoto (REQ-01, REQ-04, REQ-05, REQ-07, RNF-02, RNF-03)
- [x] **T8** — Reproductor YouTube y errores (REQ-01, REQ-06, REQ-13)
- [~] **T9** — Catálogo generado con 28 videos verificados con oEmbed; falta la revisión de Melany (RNF-06)
- [x] **T10** — Paneles de buscador, favoritos y parrilla (REQ-10, REQ-11)
- [~] **T11** — /test hecho (60 tests, todos los REQ y RNF verificables con test); faltan /code-simplify, /ship, video y entrega

- [x] **T12** — Catálogo con tipo, duración y nota; 6 canciones verificadas (REQ-08, REQ-09, REQ-16)
- [x] **T13** — Posición en directo (REQ-14)
- [x] **T14** — Textos de rótulo y búsqueda por nota (REQ-15, REQ-16)
- [x] **T15** — Interfaz: directo, EN VIVO y rótulos (REQ-14, REQ-15)
- [x] **T16** — Tests de trazabilidad y tabla del catálogo
- [x] **T17** — Paleta Friends y efecto de tubo realista en la pantalla (REQ-19, RNF-05)
- [x] **T18** — Rediseño de identidad: tele, cabecera, Discoteca, Videoteca, Programación y Canales (REQ-19, REQ-21, REQ-22)

## Deuda Técnica
*Mejoras detectadas fuera del foco de la tarea actual, para abordarlas después.*

- Python no está instalado: `dbv-lint.py` no se puede ejecutar; las reglas de un solo `return` y de `@spec` se revisan a mano en `/code-simplify`.
- Renombrar la carpeta local `zapping-mtv` a `rewind-tv` cuando no esté en uso.

---

## 🔄 Context Snapshot / Snapshot de Contexto

> **Last update / Última actualización:** 2026-12-03
> **Exact point / Punto exacto:** Plan terminado y guardado; sin código todavía.
> **Pending / Pendiente:** Aprobación del plan; T1 a T11.
> **Next step / Próximo paso:** Aprobado el plan, ejecutar /build empezando por T1.
