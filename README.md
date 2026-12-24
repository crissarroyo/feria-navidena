# Feria navideña

Juego web para una noche: lobby, cuatro puertas con juegos, moneditas, tiendita, ladder y rifa final con pizarras.

- `index.html`, `estilo.css`, `app.js`: pantallas y panel del organizador (`#panel`).
- `juegos.js`, `arte.js`: los cuatro juegos y los dibujos.
- `ayuda.js`: guía de inicio, tutoriales y textos de ayuda.
- `objetos/`: moneditas, tickets y premios en 3D con movimiento. `fuentes/`: tipografías.
- `tele.html`, `tele.css`, `tele.js`, `tele-viva.js`, `sonido.js`: pantalla opcional para la tele. Solo lee la base.
- `datos.js`: moneditas, canjes y rifa.
- `database.rules.json`: reglas de Firebase Realtime Database. Antes de publicarlas hay que cambiar `CORREO_DEL_ADMINISTRADOR`.

Modo de prueba, con jugadores simulados y sin tocar la base: agregar `?prueba` a la dirección. Al cambiar un archivo, subir el número `?v=` en `index.html` para que los celulares lo tomen.
