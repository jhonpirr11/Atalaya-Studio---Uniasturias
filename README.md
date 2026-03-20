Aqui las instrucciones para ejecutar profe

##  Estructura

- `index.html` - Landing / UI
- `css/styles.css` - Estilos personalizados
- `js/main.js` - Lógica de UI, validaciones, microinteracciones
- `js/api.js` - Conexión con API (LocalStorage + envío de contacto)
- `server.js` - API Express para recibir mensajes de contacto
- `data/messages.json` - Almacenamiento simple de mensajes

##  Ejecutar en local

1. Instala dependencias:

npm install

2. Levanta el servidor (sirve frontend y API):

npm run dev

3. Abre en el navegador:

http://localhost:3000

###  Build / Optimización 

Para generar una versión optimizada (JS minificado + bundle) ejecuta:

npm run build

El resultado queda en `dist/` (Netlify usa eso como carpeta de publicación).
##  Envío de formulario

El formulario envía datos a `POST /api/contact` y se almacenan en `data/messages.json`.

##  Despliegue en Netlify 

Desplegado en la url https://serene-heliotrope-713bf8.netlify.app/
