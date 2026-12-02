"use strict";

const porId = (id) => document.getElementById(id);
const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const fechaLarga = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "UTC" });

function registrarEvento(nombre) {
  document.dispatchEvent(new CustomEvent("campana:evento", { detail: { nombre } }));
}

document.querySelectorAll("[data-event]").forEach((enlace) => {
  enlace.addEventListener("click", () => registrarEvento(enlace.dataset.event));
});

const mensajeWhatsApp = encodeURIComponent(campaña.mensajeWhatsApp + "\n" + campaña.url);
document.querySelectorAll("[data-share]").forEach((enlace) => {
  enlace.href = "https://wa.me/?text=" + mensajeWhatsApp;
  enlace.addEventListener("click", () => registrarEvento("share_whatsapp"));
});

if (campaña.foto.ruta) {
  const foto = porId("foto");
  const espacio = document.querySelector(".portrait-placeholder");
  foto.addEventListener("load", () => {
    espacio.hidden = true;
    foto.hidden = false;
  });
  foto.alt = campaña.foto.descripcion;
  foto.src = campaña.foto.ruta;
}

const alias = campaña.transferencia.alias.trim();
const estadoAlias = porId("estado-alias");
const botonCopiar = porId("copiar");
porId("titular").textContent = campaña.transferencia.titular.trim() || "Por confirmar";
const relacion = campaña.transferencia.relacion?.trim();
if (relacion) {
  porId("relacion").textContent = relacion;
  porId("relacion").hidden = false;
}
porId("banco").textContent = campaña.transferencia.banco.trim() || "Por confirmar";

if (alias && alias.toLowerCase() !== "alias.a.confirmar") {
  porId("alias").textContent = alias;
  botonCopiar.disabled = false;
  estadoAlias.textContent = "";

  if (campaña.transferencia.qr) {
    const imagenQr = porId("qr-imagen");
    // La imagen debe poder cargar antes de revelar el espacio que la contiene.
    imagenQr.loading = "eager";
    imagenQr.addEventListener("load", () => { porId("qr").hidden = false; });
    imagenQr.src = campaña.transferencia.qr;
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

const correo = campaña.correo.trim();
if (correo) {
  const destino = "mailto:" + correo;
  porId("correo").href = destino;
  porId("correo").textContent = correo;
  porId("correo").hidden = false;
  porId("mensaje").href = destino;
  porId("mensaje").hidden = false;
  porId("contacto-pendiente").hidden = true;
  porId("contacto-disponible").hidden = false;
}

if (campaña.instagram) {
  porId("instagram").href = campaña.instagram;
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

const { visible, monto, objetivo, fecha } = campaña.recaudacion;
if (visible && Number.isFinite(monto) && monto >= 0 &&
    Number.isFinite(objetivo) && objetivo > 0 && fechaValida(fecha)) {
  porId("recaudado").textContent = moneda.format(monto);
  porId("objetivo").textContent = moneda.format(objetivo);
  porId("progreso").max = objetivo;
  porId("progreso").value = Math.min(monto, objetivo);
  escribirFecha(porId("fecha-recaudacion"), fecha);
  porId("recaudacion").hidden = false;
}

if (campaña.actualizaciones.visible) {
  const novedades = campaña.actualizaciones.novedades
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
