# Covers 2.0 — Preparación técnica final

> DOCUMENTO HISTÓRICO: describe una etapa anterior, no la configuración vigente. Consultar [guía técnica actual](README.md). Meta está pausado; no hay widgets, Resend ni API de correo; Next.js es 15.5.29 y ESLint está configurado. Se conserva el texto como evidencia de esa etapa.


29 de noviembre de 2026. Rama `codex/covers-2-sales-redesign`, PR #4.

## Decisión

**APTO CON CONDICIONES para preparar la publicación, con Meta pausado.** Las verificaciones locales están aprobadas. La publicación sigue requiriendo autorización, comprobar la clonación/entorno de Hostinger y validar sus encabezados efectivos. No se ha hecho merge ni despliegue.

## Cambios limitados

- `app/layout.tsx`: retirados Meta SDK, configuración y noscript. Google Tag se carga una vez mediante `next/script` después de la hidratación; una inicialización configura GA4 y Ads. Metadatos y `es-MX` intactos.
- `lib/analytics.ts`: suspendidas todas las llamadas a Meta. Se conservan `quote_start`, `quote_price_shown` y `whatsapp_click`; este último dirigido a GA4, con categorías/orígenes permitidos y sin datos de cotización.
- `components/Hero.tsx`: `fetchPriority="high"` junto al preload existente. Misma imagen, tamaño visual, encuadre y calidad; no se sustituyeron fotografías.
- `next.config.ts`: eliminada la regla global no-store. Next controla los assets versionados y el optimizador; home revalida, `/api/*` queda privado/no-store.
- `.env.local.example`: eliminadas referencias a Resend y variables antiguas; ahora solo explica que no se requieren secretos.
- `.gitignore`: excluye `.env` y `.env.*`, también en subdirectorios; permite plantillas `.env.example` y `.env.*.example`, que nunca deben contener secretos. No modifica archivos ya versionados.
- `.eslintrc.json`: reglas Next Core Web Vitals y TypeScript, sin preguntas interactivas ni desactivación general de reglas.
- Pruebas: actualizadas para Meta pausado y ampliadas para comprobar encabezados HTTP de JS/CSS versionados, home y API retirada.

No se cambiaron precios, fórmulas, estilos, textos comerciales, SEO técnico, enlaces de WhatsApp ni dependencias corregidas en B1. La reducción de JavaScript proviene de retirar Meta y la inicialización duplicada de Google; no se quitaron funciones comerciales. El build informa aproximadamente 114 kB de First Load JS propio; no representa todo el JavaScript externo.

## Verificaciones

| Verificación | Resultado |
|---|---|
| npm ci | Aprobado |
| npm run build | Aprobado, Next 15.5.29 |
| TypeScript --noEmit --incremental false | Aprobado |
| npm test | 9 aprobadas, 0 fallidas |
| npm run lint | Sin errores ni advertencias de reglas; Next avisa que next lint se retirará en Next 16 |
| npm audit --omit=dev | 0 vulnerabilidades |
| git diff --check | Aprobado |
| Reglas de gitignore | Probadas con variantes locales/producción y subdirectorios; plantilla permitida |
| Optimización de imágenes | Las imágenes de next/image responden 200, verificadas por la prueba HTTP |

La instalación sigue notificando 8 paquetes afectados en herramientas de desarrollo (2 altos, 6 moderados), ya documentados en B1. No están en el árbol de producción. No se ejecutó audit fix --force ni se actualizaron dependencias fuera del alcance.

## Encabezados reales, servidor de producción local

- Home `/`: `public, max-age=0, must-revalidate` — evita una copia HTML indefinidamente fresca en CDN.
- JS y CSS en `/_next/static/`: `public, max-age=31536000, immutable`, sin no-store.
- `/api/quote`: 404 y `private, no-cache, no-store, max-age=0, must-revalidate`. La regla de configuración conserva no-store por defecto para `/api/*`; futuros handlers deben mantener una política privada apropiada.
- Imagen pública sin versión: `public, max-age=0`.
- robots: `public, max-age=0, must-revalidate`.

No se presupone que Hostinger conserve exactamente esos encabezados: debe comprobarse tras una publicación autorizada. El CDN podría sobrescribirlos. No se ha modificado el CDN.

## Prueba de privacidad y funcionamiento

Chrome real contra `next start`, etiquetas reales, datos totalmente ficticios y navegación a WhatsApp interceptada para no enviar mensajes:

