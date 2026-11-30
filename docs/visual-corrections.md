# Correcciones de revisión visual — 28 noviembre 2026

> DOCUMENTO HISTÓRICO: describe una etapa anterior, no la configuración vigente. Consultar [guía técnica actual](README.md). Meta está pausado; no hay widgets, Resend ni API de correo; Next.js es 15.5.29 y ESLint está configurado. Se conserva el texto como evidencia de esa etapa.


Aplicadas sobre `codex/covers-2-sales-redesign`, para actualizar el PR #4.
Sin rediseño adicional ni cambio de arquitectura.

- Retirados componente/renderizado/estilos del botón flotante propio y script de
  VisitoAI. Conservados enlaces normales y número centralizado.
- Hero, footer, FAQ y descripciones SEO no prometen envíos nacionales ni añaden
  restricciones geográficas. Disponibilidad y costo se confirman por WhatsApp.
- Textos secundarios móviles aumentados a 12–14 px; aclaraciones a 13 px y
  contraste reforzado. Entradas numéricas a 16 px. Secciones a 40 px de espacio
  vertical y retirado espacio inferior reservado para widgets. Fotos y botones
  conservan dimensiones.
- Tarifa complementaria a 14 px; resultado móvil a 42 px. Precio de 121 MXN/m²,
  fórmulas, número de contacto, canonical, metadataBase, es-MX, sitemap y robots
  sin cambios. No se añadió ubicación a la calculadora.

## Verificación

- Build aprobado (Next.js 15.5.18).
- TypeScript aprobado: `npx tsc --noEmit --incremental false`.
- Siete pruebas aprobadas; regresión HTML verifica ausencia de widgets y de
  frases nacionales retiradas. Fórmulas y $121 siguen cubiertos por pruebas.
- Enlaces de WhatsApp del HTML y los generados por cálculo/formulario apuntan al
  número configurado con texto codificado. Rectángulo 8 × 4 m = $3,872 MXN.
- Formulario de seguridad comprobado con datos ficticios, sin enviar mensajes.
- Revisión visual a 1440 y 390 px. Sin widgets; documento móvil de 390 px, sin
  desbordamiento horizontal. Sólo el enlace accesible Saltar al contenido conserva
  posición fija (no es un widget).
- Búsqueda en app/components/lib sin promesas nacionales ni scripts flotantes.
- Capturas completas y de cálculo entregadas como PNG fuera del repositorio.

No se prueba recepción real de WhatsApp ni teléfono físico. Los scripts de
analítica existentes se conservan. La tarea no resuelve los fallos de clonación
de Hostinger ni cambia su configuración. No merge ni despliegue.
