document.getElementById('anio').textContent = new Date().getFullYear();

// Brillo que sigue al cursor sobre las superficies de cristal
document.addEventListener('pointermove', e => {
  const el = e.target.closest('.glass');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--x', `${e.clientX - r.left}px`);
  el.style.setProperty('--y', `${e.clientY - r.top}px`);
});
