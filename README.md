# Todos con Rosana

Página estática para la colecta solidaria familiar. Usa HTML, CSS y JavaScript y se puede alojar en GitHub Pages desde la raíz del repositorio.

## Vista previa local

Desde la raíz del repositorio, ejecutá:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abrí [la vista previa local](http://127.0.0.1:8000/). Para detener el servidor, presioná Ctrl+C.

## Editar la campaña

Los datos editables están en `config.js`.

| Campo | Qué completar |
| --- | --- |
| `foto` | Guardá la foto autorizada en `assets/` e indicá su ruta relativa y una breve descripción. |
| `transferencia` | Completá alias, titular y banco con datos confirmados por la familia. El campo opcional `relacion` aclara el vínculo del titular con Rosana. Para el QR, guardá la imagen en `assets/` e indicá su ruta en `qr`. |
| `correo` | Dirección de la campaña. Los enlaces abren la aplicación de correo de la persona visitante. |
| `instagram` | URL HTTPS completa del perfil de la campaña. Dejá el campo vacío para ocultar el enlace. |
| `mensajeWhatsApp` y `url` | Texto a compartir y dirección pública de la campaña. |
| `recaudacion` | Cargá el monto y el objetivo como números en pesos argentinos y la fecha como `AAAA-MM-DD`. Activá `visible` cuando los valores sean reales. |
| `actualizaciones` | Agregá objetos con `fecha` (`AAAA-MM-DD`), `titulo` y `texto`. Activá `visible` para mostrar las novedades, de la más reciente a la más antigua. |

El botón de copiar se habilita cuando se carga un alias real. El enlace de correo aparece al configurar la dirección. La página no recibe, almacena ni publica mensajes. Los eventos `donate_click`, `copy_alias`, `share_whatsapp` y `contact_click` se emiten en el documento como `campana:evento`, sin servicios externos.

Para editar la historia o los metadatos Open Graph, modificá `index.html`. Si cambia la URL pública, actualizala en `config.js` y en las etiquetas `og:url` y `og:image`, además del enlace de respaldo de WhatsApp. La imagen para compartir está en `assets/compartir.png` y mide 1200 × 630.
