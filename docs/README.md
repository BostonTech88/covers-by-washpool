# Covers 2.0 — Guía técnica vigente

Actualizada el 29 de noviembre de 2026. Esta guía es la referencia actual; los demás informes fechados describen decisiones y verificaciones históricas.

## Arquitectura

- `app`: página principal, layout, metadatos/JSON-LD, robots, sitemap, icono y estilos. No hay API de correo ni diagnóstico de proxy.
- `components`: secciones visuales y componentes interactivos. Calculator gestiona entradas/resultados; SecurityQuoteForm prepara el mensaje; WhatsAppLink abre WhatsApp sin incluir datos privados en href; Gallery gestiona expansión y diálogo.
- `lib`: cálculo térmico y mensajes, datos de galería/FAQ, WhatsApp, origen canónico y eventos propios.
- `public/images`: 11 imágenes de la web actual. `app/icon.png` es el icono servido por convención de Next.js.
- `public` raíz: 51 imágenes antiguas conservadas por incertidumbre sobre enlaces públicos externos. No confundir ausencia de referencias internas con ausencia de consumidores externos.
- `tests`: pruebas unitarias de cálculo/mensajes/analítica y prueba HTTP de producción con compilación fresca.

## Puntos de mantenimiento

### Precio

La constante `PRICE_PER_M2` está en `lib/calculator.ts` y permanece en **121 MXN/m²**. No cambiar fórmulas sin pruebas específicas. Si se autoriza cambiar la tarifa, revisar también el texto literal de `lib/faq.ts` y expectativas de `tests/whatsapp.test.mjs` y `tests/site-http.test.mjs`. Hoy coinciden; no se ha refactorizado ese texto.

### WhatsApp

Cambiar únicamente `WHATSAPP_NUMBER` en `lib/whatsapp.ts` cuando se autorice otro número; `WHATSAPP_DISPLAY` deriva de él. Actualizar las expectativas del número en las pruebas. No añadir mensajes privados a href ni atributos DOM: WhatsAppLink prepara la URL al activar el enlace. En menú contextual o sin JavaScript el enlace genérico abre el contacto sin mensaje; el formulario ofrece copia manual. Un clic nunca confirma envío o recepción. Los archivos se adjuntan manualmente dentro de WhatsApp.

### Galería y fotografías

`lib/gallery.ts` define las fotos, textos y procedencia; `components/Gallery.tsx` las muestra y amplía. Añadir derivados optimizados a `public/images`, con respaldo del original y texto alternativo verificable. `components/Hero.tsx` y `components/SafetyCover.tsx` referencian sus fotografías. La imagen social está en metadatos de `app/page.tsx`. Mantener dimensiones/calidad y confirmar las imágenes en la prueba HTTP; no sobrescribir originales sin respaldo.

El [inventario verificable](assets-inventory.json) registra rutas, bytes, SHA-256, referencias internas, decisiones y 15 grupos de duplicados exactos. Es una instantánea de la limpieza, no se actualiza automáticamente.

### SEO y analítica

`lib/seo.ts` centraliza https://www.coversbywashpool.com. Se conservan canonical www, metadataBase, es-MX, sitemap y robots; no se añadió redirección de dominio.

Un cargador Google Tag en `app/layout.tsx` configura GA4 y Google Ads. `lib/analytics.ts` conserva quote_start, quote_price_shown y whatsapp_click. Este último se dirige a GA4 con categoría/origen permitidos, sin datos del formulario. No existe la función antigua gtag_report_conversion ni su fragmento de conversión.

**Meta está pausado:** no SDK, noscript ni envío de eventos. No hay widgets flotantes ni VisitoAI activo. La cuenta/píxel externo no se eliminó. No hay Resend ni variables de correo requeridas. Antes de una futura reactivación de Meta, crear un cambio específico, mantener captura automática desactivada y validar los payloads reales con datos ficticios. No restaurar un layout antiguo completo. El informe histórico [technical-readiness.md](technical-readiness.md) describe el procedimiento; esta guía prevalece sobre sus estados temporales.

## Node e instalación