- Clic izquierdo, Enter y botón central: tres mensajes íntegros con nombre, teléfono, ciudad, medidas y observaciones.
- Tres `whatsapp_click` recibidos por endpoint GA4 con HTTP 204, exactamente uno por activación. Ningún dato del formulario en los parámetros propios.
- No se detectaron los datos ficticios ni variantes/codificaciones/hashes comprobados en las solicitudes observadas; no es una garantía frente a cualquier transformación imaginable.
- `fbq` ausente y **cero solicitudes a Meta/Facebook**, tanto SDK/config como eventos. Tampoco hay noscript en HTML.
- No Lead, Purchase ni etiqueta de conversión histórica de Ads. Las peticiones generales de Ads con nombre de ruta viewthroughconversion correspondieron a `gtag.config`, no a la acción antigua.
- No se observaron clics salientes automáticos ni eventos automáticos de formulario.

La carencia anterior de evidencia de payloads Meta deja de bloquear esta versión porque Meta no se ejecuta. No se certifica la futura reactivación. Sigue siendo responsabilidad de la configuración de cuentas que `whatsapp_click` no se importe o transforme en lead/venta; las pruebas de red no auditan reglas internas de atribución. No se modificaron cuentas.

## Lighthouse móvil

Lighthouse 13.6.0, Chrome headless, servidor local de producción, móvil 412×823, DPR 1,75, CPU ×4 y red simulada. Misma configuración de laboratorio que la referencia; no son Core Web Vitals de usuarios reales.

| Métrica | Auditoría anterior | Compilación final |
|---|---:|---:|
| Rendimiento | 75/100 | **98/100** |
| LCP | 7,6 s | **2,1 s** |
| FCP | 1,4 s | 0,8 s |
| TBT | 110 ms | 100 ms |
| CLS | 0 | 0 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 77 | 77 |
| SEO | 100 | 100 |

Una ejecución preliminar dio 99/100 y LCP 2,1 s; el resultado principal es la repetición final sin otra prueba de navegador en paralelo. Variación entre ejecuciones es normal. Buenas prácticas sigue en 77 por cookies de terceros e incidencias relacionadas del navegador; conservar Ads implica conservar esas solicitudes. No se introdujo un sistema nuevo de analítica.

Se observa un cargador GA4 explícito y un módulo Ads que Google solicita internamente. Antes había dos cargas explícitas y dos inicializaciones. No se promete que Google emita una sola petición JavaScript al servir dos destinos.

## Reactivación futura de Meta

El píxel no fue eliminado de la cuenta. Para reactivarlo, abrir un cambio separado y revisable:

1. Confirmar autorización y mantener desactivadas coincidencia avanzada automática y reglas sin código. Revisar nuevamente conversiones personalizadas y políticas de privacidad aplicables.
2. Recuperar **solo** la integración Meta del historial anterior a esta pausa: SDK, `autoConfig=false` antes de init, ID existente y PageView; evaluar explícitamente si se necesita noscript. No restaurar todo layout, cargas duplicadas de Google ni el helper antiguo de conversiones.
3. Restaurar únicamente el evento personalizado `WhatsAppClick` con categoría/origen de lista permitida, nunca datos de formulario ni Lead/Purchase. Mantener los href libres de mensajes privados.
4. Actualizar las pruebas que hoy exigen Meta ausente. Probar en un entorno autorizado donde Meta emita realmente, inspeccionando payloads y datos normalizados/hasheados con información ficticia, antes de autorizar publicación.

## Riesgos pendientes antes/después de una publicación autorizada

- Recuperar una clonación confiable en Hostinger; no se reprodujo ni reparó su incidente externo desde esta rama.
- Confirmar Node compatible (Sharp requiere >=20.9.0), instalación de dependencias opcionales y optimizador de imágenes en Linux. Las pruebas actuales fueron locales en macOS.
- Verificar caché real del hosting y medir LCP de producción/usuarios reales; Lighthouse local no garantiza esos resultados en red móvil real.
- Confirmar clasificación de `whatsapp_click` como intención, no venta/lead recibido, en las cuentas vinculadas.
- Atender las vulnerabilidades de herramientas de desarrollo en un trabajo separado; no alimentar esas herramientas con configuración no confiable.

No quedan fallos confirmados en las verificaciones locales solicitadas. La pausa de Meta es deliberada y reversible, no una afirmación de que su configuración futura haya sido certificada.
