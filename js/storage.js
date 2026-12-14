/* =====================================================================
   PetCare – Capa de persistencia (localStorage)
   Toda lectura/escritura de datos pasa por este módulo, de modo que
   reemplazarlo por llamadas a un backend (fetch) no afecte a las vistas.
   ===================================================================== */
const Store = (() => {
  const KEY = 'petcare.requests.v1';
  const SEQ_KEY = 'petcare.seq.v1';
  const PREFS_KEY = 'petcare.prefs.v1';

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn('PetCare: no se pudo leer localStorage', e);
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('PetCare: no se pudo guardar en localStorage', e);
      return false;
    }
  }

  function all() {
    const list = read(KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function nextId() {
    const n = (Number(read(SEQ_KEY, 0)) || 0) + 1;
    write(SEQ_KEY, n);
    return 'SOL-' + String(n).padStart(4, '0');
  }

  /** Crea una solicitud y la guarda. Devuelve la solicitud creada. */
  function create(data) {
    const service = SERVICES.find((s) => s.id === data.serviceId);
    if (!service) throw new Error('Servicio no encontrado');
    const request = {
      id: nextId(),
      petName: data.petName,
      petType: data.petType,
      serviceId: service.id,
      serviceName: service.name,
      serviceType: service.category,
      provider: service.provider,
      price: service.price,
      description: data.description,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      phone: data.phone,
      ownerName: USERS.owner.name,
      createdAt: new Date().toISOString(),
      status: STATUS.PENDING,
      updatedAt: null,
      seenByOwner: true
    };
    const list = all();
    list.unshift(request);
    if (!write(KEY, list)) throw new Error('No hay espacio para guardar la solicitud');
    return request;
  }

  function get(id) { return all().find((r) => r.id === id) || null; }

  function update(id, changes) {
    const list = all();
    const i = list.findIndex((r) => r.id === id);
    if (i === -1) return null;
    list[i] = { ...list[i], ...changes, updatedAt: new Date().toISOString() };
    write(KEY, list);
    return list[i];
  }

  /** Cambio de estado hecho por el proveedor (Aceptada / Rechazada). */
  function setStatus(id, status) {
    if (!Object.values(STATUS).includes(status)) return null;
    return update(id, { status, seenByOwner: false });
  }

  function remove(id) {
    write(KEY, all().filter((r) => r.id !== id));
  }

  function markSeen() {
    const list = all();
    if (list.some((r) => !r.seenByOwner)) write(KEY, list.map((r) => ({ ...r, seenByOwner: true })));
  }

  function unseenCount() { return all().filter((r) => !r.seenByOwner).length; }

  function prefs() { return read(PREFS_KEY, { role: 'owner' }); }
  function setPrefs(p) { write(PREFS_KEY, { ...prefs(), ...p }); }

  function reset() {
    [KEY, SEQ_KEY].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ignorar */ } });
  }

  return { all, create, get, update, setStatus, remove, markSeen, unseenCount, prefs, setPrefs, reset };
})();
