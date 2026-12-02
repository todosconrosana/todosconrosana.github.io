"use strict";

const porId = (id) => document.getElementById(id);
const fechaLarga = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "UTC" });

function registrarEvento(nombre) {
  document.dispatchEvent(new CustomEvent("colecta:evento", { detail: { nombre } }));
}

document.querySelectorAll("[data-event]").forEach((enlace) => {
  enlace.addEventListener("click", () => registrarEvento(enlace.dataset.event));
});

const mensajeWhatsApp = encodeURIComponent(colecta.mensajeWhatsApp + "\n" + colecta.url);
document.querySelectorAll("[data-share]").forEach((enlace) => {
  enlace.href = "https://wa.me/?text=" + mensajeWhatsApp;
  enlace.addEventListener("click", () => registrarEvento("share_whatsapp"));
});

if (colecta.foto.ruta) {
  const foto = porId("foto");
  const espacio = document.querySelector(".portrait-placeholder");
  foto.addEventListener("load", () => {
    espacio.hidden = true;
    foto.hidden = false;
  });
  foto.alt = colecta.foto.descripcion;
  foto.src = colecta.foto.ruta;
}

const alias = colecta.transferencia.alias.trim();
const estadoAlias = porId("estado-alias");
const botonCopiar = porId("copiar");
porId("titular").textContent = colecta.transferencia.titular.trim() || "Por confirmar";
const relacion = colecta.transferencia.relacion?.trim();
if (relacion) {
  porId("relacion").textContent = relacion;
  porId("relacion").hidden = false;
}
porId("banco").textContent = colecta.transferencia.banco.trim() || "Por confirmar";

if (alias && alias.toLowerCase() !== "alias.a.confirmar") {
  porId("alias").textContent = alias;
  botonCopiar.disabled = false;
  estadoAlias.textContent = "";

  if (colecta.transferencia.qr) {
    const imagenQr = porId("qr-imagen");
    // La imagen debe poder cargar antes de revelar el espacio que la contiene.
    imagenQr.loading = "eager";
    imagenQr.addEventListener("load", () => { porId("qr").hidden = false; });
    imagenQr.src = colecta.transferencia.qr;
  }
}

async function copiarAlPortapapeles(texto) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Algunos navegadores integrados restringen el acceso al portapapeles.
    }
  }

  const campo = document.createElement("textarea");
  campo.value = texto;
  campo.readOnly = true;
  campo.className = "clipboard-field";
  document.body.append(campo);
  try {
    campo.focus({ preventScroll: true });
    campo.select();
    campo.setSelectionRange(0, texto.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    campo.remove();
    botonCopiar.focus({ preventScroll: true });
  }
}

botonCopiar.addEventListener("click", async () => {
  if (!await copiarAlPortapapeles(alias)) {
    const seleccion = window.getSelection();
    if (seleccion) {
      const rango = document.createRange();
      rango.selectNodeContents(porId("alias"));
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
    }
    estadoAlias.textContent = "Podés copiar el alias manualmente desde el texto.";
    return;
  }

  estadoAlias.textContent = "¡Alias copiado!";
  registrarEvento("copy_alias");
});

const correo = colecta.correo.trim();
if (correo) {
  for (const id of ["correo", "correo-contacto"]) {
    const texto = porId(id);
    texto.textContent = correo;
    texto.hidden = false;
  }

  const boton = porId("boton-contacto");
  const panel = porId("contacto");
  boton.hidden = false;
  boton.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    boton.setAttribute("aria-expanded", String(!panel.hidden));
  });
}

if (colecta.instagram) {
  porId("instagram").href = colecta.instagram;
  porId("instagram").hidden = false;
}

function fechaValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(valor);
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

function escribirFecha(elemento, fecha) {
  elemento.dateTime = fecha;
  elemento.textContent = fechaLarga.format(new Date(fecha));
}

if (colecta.actualizaciones.visible) {
  const novedades = colecta.actualizaciones.novedades
    .filter((novedad) => fechaValida(novedad.fecha) && novedad.titulo && novedad.texto)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  for (const novedad of novedades) {
    const articulo = document.createElement("article");
    const titulo = document.createElement("h3");
    const fecha = document.createElement("time");
    const texto = document.createElement("p");

    titulo.textContent = novedad.titulo;
    escribirFecha(fecha, novedad.fecha);
    texto.textContent = novedad.texto;
    articulo.append(titulo, fecha, texto);
    porId("lista-actualizaciones").append(articulo);
  }

  porId("actualizaciones").hidden = novedades.length === 0;
}
