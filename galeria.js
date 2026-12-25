// Galería dinámica: cada archivo añadido a las carpetas del repositorio se muestra aquí.
const REPO = "Chichotelo000/Antonio-Villasuso";
const ROOT = "https://api.github.com/repos/" + REPO + "/contents/trabajos";
const lista = document.getElementById("lista");
const estado = document.getElementById("estado");
const contador = document.getElementById("contador-trabajos");
const titulo = document.getElementById("portfolio-titulo");
const descripcion = document.getElementById("portfolio-descripcion");
let filtroActual = "todos";
let proyectos = [];

const nombres = { universidad: "Universidad", master: "Máster" };
const iconos = { pdf: "PDF", ppt: "PPT", pptx: "PPT", doc: "DOC", docx: "DOC", jpg: "IMG", jpeg: "IMG", png: "IMG", webp: "IMG", mp4: "VÍDEO", zip: "ZIP" };

function nodo(tag, texto, clase) {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

function tituloArchivo(nombre) {
  return nombre.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

async function cargarCategoria(categoria) {
  const respuesta = await fetch(ROOT + "/" + categoria);
  if (!respuesta.ok) {
    if (respuesta.status === 404) return [];
    throw new Error("GitHub no ha podido devolver la carpeta " + categoria);
  }
  const archivos = await respuesta.json();
  return archivos
    .filter(f => f.type === "file" && !f.name.startsWith(".") && f.name.toLowerCase() !== "leeme.txt")
    .map(f => ({
      categoria,
      nombre: f.name,
      titulo: tituloArchivo(f.name),
      extension: (f.name.split(".").pop() || "archivo").toLowerCase(),
      url: f.download_url || f.html_url
    }));
}

function crearTarjeta(proyecto) {
  const card = nodo("article", "", "proyecto-card glass");
  const cabecera = nodo("div", "", "proyecto-card-top");
  cabecera.append(nodo("span", nombres[proyecto.categoria], "proyecto-categoria " + proyecto.categoria));
  cabecera.append(nodo("span", iconos[proyecto.extension] || proyecto.extension.toUpperCase().slice(0, 5), "tipo-archivo"));
  const contenido = nodo("div", "", "proyecto-card-contenido");
  contenido.append(nodo("h3", proyecto.titulo, "proyecto-titulo"));
  const descripcionTrabajo = (window.TRABAJOS || []).find(t => t.categoria === proyecto.categoria && t.titulo.toLowerCase() === proyecto.titulo.toLowerCase());
  if (descripcionTrabajo && descripcionTrabajo.descripcion) contenido.append(nodo("p", descripcionTrabajo.descripcion, "proyecto-descripcion"));
  else contenido.append(nodo("p", "Proyecto académico · " + nombres[proyecto.categoria], "proyecto-descripcion"));
  const pie = nodo("div", "", "proyecto-card-pie");
  const enlace = nodo("a", "Ver proyecto ↗", "enlace-proyecto");
  enlace.href = proyecto.url;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  pie.append(enlace);
  card.append(cabecera, contenido, pie);
  return card;
}

function renderizar() {
  const visibles = filtroActual === "todos" ? proyectos : proyectos.filter(p => p.categoria === filtroActual);
  lista.replaceChildren();
  contador.textContent = visibles.length + (visibles.length === 1 ? " proyecto" : " proyectos");
  titulo.textContent = filtroActual === "todos" ? "Todos los proyectos" : "Proyectos de " + nombres[filtroActual];
  descripcion.textContent = filtroActual === "todos"
    ? "Proyectos de la universidad y del máster, reunidos en un mismo espacio."
    : "Trabajos y proyectos desarrollados durante " + (filtroActual === "master" ? "el Máster en Marketing Digital." : "el Doble Grado en Comunicación Digital y Periodismo.");
  if (!visibles.length) {
    const vacio = nodo("div", "", "portfolio-vacio glass");
    vacio.append(nodo("h3", "Todavía no hay trabajos en esta sección"));
    vacio.append(nodo("p", "Cuando subas un archivo a esta carpeta, aparecerá aquí automáticamente."));
    const a = nodo("a", "Subir el primer trabajo ↗", "btn primario");
    a.href = "https://github.com/" + REPO + "/upload/main/trabajos/" + (filtroActual === "todos" ? "universidad" : filtroActual);
    a.target = "_blank";
    a.rel = "noopener";
    vacio.append(a);
    lista.append(vacio);
    return;
  }
  lista.append(...visibles.map(crearTarjeta));
}

async function iniciar() {
  estado.hidden = true;
  contador.textContent = "Cargando proyectos…";
  try {
    const resultados = await Promise.all([cargarCategoria("universidad"), cargarCategoria("master")]);
    proyectos = [...resultados[0], ...resultados[1]];
    proyectos.sort((a, b) => a.categoria.localeCompare(b.categoria, "es") || a.titulo.localeCompare(b.titulo, "es"));
    renderizar();
  } catch (error) {
    contador.textContent = "No disponible";
    lista.replaceChildren();
    estado.textContent = "No se han podido cargar los trabajos desde GitHub. Puedes volver a intentarlo en unos instantes.";
    estado.hidden = false;
  }
}

document.querySelectorAll("[data-filtro]").forEach(boton => {
  boton.addEventListener("click", () => {
    filtroActual = boton.dataset.filtro;
    document.querySelectorAll("[data-filtro]").forEach(b => {
      const activo = b === boton;
      b.classList.toggle("activo", activo);
      b.setAttribute("aria-pressed", String(activo));
    });
    renderizar();
  });
});

iniciar();
