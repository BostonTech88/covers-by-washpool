# B2 — Privacidad de cotizaciones por WhatsApp

> DOCUMENTO HISTÓRICO: describe una etapa anterior, no la configuración vigente. Consultar [guía técnica actual](README.md). Meta está pausado; no hay widgets, Resend ni API de correo; Next.js es 15.5.29 y ESLint está configurado. Se conserva el texto como evidencia de esa etapa.


> Actualización 29/11/2026: Meta está pausado y no se carga ni recibe eventos en esta versión. Véase [preparación técnica final](technical-readiness.md). Los resultados y pendientes de Meta descritos abajo corresponden al estado anterior a la pausa.


Fecha: 28 de noviembre de 2026. Rama: `codex/covers-2-sales-redesign`. PR #4.

## Estado

**Corregida la exposición del mensaje en enlaces y verificada localmente. B2 pendiente de validación externa para cerrarlo completamente.** No se modificaron cuentas de Google/Meta, Hostinger ni producción. B1 y sus archivos de dependencias permanecen intactos.

## Riesgo y corrección

Antes, `SecurityQuoteForm` colocaba nombre, teléfono, ciudad, medidas y observaciones en el `href` del enlace WhatsApp. `WhatsAppLink` hacía lo mismo con el mensaje térmico. Aunque nuestros eventos solo pasaban categoría/origen, GA4 puede recoger la URL completa con la medición mejorada (`link_url`). Las etiquetas de terceros también pueden inspeccionar formularios.

Ahora todos los enlaces usan en el DOM únicamente `https://wa.me/525548919773`. El mensaje se construye para `window.open` al activar el enlace, sin escribirlo en `href`, atributos `data-*`, dataLayer ni parámetros de eventos. El formulario de seguridad reutiliza el componente común. Se mantiene el destino, mensaje completo, vista previa, copia manual y aviso de que abrir WhatsApp no confirma recepción.

El clic normal, teclado Enter y botón central utilizan el manejador; `noopener,noreferrer` aísla la pestaña. El menú contextual nativo «abrir/copiar enlace», o navegación sin JavaScript, usa el destino genérico sin mensaje: el formulario mantiene la opción de copiar el mensaje. No se escribe temporalmente información personal en el DOM del enlace para soportar esos casos.

`whatsapp_click` se dirige explícitamente a GA4 (`send_to`) para evitar su distribución automática a Google Ads. Solo admite categorías y orígenes de una lista fija. Meta conserva `WhatsAppClick` como evento personalizado sin información del formulario. No se emiten Lead, Purchase ni conversiones confirmadas. En Meta se configura `autoConfig=false` antes de `init`; esto es una defensa adicional, **no sustituye revisar coincidencia avanzada y reglas de la cuenta**.

## Evidencia de navegador real

Se ejecutó Chrome headless contra `next start` local, cargando las etiquetas reales configuradas en el proyecto. Se abrió el formulario y se usaron exclusivamente datos ficticios identificables: `PRIVTESTNAME8844`, `5550008844`, `PRIVTESTCITY8844`, `8 x 4`, `PRIVTESTNOTE8844`. Se preparó el mensaje y se activó el enlace con un clic de navegador.

Se observaron URLs y cuerpos de solicitudes salientes. El informe conserva únicamente host/ruta, nombres de eventos e indicadores booleanos; no conserva cookies, identificadores de visitante ni cuerpos completos. La navegación a WhatsApp se bloqueó/interceptó: no se envió ninguna solicitud comercial. Las etiquetas reales sí pudieron recibir eventos de prueba de localhost y, antes de corregirlo, los marcadores ficticios. No se consultaron los informes internos de las plataformas para confirmar ingestión.

| Verificación | Antes | Después |
|---|---|---|
| Enlaces DOM con marcadores ficticios | 1 | 0 |
| Solicitudes de analítica con marcadores | Sí: un envío a `analytics.google.com/g/collect` | Ninguna observada |
| Evento propio GA4 `whatsapp_click` | Presente | Presente |
| Distribución del evento propio a Ads | Observada | No observada tras `send_to` |
| Mensaje en apertura programática | No aplicable: navegación nativa anterior | Todos los campos ficticios conservados |

La observación anterior confirma salida de datos ficticios desde el navegador, no una filtración histórica de clientes reales. El envío GA4 detectado estaba agrupado; no se atribuye a un nombre de evento concreto sin evidencia conservada suficiente.

Meta descargó `fbevents.js` y configuración del píxel, pero no se observó una solicitud de evento `/tr` en este entorno. **No equivale a verificar que Meta sea seguro en producción**. Las pruebas unitarias verifican los argumentos propios de `fbq`; configuración por dominio, bloqueos y coincidencia avanzada requieren revisión externa. La búsqueda de marcadores sin procesar tampoco detectaría todas las posibles transformaciones o hashes de datos: por ello no se cierra B2 solo con esta prueba.

## Configuración manual pendiente — requiere autorización

No se han cambiado estos ajustes. Las etiquetas de interfaz pueden variar con el idioma de la cuenta.

### GA4, flujo G-LT5KHNV64F

