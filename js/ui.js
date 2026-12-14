/* =====================================================================
   PetCare – Utilidades de interfaz y componentes reutilizables
   ===================================================================== */
const UI = (() => {
  const ICONS = {
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    paw: '<circle cx="12" cy="15.5" r="3.5"/><circle cx="6.5" cy="10.5" r="1.8"/><circle cx="9.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="17.5" cy="10.5" r="1.8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z"/>'
  };
  const icon = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (n) => '$' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 0 });

  // Las fechas 'YYYY-MM-DD' se interpretan en hora local (no UTC).
  const parseDay = (d) => { const [y, m, day] = String(d).split('-').map(Number); return new Date(y, m - 1, day); };
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const dayBox = (d) => { const x = parseDay(d); return { day: x.getDate(), month: MONTHS[x.getMonth()] }; };
  const longDate = (d) => parseDay(d).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const dateTime = (iso) => new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const time12 = (t) => {
    const [h, m] = String(t).split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
  };
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  const badge = (status) => `<span class="badge badge-${status.toLowerCase()}">${esc(status)}</span>`;

  const initials = (name) => String(name).trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

  /** Imagen con marcador lavanda si la foto no carga. */
  const photo = (src, alt, cls) => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.removeAttribute('src');this.classList.add('ph')">`;

  /* ---------- Toasts ---------- */
  function toast(msg, type = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    document.getElementById('toasts').appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  /* ---------- Modal ---------- */
  let lastFocus = null;
  function openModal(html, onReady) {
    const wrap = document.getElementById('modal');
    lastFocus = document.activeElement;
    document.getElementById('modal-body').innerHTML = html;
    wrap.hidden = false;
    const first = wrap.querySelector('[data-autofocus]') || wrap.querySelector('button');
    if (first) first.focus();
    if (onReady) onReady(wrap);
  }
  function closeModal() {
    const wrap = document.getElementById('modal');
    if (wrap.hidden) return;
    wrap.hidden = true;
    document.getElementById('modal-body').innerHTML = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  /** Diálogo de confirmación; devuelve una promesa con true/false. */
  function confirm({ title, text, ok = 'Confirmar', cancel = 'Cancelar', danger = false }) {
    return new Promise((resolve) => {
      openModal(`
        <h2 id="modal-title">${esc(title)}</h2>
        <p class="modal-sub">${esc(text)}</p>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" data-act="no">${esc(cancel)}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="yes" data-autofocus>${esc(ok)}</button>
        </div>`, (wrap) => {
        wrap.querySelector('[data-act="no"]').onclick = () => { closeModal(); resolve(false); };
        wrap.querySelector('[data-act="yes"]').onclick = () => { closeModal(); resolve(true); };
      });
    });
  }

  return { icon, esc, money, dayBox, longDate, dateTime, time12, todayISO, badge, initials, photo, toast, openModal, closeModal, confirm };
})();
