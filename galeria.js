// Muestra los archivos que haya en trabajos/universidad y trabajos/master
const REPO = 'Chichotelo000/Antonio-Villasuso';
const lista = document.getElementById('lista');
const estado = document.getElementById('estado');

function crear(tag, texto, clase) {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

function avisar(texto) {
  estado.textContent = texto;
  estado.hidden = !texto;
}

async function mostrar() {
  const cat = location.hash === '#master' ? 'master' : location.hash === '#universidad' ? 'universidad' : '';
  document.querySelectorAll('.categoria').forEach(a => a.setAttribute('aria-current', a.hash === '#' + cat));
  lista.replaceChildren();
  avisar('');
  if (!cat) return;
  avisar('Cargando…');

  let archivos = [];
  let fallo = false;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/trabajos/${cat}`);
    if (r.ok) archivos = (await r.json()).filter(f => f.type === 'file' && f.name !== 'LEEME.txt' && !f.name.startsWith('.'));
    else if (r.status !== 404) fallo = true;
  } catch { fallo = true; }
  if (location.hash !== '#' + cat) return; // se ha cambiado de categoría mientras cargaba

  const trabajos = new Map(TRABAJOS.filter(t => t.categoria === cat).map(t => [t.titulo, { ...t }]));
  for (const f of archivos) {
    const titulo = f.name.replace(/\.[^.]+$/, '');
    trabajos.set(titulo, { ...trabajos.get(titulo), titulo, archivo: `trabajos/${cat}/${encodeURIComponent(f.name)}` });
  }

  lista.replaceChildren(...[...trabajos.values()].map(t => {
    const card = crear('article', '', 'card glass trabajo');
    card.append(crear('h3', t.titulo));
    if (t.descripcion) card.append(crear('p', t.descripcion));
    if (t.archivo) {
      const a = crear('a', 'Abrir trabajo →', 'enlace');
      a.href = t.archivo;
      a.target = '_blank';
      a.rel = 'noopener';
      card.append(a);
    }
    return card;
  }));
  avisar(fallo ? 'No se ha podido cargar la lista de archivos. Vuelve a intentarlo más tarde.'
    : trabajos.size ? '' : 'Próximamente habrá trabajos en este apartado.');
}

addEventListener('hashchange', mostrar);
mostrar();
