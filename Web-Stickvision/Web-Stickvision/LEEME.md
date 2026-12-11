# Web de Stickvision 1

Página de ventas de Stickvision Pack, con el pago de Stripe ya conectado.

## El pago (ya funciona)

- Enlace de pago de Stripe: https://buy.stripe.com/9B6aEX6Y45DKfml3vi8IU00
- Está en `index.html`, arriba del todo, en `window.SITE.checkoutUrl`. Todos los botones "Quiero el método" lo abren.
- Precio en Stripe: 19 € (pago único). En la web aparece 19 € con 49 € tachado.
- Después de pagar, Stripe le enseña al cliente el enlace de Drive para descargar el pack.
- El dinero entra en tu cuenta de Stripe (Xeonex) y de ahí a tu banco.

Si algún día cambias el precio, cámbialo en los dos sitios: en Stripe (crea un precio nuevo en el producto y un enlace de pago nuevo) y en la web (busca "19 €": sale en el menú, la portada, el bloque de precio, el botón final y la barra del móvil).

## Qué hay en la carpeta

- `index.html`: todo el texto de la página.
- `css/styles.css`: estilos y animaciones.
- `js/main.js`: animaciones (contadores, galería, chat de demostración, comparador, etc.).
- `assets/img/`: logo (`logo-star.png`), icono (`favicon.png`), portadas de los vídeos e imágenes.
- `assets/video/`: los vídeos de la galería. `nz-cita.mp4` es el que se ve en el móvil de la portada.

## Publicarla gratis en Vercel

1. Crea una cuenta en vercel.com.
2. "Add New → Project" y arrastra esta carpeta (o súbela a GitHub e impórtala).
3. Te da un enlace tipo `stickvision.vercel.app`: ese es el que pones en la bio de Instagram.

Para verla en tu ordenador, abre `index.html` con doble clic.

## Cosas para revisar

- **Garantía de 7 días**: está en el bloque de precio y en las preguntas. Déjala solo si la vas a cumplir (los reembolsos se hacen en Stripe → Transacciones → Reembolsar).
- **Seguidores**: 1.975 son solo los de @xeomotion. Cambia `data-count` cuando quieras actualizarlo.
- **Añadir vídeos**: copia un bloque `<button class="card" …>` de la galería y cambia `data-video`, la imagen, el título y `data-ig`.
