/* =====================================================================
   PetCare – Enrutador (hash) e inicialización
   Rutas:
     #/inicio              Panel principal del propietario
     #/servicios           Catálogo (?cat=Categoría&q=búsqueda)
     #/solicitar/:id       Formulario de solicitud de un servicio
     #/solicitudes         Gestión de solicitudes del propietario
     #/proveedor           Solicitudes recibidas (rol proveedor)
   ===================================================================== */
const App = (() => {
  const NAV = {
    owner: [
      { href: '#/inicio', label: 'Inicio', icon: 'home', match: ['inicio'] },
      { href: '#/servicios', label: 'Servicios', icon: 'grid', match: ['servicios', 'solicitar'] },
      { href: '#/solicitudes', label: 'Mis solicitudes', icon: 'calendar', match: ['solicitudes'], count: () => Store.unseenCount() }
    ],
    provider: [
      { href: '#/proveedor', label: 'Solicitudes recibidas', icon: 'clipboard', match: ['proveedor'], count: () => Store.all().filter((r) => r.status === STATUS.PENDING).length }
    ]
  };

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '') || 'inicio';
    const [path, query = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || 'inicio', arg: parts[1] ? decodeURIComponent(parts[1]) : '', params: new URLSearchParams(query) };
  }

  function resolve(route) {
    switch (route.name) {
      case 'inicio': return Views.dashboard();
      case 'servicios': return Views.services(route.params);
      case 'solicitar': return Views.requestForm(route.arg);
      case 'solicitudes': return Views.myRequests(route.params);
      case 'proveedor': return Views.provider(route.params);
      default: return Views.notFound();
    }
  }

  function renderChrome(route) {
    const role = route.name === 'proveedor' ? 'provider' : 'owner';
    Store.setPrefs({ role });
    document.querySelectorAll('.role-btn').forEach((b) => {
      const on = b.dataset.role === role;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
    document.getElementById('nav-label').textContent = role === 'owner' ? 'Propietario' : 'Proveedor';
    document.getElementById('nav').innerHTML = NAV[role].map((n) => {
      const active = n.match.includes(route.name);
      const c = n.count ? n.count() : 0;
      return `<a class="nav-item ${active ? 'active' : ''}" href="${n.href}" ${active ? 'aria-current="page"' : ''}>${UI.icon(n.icon)}${n.label}${c ? `<span class="count">${c}</span>` : ''}</a>`;
    }).join('');

    const u = USERS[role];
    document.getElementById('user-name').textContent = u.name;
    document.getElementById('user-role').textContent = u.role;
    document.getElementById('user-avatar').textContent = u.initials;
    document.getElementById('bell').hidden = role !== 'owner';
    document.getElementById('bell-dot').hidden = Store.unseenCount() === 0;

    const input = document.getElementById('search-input');
    input.placeholder = role === 'owner' ? 'Buscar servicios...' : 'Buscar solicitudes...';
    input.value = route.params.get('q') || '';
  }

  let lastName = null;
  function render() {
    const route = parseHash();
    const view = document.getElementById('view');
    const { html, bind } = resolve(route); // primero la vista (puede marcar notificaciones como vistas)
    renderChrome(route);
    view.innerHTML = html;
    if (bind) bind(view);
    if (route.name !== lastName) {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
      const titles = { inicio: 'Inicio', servicios: 'Servicios', solicitar: 'Solicitar servicio', solicitudes: 'Mis solicitudes', proveedor: 'Solicitudes recibidas' };
      document.title = (titles[route.name] || 'PetCare') + ' · PetCare';
    }
    lastName = route.name;
    closeMenu();
  }

  /* ---------- Menú móvil ---------- */
  const sidebar = () => document.getElementById('sidebar');
  function openMenu() {
    sidebar().classList.add('open');
    document.getElementById('backdrop').hidden = false;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    sidebar().classList.remove('open');
    document.getElementById('backdrop').hidden = true;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'false');
  }

  function init() {
    document.getElementById('menu-btn').onclick = () => (sidebar().classList.contains('open') ? closeMenu() : openMenu());
    document.getElementById('backdrop').onclick = closeMenu;

    document.querySelectorAll('.role-btn').forEach((b) => {
      b.onclick = () => { location.hash = b.dataset.role === 'owner' ? '#/inicio' : '#/proveedor'; };
    });

    document.getElementById('search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('search-input').value.trim();
      const base = parseHash().name === 'proveedor' ? '#/proveedor' : parseHash().name === 'solicitudes' ? '#/solicitudes' : '#/servicios';
      location.hash = base + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    document.getElementById('reset-data').onclick = async () => {
      const ok = await UI.confirm({ title: 'Restablecer datos', text: 'Se borrarán todas las solicitudes guardadas en este navegador. Esta acción no se puede deshacer.', ok: 'Borrar todo', danger: true });
      if (!ok) return;
      Store.reset();
      UI.toast('Datos restablecidos.');
      location.hash = '#/inicio';
      render();
    };

    document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') UI.closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { UI.closeModal(); closeMenu(); } });

    // Sincroniza si los datos cambian en otra pestaña (p. ej. propietario y proveedor abiertos a la vez)
    window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith('petcare.')) render(); });
    window.addEventListener('hashchange', render);

    if (!location.hash) location.replace(Store.prefs().role === 'provider' ? '#/proveedor' : '#/inicio');
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { render };
})();