Next.js 15.5.29, Sharp 0.35.6 según lock. Sharp exige Node **>=20.9.0**; usar una versión LTS soportada por Hostinger que satisfaga ese requisito. Verificaciones locales con Node 24.14.0/npm y macOS: no sustituyen verificar los binarios Linux del hosting. Conservar dependencias opcionales (Sharp/binarios Next) y devDependencies durante el build. Instalar mediante lock:

```sh
npm ci
npm run build
npx tsc --noEmit --incremental false
npm test
npm run lint
npm audit --omit=dev
```

`npm test` incluye una compilación nueva dentro de la prueba HTTP: **no necesita build previo** y falla si el build falla. Ejecutar build antes de test en una revisión completa es redundante pero válido. No ejecutar simultáneamente builds/tests sobre el mismo checkout; Next escribe `.next`. Para ejecutar la web local de producción, usar `npm run build` y `npm start`; `npm run dev` sirve desarrollo en el puerto configurado.

ESLint funciona sin preguntas. `next lint` sigue soportado en Next 15, aunque advierte su futura retirada en Next 16. Las dependencias de desarrollo con avisos conocidos requieren una revisión independiente; la auditoría runtime actual informa cero vulnerabilidades.

## Prueba HTTP: aislamiento y diagnóstico

`tests/site-http.test.mjs`:

1. Ejecuta `next build` desde este proyecto; captura errores y limita la compilación a 120 segundos.
2. Arranca su propio `next start` en `127.0.0.1`, puerto **0**. El sistema operativo asigna un puerto libre sin selección/reserva previa susceptible a carreras.
3. Espera el aviso Ready del proceso hijo, obtiene el puerto de su salida y falla ante error, salida prematura o timeout. Nunca sondea el antiguo puerto fijo 3135.
4. Verifica que el servidor entregue el manifiesto del BUILD_ID recién compilado y que el contenido coincida con el archivo local, antes de ejecutar las comprobaciones HTTP.
5. Cierra únicamente su proceso. Si no termina con SIGTERM, aplica un límite antes de SIGKILL.

No modifica el servidor de producción ni introduce un servidor personalizado en la aplicación. La implementación depende del formato de inicio de Next 15; si cambia al actualizar Next, la prueba falla con diagnóstico en lugar de probar otro servidor.

## Caché y configuración

Se eliminaron únicamente Server Actions experimental sin consumidores y permisos de imágenes remotas Picsum/Unsplash no utilizados. Las imágenes locales, optimizador, generación de build ID y SEO no cambian.

- `/_next/static`: caché inmutable gestionada por Next, comprobada por HTTP.
- Home: `public, max-age=0, must-revalidate`.
- `/api/*`: privado/no-store por defecto; API retirada responde 404.

## Respaldo y retirada de archivos

Respaldo externo al repositorio: `covers-original-assets-37ce297.tar.gz`, junto a su manifiesto. **68 entradas verificadas individualmente** contra SHA-256 antes de eliminar nada. SHA-256 del archivo:

```text
17c504426bd048ea5e0ce8be645471155f6d4a581c4af6e2ca936b204ea39246
```

Se retiraron exclusivamente las cinco portadas JPEG de la raíz, sin referencias en aplicación, metadatos, documentación o configuración versionada. La raíz no es una ruta pública de Next. El respaldo y el commit anterior conservan sus bytes. Reducción de archivos de trabajo: **1.353.896 bytes**; no implica reducción del historial Git.

Los 51 archivos antiguos de public se mantienen: sus rutas podían haber sido compartidas públicamente. No se accedió a logs de Hostinger ni a campañas privadas para descartar esos enlaces. El respaldo local existe, pero debe copiarse a almacenamiento duradero del propietario; no se afirma disponer de una copia externa a este equipo.

Para restaurar, primero verificar el hash del archivo y extraer en una carpeta vacía fuera del proyecto:

```sh
shasum -a 256 covers-original-assets-37ce297.tar.gz
mkdir restauracion-covers
 tar -xzf covers-original-assets-37ce297.tar.gz -C restauracion-covers
```

Comparar archivos con assets-inventory.json antes de devolver una copia al proyecto. No ejecutar una restauración sobre archivos actuales sin revisar. No se reescribió historial Git, modificaron fotos o publicaron cambios.
