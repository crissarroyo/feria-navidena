# Feria navideña

Juego web para una noche: lobby, cuatro puertas con juegos, moneditas, tiendita, ladder y rifa final con pizarras.

- `index.html`, `estilo.css`, `app.js`: pantallas y panel del organizador (`#panel`).
- `juegos.js`, `arte.js`: los cuatro juegos y los dibujos.
- `ayuda.js`: guía de inicio, tutoriales y textos de ayuda.
- `objetos/`: moneditas, tickets y premios en 3D con movimiento. `fuentes/`: tipografías.
- `tele.html`, `tele.css`, `tele.js`, `tele-viva.js`, `sonido.js`: pantalla opcional para la tele. Solo lee la base.
- `musica/`: villancicos tradicionales, tocados para la feria. La lista y sus duraciones están en `datos.js` (`CANCIONES`).
- `qr.js`: solo se carga al poner el QR del Wi-Fi en la tele. Ese QR se guarda en la computadora, nunca aquí.
- `datos.js`: moneditas, canjes, rifa, número de la noche y tómbolas.
- `database.rules.json`: reglas de Firebase Realtime Database. Antes de publicarlas hay que cambiar `CORREO_DEL_ADMINISTRADOR`.

Modo de prueba, con jugadores simulados y sin tocar la base: agregar `?prueba` a la dirección (también en `tele.html?prueba`, en el mismo navegador). Al cambiar un archivo, subir el número `?v=` en `index.html` para que los celulares lo tomen.

## Publicar cambios

Al publicar una versión nueva hay que subir el mismo número en `version.txt` y en los `?v=` de `index.html` y `tele.html`. La pantalla de la tele y los celulares lo revisan solos y se actualizan sin que nadie toque nada: la tele espera a que termine la rifa o la tómbola, y los celulares a que nadie esté jugando.

`pantalla.html` es lo que se manda al Chromecast: un marco con `tele.html` adentro, para que se pueda actualizar sin cortar la transmisión.
