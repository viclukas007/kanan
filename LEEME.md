# Sitio web de Kanán Soluciones Eficientes

Tienda B2B de bioseguridad y control de humedad para productores: menú por problema y por sector, calculadora de
merma en la portada, fichas con datos duros y dos botones en todo el sitio («Solicita diagnóstico» y «Cotiza por
WhatsApp»). Sitio estático en español (`/`) e inglés (`/en/`), generado con Node, animado con GSAP y servido con nginx.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera `dist/` (46 páginas, ES en `/` y EN en `/en/`). |
| `npm run preview` | Sirve `dist/` en http://127.0.0.1:4320 con URLs limpias y 404 por idioma. |
| `npm run revisar` | Con el servidor encendido: enlaces rotos, errores de JS, desborde y capturas en `revision/`. |
| `npm run probar` | Con el servidor encendido: calculadora, formulario, cotización, filtros, menú móvil y 404. |
| `npm run imagenes` | Rehace `public/img` desde `../marca` (fotos a WebP en 640/1280/1920). |
| `npm run fuentes` | Copia las fuentes de la marca a `public/fonts`. |
| `npm run og` | Rehace las imágenes para compartir (`public/img/og.png`, `og-en.png`). |

## Dónde se cambia cada cosa

- Datos del negocio y opciones: `site.config.js`, que incluye WhatsApp, correo, `formEndpoint`, `diagnosticoSinCosto` y `facturacion`.
- Productos: `contenido/productos.js`. Cada dato técnico lleva la URL del fabricante en `fuente`.
- Problemas y sectores: `contenido/temas.js`.
- Textos de portada, interfaz y preguntas frecuentes: `contenido/textos.js`.
- Aviso de privacidad: `contenido/legal.js`.
- Plantillas HTML: `plantillas/`. Estilos: `src/css/`. Interacción: `src/js/`, que esbuild empaqueta en `/assets/sitio.js`.

## Cómo funciona sin servidor propio

- **Diagnóstico:** valida el formulario y abre WhatsApp con el mensaje armado. Si `formEndpoint` tiene una URL, además manda un POST JSON (por ejemplo, a n8n o a un CRM).
- **Cotización:** la lista se guarda en el navegador (`localStorage`) y se envía por WhatsApp o por correo. Aún no hay pago en línea porque no hay precios.
- **Calculadora:** kilos × merma × precio. No promete ningún porcentaje de recuperación; solo muestra cuánto vale cada punto de merma.

## Despliegue (EasyPanel)

`Dockerfile` construye con Node y sirve con nginx en el puerto 80 (`nginx.conf`: URLs limpias, 404 en español e inglés y caché de recursos).

En local: `docker build -t kanan-web:prueba .` y `docker run -d --name kanan-web -p 127.0.0.1:8097:80 --restart unless-stopped kanan-web:prueba` → http://127.0.0.1:8097/
(probado el 17-dic-2026: 19 de 19 pruebas de `npm run probar` pasan contra el contenedor).
En EasyPanel se crea un servicio App apuntando al repositorio `viclukas007/kanan` (rama `main`), con build path `/` y build Dockerfile; el dominio apunta al puerto 80.

## Fuentes e imágenes

- **Cabinet Grotesk** (títulos) se carga desde Fontshare (`api.fontshare.com`). Su licencia no permite publicar los archivos de la fuente, así que no están en el repositorio.
- **Alte Haas Grotesk** (texto) va en `public/fonts`, acompañada de su licencia, como pide su autor.
- `npm run imagenes`, `npm run fuentes` y `npm run og` leen los originales de `../marca`, que no forman parte del repositorio. Sus resultados (`public/img`, `public/fonts`) sí están versionados, así que el sitio se construye sin ellos.
- Las fotos de ambiente son de stock sin IA (Freepik) o de los fabricantes; las de producto, de aguair.com, vulcanmx.com.mx y plasmainnova.com.

## Responsivo

`npm run responsivo` (con el servidor encendido) revisa 12 páginas en perfiles de iPhone, Android, iPad y escritorio: desbordes, texto recortado, letra chica, áreas de toque y el cambio del menú. Las capturas quedan en `revision/responsivo/`.
Para iPhone y Android:
- Los campos usan letra de 16 px o más, para que iOS no haga zoom al tocarlos.
- Los elementos fijos respetan las zonas seguras del notch y de la barra de inicio.
- Los efectos hover solo aplican con mouse: el generador los envuelve en `@media (hover: hover)`.
