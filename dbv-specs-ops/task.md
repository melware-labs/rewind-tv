# Backlog - RetroZap

## Contexto del Proyecto (Context Snapshot)
* **Objetivo**: Una tele retro interactiva en el navegador donde se hace zapping entre videoclips pre-2010 y canales de fandoms (Marvel, Stranger Things, Los Juegos del Hambre, Invincible, Harry Potter), con buscador y programación propia.
* **Estado actual**: /plan listo (2026-12-03), pendiente de aprobación de Melany antes de /build.
* **Última decisión técnica**: JavaScript ESM sin dependencias; lógica pura en `src/domain/` probada con node:test; servidor estático local porque YouTube rechaza `file://`.
* **Próximo paso**: Si Melany aprueba el plan, empezar /build por T1.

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
- [ ] **T7** — Tele, OSD, estática y control remoto (REQ-01, REQ-04, REQ-05, REQ-07, RNF-02, RNF-03)
- [ ] **T8** — Reproductor YouTube y errores (REQ-01, REQ-06, REQ-13)
- [~] **T9** — Catálogo generado con 28 videos verificados con oEmbed; falta la revisión de Melany (RNF-06)
- [ ] **T10** — Paneles de buscador, favoritos y parrilla (REQ-10, REQ-11)
- [ ] **T11** — /test, /code-simplify, /ship, video y entrega en OneDrive

## Deuda Técnica
*Mejoras detectadas fuera del foco de la tarea actual, para abordarlas después.*

- Python no está instalado: `dbv-lint.py` no se puede ejecutar; las reglas de un solo `return` y de `@spec` se revisan a mano en `/code-simplify`.
- Renombrar la carpeta local `zapping-mtv` a `retrozap` cuando no esté en uso.

---

## 🔄 Context Snapshot / Snapshot de Contexto

> **Last update / Última actualización:** 2026-12-03
> **Exact point / Punto exacto:** Plan terminado y guardado; sin código todavía.
> **Pending / Pendiente:** Aprobación del plan; T1 a T11.
> **Next step / Próximo paso:** Aprobado el plan, ejecutar /build empezando por T1.
