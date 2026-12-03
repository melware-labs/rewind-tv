# 🏗 Arquitectura Técnica: Rewind TV

> **Fase:** `/plan` (Planificación Técnica)
> **Estado:** Borrador (pendiente de aprobación del plan)
> **Última Revisión:** 2026-12-03

---

## 🛠 Stack Tecnológico

| Capa | Tecnología | Justificación |
| --- | --- | --- |
| **Lenguaje** | JavaScript (ES modules) con tipos en JSDoc | Sin compilar (RNF-01); los tipos en JSDoc dan documentación y comprobación opcional |
| **Interfaz** | HTML + CSS + JS sin framework | Una sola pantalla; un framework sería peso sin beneficio |
| **Reproductor** | YouTube IFrame Player API (`youtube-nocookie.com`) | Única llamada externa; privacidad (RNF-04) |
| **Persistencia** | `localStorage` del navegador | Sin backend (fuera de alcance); REQ-12 |
| **Servidor local** | `scripts/serve.mjs` con `node:http`, sin dependencias | YouTube exige HTTP(S) (RNF-07) |
| **Testing** | `node:test` + `node:assert` | Integrado en Node 20+, cero dependencias |
| **CI/CD** | Ninguno al inicio; GitHub Pages opcional en `/ship` | Proyecto pequeño |

---

## 📂 Estructura de Directorios

```text
/
├── index.html
├── css/
│   └── styles.css            # Tokens de DESIGN.md como variables CSS
├── src/
│   ├── main.js               # Arranque: une dominio e interfaz
│   ├── data/
│   │   └── catalog.js        # Datos: canales y videos (REQ-02, REQ-08)
│   ├── domain/               # Lógica pura, sin DOM, probable con node:test
│   │   ├── result.js         # ok() / err()
│   │   ├── catalog.js        # validateCatalog (REQ-09)
│   │   ├── channels.js       # zapping y reproducción continua (REQ-02, REQ-03, REQ-06)
│   │   ├── search.js         # normalización y búsqueda (REQ-10)
│   │   ├── playlist.js       # favoritos y parrilla (REQ-11)
│   │   ├── directo.js        # posición en directo según el reloj (REQ-14)
│   │   ├── osd.js            # textos del OSD y de los rótulos (REQ-04, REQ-05, REQ-15)
│   │   ├── estado.js         # estado inicial de la tele (REQ-01)
│   │   └── storage.js        # guardar y leer con validación (REQ-12)
│   └── ui/                   # DOM y efectos
│       ├── player.js         # envoltorio de YouTube + errores (REQ-01, REQ-13)
│       ├── tv.js             # pantalla, OSD, estática (REQ-04, REQ-07)
│       ├── remote.js         # control remoto y teclado (REQ-03, REQ-05)
│       ├── search-panel.js   # buscador (REQ-10)
│       └── playlist-panel.js # favoritos y parrilla (REQ-11)
├── tests/                    # *.test.js, uno por módulo de dominio
├── scripts/serve.mjs         # servidor estático local
├── package.json              # "type": "module"; scripts start y test
└── start.cmd / stop.cmd / start.sh / stop.sh
```

---

## 🔑 Decisiones Técnicas Clave

### Seguridad
- **Inyección de HTML:** todo texto del catálogo, del buscador y de `localStorage` se escribe con `textContent` o `setAttribute`, nunca con `innerHTML` (riesgo de la spec, sección 6).
- **Datos externos:** el catálogo y `localStorage` se validan en el punto de entrada (REQ-09, REQ-12); como no hay Zod, la validación es propia y devuelve `Result`.
- **Secretos:** no hay ninguno; no se usa clave de API.
- **Origen del servidor:** `serve.mjs` escucha solo en `127.0.0.1` y no permite salir de la carpeta del proyecto (sin `..` en rutas).

### Estilo de Código
- **Paradigma:** funciones puras en `domain/`; efectos solo en `ui/`.
- **Un solo `return`** al final de cada función tras las Guard Clauses, y **patrón Result** (`{ ok: true, value } | { ok: false, error }`) en las operaciones que pueden fallar (validación, almacenamiento). Sin `any`: tipos JSDoc (`@typedef`).
- **Excepciones:** se capturan solo las concretas (`SyntaxError` al leer JSON, `DOMException` al guardar).
- **Cabecera** de `project.config.md` en todo archivo nuevo y `@spec REQ-NN` en lo que implementa un requisito.

### Tele en directo (REQ-14)
- `posicionEnDirecto(videos, ahoraMs)` es una función pura: suma las duraciones del canal, toma `ahora mod ciclo` y devuelve el índice y el segundo. Sin servidor ni sincronización: el reloj es la única fuente. El reproductor se carga con `loadVideoById({ videoId, startSeconds })`.
- El reproductor se muestra sin controles (`controls: 0`) y con `pointer-events: none`: en directo no se pausa ni se avanza.

### Gestión de Estado
- Un único objeto de estado inmutable (`{ canal, indice, encendida, volumen, silencio, favoritos }`) y funciones que devuelven un estado nuevo; `main.js` lo guarda y repinta. Las funciones de `domain/` no tocan el DOM, por eso se prueban con `node:test`.
