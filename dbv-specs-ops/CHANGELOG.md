# Changelog

Todos los cambios relevantes de RetroZap se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

---

## [Sin publicar]

### Added
- Bootstrap del proyecto: configuración, archivos de activación, licencia MIT y README.
- Especificaciones (REQ-01 a REQ-13, RNF-01 a RNF-07) y sistema de diseño.
- Estructura del proyecto, `package.json`, servidor estático local (`scripts/serve.mjs`) con `start`/`stop` para Windows y Unix (RNF-01, RNF-07).
- Almacenamiento seguro de preferencias (REQ-12) y validación del catálogo (REQ-08, REQ-09), con tests.
- Canales y zapping, errores del reproductor, búsqueda y favoritos con parrilla (REQ-02, REQ-03, REQ-06, REQ-10, REQ-11, REQ-13).
- Catálogo con 8 canales y 28 videos verificados con oEmbed (REQ-02, REQ-08). Pendiente de revisión de Melany.
- Interfaz completa: tele con OSD, estática y líneas de barrido, control remoto con teclado, reproductor de YouTube con aviso de video no disponible, buscador, favoritos y parrilla (REQ-01, REQ-03, REQ-04, REQ-05, REQ-07, REQ-10, REQ-11, REQ-13).
- Funciones puras para OSD, volumen, estática y estado inicial, y tests de los requisitos no funcionales (60 tests en total). Tabla de validación del catálogo en docs/CATALOGO.md.