1. Administrar → Recogida y modificación de datos → Flujos de datos → flujo web → Medición mejorada → engranaje. Desactivar **Clics salientes** e **Interacciones con formularios**. El evento propio `whatsapp_click` permanece y evita doble conteo; `form_submit` solo representa preparación, no recepción comercial.
2. Revisar Recogida de datos proporcionados por usuarios / configuración de etiqueta de Google: desactivar recogida automática y selectores que lean campos de este formulario. No enviar `user_data` desde esta web.
3. Revisar eventos clave y eventos creados/modificados: `whatsapp_click`, `click`, `form_start`, `form_submit`, `quote_start` y `quote_price_shown` no deben transformarse en `generate_lead`, compra o venta ni marcarse como lead confirmado.
4. Defensa adicional en el flujo → Redacción de datos: incluir parámetro de consulta `text`. No confiar en esto para sanear URLs anidadas de eventos: la protección principal es no incluir el mensaje en `href`.

### Google Ads, etiqueta AW-18207597682

1. Objetivos → Conversiones: revisar acciones/importaciones de GA4 y reglas por URL. Ningún clic o formulario preparado debe contarse como contacto recibido o venta ni usarse como conversión primaria de ventas. Si se conserva como microconversión, etiquetarlo inequívocamente como clic/intención y dejarlo secundario.
2. En la etiqueta de Google → Configuración → capacidades de datos proporcionados por usuarios: desactivar detección automática y selectores que lean estos formularios. Revisar también conversiones mejoradas en cada acción relevante: esta web no tiene confirmación comercial verificable que justifique aportar datos personales.
3. Revisar destinos vinculados: `send_to` evita el reparto local del evento propio, pero no elimina importaciones o reglas existentes en las cuentas.

### Meta, píxel 1037537225796173

1. Administrador de eventos → Origen de datos/píxel → Configuración: desactivar **Coincidencia avanzada automática**.
2. Desactivar **Seguimiento automático de eventos sin código**. Revisar la herramienta de configuración de eventos y eliminar reglas de botones/URLs de WhatsApp o del formulario que creen Lead/Purchase o extraigan datos.
3. Revisar conversiones personalizadas: `WhatsAppClick` debe representar intención exclusivamente; no mapearlo a recepción o venta. Conservar el evento personalizado explícito con categoría y origen.

## Validación necesaria para cerrar B2

Después de autorizar y aplicar los ajustes externos, repetir la prueba con datos ficticios y las etiquetas activas en un entorno de revisión autorizado para el dominio, sin contactar clientes. En Network/DebugView/Probar eventos comprobar:

- Mensaje completo únicamente en la apertura de WhatsApp, nunca en `link_url`, cuerpos de eventos, user_data, selectores de formulario o coincidencia avanzada.
- Un evento propio por activación en GA4 y Meta, sin doble conteo automático ni Lead/Purchase/ventas.
- Clic normal, Enter y botón central; comprobar copia manual si el navegador bloquea pestañas.
- Inspeccionar los parámetros de las peticiones, incluidos campos transformados/hasheados de datos proporcionados por usuarios. No compartir un HAR sin sanear.

Los scripts de terceros ejecutan código con acceso al documento; quitar PII del enlace no es un aislamiento absoluto del formulario. Si las cuentas no permiten desactivar la captura automática, se deberá retirar/aislar la etiqueta problemática con autorización, en vez de declarar B2 resuelto.

## Pruebas y alcance

- Build de producción y TypeScript: correctos.
- `npm test`: 9 pruebas aprobadas. Incluye regresiones del destino, codificación íntegra, cálculos, argumentos de analítica, rechazo de etiquetas arbitrarias, href sin mensaje y configuración de Meta antes de init.
- Navegador real antes/después con scripts reales y mensajes ficticios; evidencia saneada en los archivos de traspaso `b2-before.json` y `b2-after.json`.
- Sin cambios en estilos, precios, fórmulas, contenido comercial, SEO ni dependencias de B1.
- No se hizo merge ni despliegue.

## Referencias

- [GA4: link_url contiene la URL completa](https://support.google.com/analytics/answer/13784088?hl=en)
- [GA4: medición mejorada](https://support.google.com/analytics/answer/9216061?hl=en)
- [Configuración de la etiqueta de Google](https://support.google.com/analytics/answer/12131703?hl=en)
- [Meta Pixel: configuración avanzada](https://developers.facebook.com/documentation/meta-pixel/advanced)

## Limpieza posterior: conversión global antigua

Se buscaron todas las referencias a `gtag_report_conversion` y a su etiqueta de conversión en los archivos del proyecto, excluyendo dependencias, compilados y metadatos Git. No había llamadas activas: únicamente su definición en `app/layout.tsx`, declaración en `lib/analytics.ts` y un mock en `tests/whatsapp.test.mjs`.

Se retiraron esos tres elementos y el fragmento que emitía `conversion` con valor 1 MXN. Permanecen intactas las configuraciones generales de GA4/Google Ads, Meta y los eventos `quote_start`, `quote_price_shown` y `whatsapp_click`. La búsqueda posterior no encontró referencias en código ni pruebas. Build, TypeScript y las 9 pruebas pasaron. Esta limpieza no cierra por sí sola la validación externa pendiente de B2.
