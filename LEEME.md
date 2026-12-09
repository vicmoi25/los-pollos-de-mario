# Los Pollos de Mario — web

## Ver la web en tu PC
Doble clic en `index.html`. Funciona sin instalar nada.

## Subirla a Hostinger
1. Abre el Administrador de archivos de Hostinger → carpeta `public_html`.
2. Sube **todo el contenido** de esta carpeta, incluido el archivo oculto `.htaccess`
   (evita que los visitantes vean versiones viejas después de un cambio).
3. No hace falta subir `tools/`, `assets/photos/source/` ni este `LEEME.md`.

## Cambiar precios o platos
- Opción simple: edita el texto directamente en `index.html` (busca el nombre del plato).
- Opción ordenada: edita `lib/manifest.js` y luego ejecuta `node tools/build-carta.js`;
  reescribe la carta y los combos de `index.html` con los datos nuevos.

Cada vez que cambies `styles.css` o `main.js`, sube también `index.html` con la fecha
nueva en `?v=AAAAMMDD` (aparece 5 veces en el `<head>`).

## Cómo funciona el pedido
- Cada botón **+** suma el producto a "Tu pedido" (se guarda en el teléfono del cliente).
- "Enviar pedido por WhatsApp" abre el chat con el +51 921 809 050 y el pedido ya escrito:
  productos, cantidades, total referencial y si es delivery o recojo.
- "Pedir ahora" en los combos manda ese combo directo, en un toque.
- El estado "Abierto / Cerrado" usa la hora de Lima y el horario de `lib/manifest.js`.
