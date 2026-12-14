/* =====================================================================
   PetCare – Vistas (pantallas). Cada vista devuelve { html, bind }.
   ===================================================================== */
const Views = (() => {
  const { icon, esc, money, dayBox, longDate, dateTime, time12, todayISO, badge, initials, photo } = UI;
  const go = (hash) => { location.hash = hash; };

  /* ---------- Componentes reutilizables ---------- */
  function serviceCard(s) {
    return `
      <article class="svc">
        ${photo(s.photo, s.name + ' – ' + s.provider, 'svc-photo')}
        <div class="svc-body">
          <span class="svc-cat">${esc(s.category)}</span>
          <h3 class="svc-name">${esc(s.name)}</h3>
          <span class="svc-meta">${esc(s.provider)}</span>
          <span class="svc-meta"><span class="star">★</span> ${s.rating} · ${esc(s.distance)}</span>
          <p class="svc-desc">${esc(s.description)}</p>
          <div class="svc-foot">
            <span class="svc-price">Desde ${money(s.price)}</span>
            <a class="btn btn-primary btn-sm" href="#/solicitar/${s.id}" aria-label="Solicitar ${esc(s.name)} en ${esc(s.provider)}">Solicitar ${icon('arrow')}</a>
          </div>
        </div>
      </article>`;
  }

  function requestItem(r, { selected = false, asButton = true, providerActions = false } = {}) {
    const d = dayBox(r.preferredDate);
    const inner = `
      <span class="date-box"><b>${d.day}</b><small>${d.month}</small></span>
      <span class="req-main">
        <span class="req-title" style="display:block">${providerActions ? esc(r.ownerName) + ' · ' + esc(r.petName) + ' (' + esc(r.petType.toLowerCase()) + ')' : esc(r.serviceName) + ' · ' + esc(r.petName)}</span>
        <span class="req-sub" style="display:block">${providerActions ? esc(r.serviceName) + ' · ' + esc(r.provider) : esc(r.provider)} · ${time12(r.preferredTime)} · ${esc(r.id)}</span>
      </span>`;
    if (providerActions) {
      return `
        <div class="req-item ${selected ? 'selected' : ''}" data-select="${r.id}">
          ${inner}
          <span class="req-actions">
            ${badge(r.status)}
            ${r.status === STATUS.PENDING ? `
              <button type="button" class="btn btn-outline btn-sm" data-status="${STATUS.REJECTED}" data-id="${r.id}">Rechazar</button>
              <button type="button" class="btn btn-primary btn-sm" data-status="${STATUS.ACCEPTED}" data-id="${r.id}">Aceptar</button>` : ''}
          </span>
        </div>`;
    }
    const tag = asButton ? 'button type="button"' : 'div';
    return `<${tag} class="req-item ${selected ? 'selected' : ''}" data-select="${r.id}" aria-pressed="${selected}">${inner}<span class="req-actions">${badge(r.status)}</span></${asButton ? 'button' : 'div'}>`;
  }

  function empty(title, text, action = '') {
    return `<div class="empty"><span class="ph" aria-hidden="true"></span><strong>${esc(title)}</strong><span>${esc(text)}</span>${action}</div>`;
  }

  function tracking(r) {
    const accepted = r.status === STATUS.ACCEPTED;
    const rejected = r.status === STATUS.REJECTED;
    const last = rejected ? 'Rechazada' : 'Aceptada';
    return `
      <div class="track" aria-label="Seguimiento: ${esc(r.status)}">
        <span class="step done"><i>✓</i>Solicitada</span>
        <span class="track-line ${r.status !== STATUS.PENDING ? 'done' : ''}"></span>
        <span class="step ${r.status !== STATUS.PENDING ? 'done' : ''}"><i>${r.status !== STATUS.PENDING ? '✓' : ''}</i>Revisada</span>
        <span class="track-line ${accepted ? 'done' : ''}"></span>
        <span class="step ${accepted ? 'done' : rejected ? 'bad' : ''}"><i>${accepted ? '✓' : rejected ? '✕' : ''}</i>${last}</span>
      </div>`;
  }

  function detailRows(r, forProvider) {
    return `
      <div class="rows">
        <div class="row"><span>Identificador</span><span>${esc(r.id)}</span></div>
        <div class="row"><span>Servicio</span><span>${esc(r.serviceName)}</span></div>
        <div class="row"><span>Tipo de servicio</span><span>${esc(r.serviceType)}</span></div>
        <div class="row"><span>Mascota</span><span>${esc(r.petName)} · ${esc(r.petType)}</span></div>
        <div class="row"><span>Fecha deseada</span><span>${longDate(r.preferredDate)}</span></div>
        <div class="row"><span>Hora</span><span>${time12(r.preferredTime)}</span></div>
        ${forProvider ? `<div class="row"><span>Teléfono</span><span>${esc(r.phone)}</span></div>` : ''}
        <div class="row"><span>Fecha de solicitud</span><span>${dateTime(r.createdAt)}</span></div>
        <div class="row total"><span>Valor</span><span>${money(r.price)}</span></div>
      </div>
      <div class="note"><small>${forProvider ? 'Notas del cliente' : 'Descripción'}</small>${esc(r.description)}</div>`;
  }

  /* =================================================================
     1. Panel principal (propietario)
     ================================================================= */
  function dashboard() {
    const list = Store.all();
    const count = (st) => list.filter((r) => r.status === st).length;
    const unseen = Store.unseenCount();
    const recent = list.slice(0, 3);
    const html = `
      <div class="page-head">
        <div><h1>Hola, ${esc(USERS.owner.name.split(' ')[0])}</h1><p>Encuentra servicios y sigue el estado de tus solicitudes.</p></div>
        <a class="btn btn-primary" href="#/servicios">Nueva solicitud ${icon('arrow')}</a>
      </div>
      ${unseen ? `
        <div class="alert">
          <span class="alert-ico">${icon('info')}</span>
          <div><strong>Tienes ${unseen} ${unseen === 1 ? 'solicitud actualizada' : 'solicitudes actualizadas'}</strong>
          <span>Un proveedor respondió a tu solicitud. <a href="#/solicitudes">Revisar ahora</a></span></div>
        </div>` : ''}
      <section class="stats" aria-label="Resumen">
        ${[['clipboard', list.length, 'Solicitudes totales'], ['clock', count(STATUS.PENDING), 'Pendientes'],
           ['check', count(STATUS.ACCEPTED), 'Aceptadas'], ['x', count(STATUS.REJECTED), 'Rechazadas']]
          .map(([ic, v, l]) => `<div class="card stat"><span class="stat-ico">${icon(ic)}</span><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div>`).join('')}
      </section>
      <div class="grid-2">
        <section class="card">
          <div class="card-head"><h2>Últimas solicitudes</h2>${list.length ? '<a class="link" href="#/solicitudes">Ver todas</a>' : ''}</div>
          ${recent.length ? `<div class="list">${recent.map((r) => requestItem(r)).join('')}</div>`
            : empty('Aún no tienes solicitudes', 'Elige un servicio y envía tu primera solicitud.', '<a class="btn btn-primary btn-sm" href="#/servicios">Explorar servicios</a>')}
        </section>
        <section class="card">
          <div class="card-head"><h2>Accesos rápidos</h2></div>
          <div class="quick">
            <a href="#/servicios"><span class="q-ico">${icon('grid')}</span>Servicios</a>
            <a href="#/solicitudes"><span class="q-ico">${icon('calendar')}</span>Mis solicitudes</a>
            <a href="#/servicios?cat=Veterinaria"><span class="q-ico">${icon('paw')}</span>Veterinaria</a>
            <a href="#/servicios?cat=Paseadores"><span class="q-ico">${icon('paw')}</span>Paseadores</a>
          </div>
        </section>
      </div>
      <div class="card-head"><h2>Servicios destacados cerca de ti</h2><a class="link" href="#/servicios">Ver todos</a></div>
      <div class="services">${SERVICES.filter((_, i) => [0, 2, 4, 5].includes(i)).map(serviceCard).join('')}</div>`;
    const bind = (root) => root.querySelectorAll('[data-select]').forEach((b) => { b.onclick = () => go('#/solicitudes?id=' + b.dataset.select); });
    return { html, bind };
  }

  /* =================================================================
     2. Catálogo de servicios
     ================================================================= */
  function services(params) {
    const cat = params.get('cat') || '';
    const q = (params.get('q') || '').trim();
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const filtered = SERVICES.filter((s) => (!cat || s.category === cat) &&
      (!q || norm([s.name, s.provider, s.category, s.description].join(' ')).includes(norm(q))));
    const chipHref = (c) => '#/servicios' + (c || q ? '?' + new URLSearchParams({ ...(c ? { cat: c } : {}), ...(q ? { q } : {}) }) : '');
    const html = `
      <div class="page-head"><div><h1>Servicios disponibles</h1><p>Selecciona un servicio para enviar tu solicitud.</p></div></div>
      <div class="chips" role="group" aria-label="Filtrar por categoría">
        <a class="chip ${!cat ? 'active' : ''}" href="${chipHref('')}">Todos</a>
        ${CATEGORIES.map((c) => `<a class="chip ${cat === c ? 'active' : ''}" href="${chipHref(c)}">${c}</a>`).join('')}
      </div>
      ${q ? `<p class="muted small" style="margin-bottom:16px">${filtered.length} resultado(s) para “${esc(q)}” · <a href="${cat ? '#/servicios?cat=' + encodeURIComponent(cat) : '#/servicios'}">Limpiar búsqueda</a></p>` : ''}
      ${filtered.length ? `<div class="services">${filtered.map(serviceCard).join('')}</div>`
        : `<div class="card">${empty('No encontramos servicios', 'Prueba con otra palabra o categoría.', '<a class="btn btn-outline btn-sm" href="#/servicios">Ver todos</a>')}</div>`}`;
    return { html };
  }

  /* =================================================================
     3. Formulario de solicitud
     ================================================================= */
  const RULES = {
    petName: (v) => !v ? 'Ingresa el nombre de tu mascota.'
      : v.length < 2 || v.length > 30 ? 'Debe tener entre 2 y 30 caracteres.'
      : !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/.test(v) ? 'Usa solo letras y espacios.' : '',
    petType: (v) => (!v ? 'Selecciona el tipo de mascota.' : ''),
    preferredDate: (v) => !v ? 'Selecciona una fecha.' : v < todayISO() ? 'La fecha no puede ser anterior a hoy.' : '',
    preferredTime: (v) => !v ? 'Selecciona una hora.' : v < '07:00' || v > '19:00' ? 'Horario de atención: 7:00 a. m. a 7:00 p. m.' : '',
    phone: (v) => !v ? 'Ingresa un teléfono de contacto.' : !/^\+?[0-9 ]{7,15}$/.test(v) ? 'Ingresa un teléfono válido (7 a 15 dígitos).' : '',
    description: (v) => !v ? 'Describe brevemente lo que necesitas.'
      : v.length < 10 ? 'Escribe al menos 10 caracteres.' : v.length > 300 ? 'Máximo 300 caracteres.' : ''
  };

  function requestForm(serviceId) {
    const s = SERVICES.find((x) => x.id === serviceId);
    if (!s) {
      return { html: `<div class="card">${empty('Servicio no encontrado', 'Es posible que el enlace no sea válido.', '<a class="btn btn-primary btn-sm" href="#/servicios">Ver servicios</a>')}</div>` };
    }
    const err = (k) => `<span class="field-error" id="err-${k}" role="alert"></span>`;
    const html = `
      <nav class="breadcrumb" aria-label="Ruta"><a href="#/servicios">Servicios</a> › <span>${esc(s.name)}</span></nav>
      <div class="page-head"><div><h1>Solicitar servicio</h1><p>Completa los datos de tu mascota y de la solicitud.</p></div></div>
      <div class="form-grid">
        <form class="card" id="req-form" novalidate>
          <div class="form-section">
            <h2>Datos de la mascota</h2>
            <div class="fields">
              <div class="field">
                <label for="petName">Nombre de la mascota <span class="req">*</span></label>
                <input class="input" id="petName" name="petName" maxlength="30" autocomplete="off" placeholder="Ej. Max" aria-describedby="err-petName">
                ${err('petName')}
              </div>
              <div class="field">
                <span style="font-size:14px;font-weight:600" id="petType-label">Tipo de mascota <span class="req">*</span></span>
                <div class="pet-types" role="radiogroup" aria-labelledby="petType-label">
                  ${PET_TYPES.map((t) => `<label><input type="radio" name="petType" value="${t}"><span>${t}</span></label>`).join('')}
                </div>
                ${err('petType')}
              </div>
            </div>
          </div>
          <div class="form-section">
            <h2>Datos de la solicitud</h2>
            <div class="fields">
              <div class="field">
                <label for="preferredDate">Fecha deseada <span class="req">*</span></label>
                <input class="input" type="date" id="preferredDate" name="preferredDate" min="${todayISO()}" aria-describedby="err-preferredDate">
                ${err('preferredDate')}
              </div>
              <div class="field">
                <label for="preferredTime">Hora deseada <span class="req">*</span></label>
                <input class="input" type="time" id="preferredTime" name="preferredTime" min="07:00" max="19:00" step="900" aria-describedby="err-preferredTime">
                ${err('preferredTime')}
              </div>
              <div class="field full">
                <label for="phone">Teléfono de contacto <span class="req">*</span></label>
                <input class="input" type="tel" id="phone" name="phone" maxlength="16" placeholder="Ej. 300 123 4567" autocomplete="tel" aria-describedby="err-phone">
                ${err('phone')}
              </div>
              <div class="field full">
                <label for="description">Descripción de la solicitud <span class="req">*</span></label>
                <textarea class="input" id="description" name="description" maxlength="300" placeholder="Cuéntale al proveedor qué necesita tu mascota, síntomas, cuidados especiales…" aria-describedby="err-description desc-count"></textarea>
                <span class="field-hint">${err('description')}<span id="desc-count">0/300</span></span>
              </div>
            </div>
          </div>
          <div class="form-actions">
            <a class="btn btn-outline" href="#/servicios">Cancelar</a>
            <button type="submit" class="btn btn-primary">Revisar y confirmar ${icon('arrow')}</button>
          </div>
        </form>
        <aside class="card">
          <h2 style="margin-bottom:16px">Servicio seleccionado</h2>
          <div class="provider-box">${photo(s.photo, s.provider, '')}<div><strong>${esc(s.provider)}</strong><div class="caption muted"><span class="star">★</span> ${s.rating} · ${esc(s.distance)}</div></div></div>
          <div class="rows">
            <div class="row"><span>Servicio</span><span>${esc(s.name)}</span></div>
            <div class="row"><span>Tipo</span><span>${esc(s.category)}</span></div>
            <div class="row total"><span>Valor</span><span>${money(s.price)}</span></div>
          </div>
          <p class="small muted">${esc(s.description)}</p>
        </aside>
      </div>`;

    function bind(root) {
      const form = root.querySelector('#req-form');
      const getValues = () => {
        const fd = new FormData(form);
        const v = {};
        Object.keys(RULES).forEach((k) => { v[k] = String(fd.get(k) || '').trim().replace(/\s+/g, k === 'description' ? ' ' : ' '); });
        return v;
      };
      const showError = (k, msg) => {
        const e = root.querySelector('#err-' + k);
        e.textContent = msg;
        e.closest('.field').classList.toggle('invalid', !!msg);
        const input = form.elements[k];
        if (input && input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      };
      const validate = (only) => {
        const v = getValues();
        let firstBad = null;
        Object.keys(RULES).forEach((k) => {
          if (only && only !== k) return;
          const msg = RULES[k](v[k]);
          showError(k, msg);
          if (msg && !firstBad) firstBad = k;
        });
        return { v, firstBad };
      };

      // Validación en vivo después del primer intento / al salir del campo
      form.addEventListener('focusout', (e) => { if (e.target.name && e.target.value) validate(e.target.name); });
      form.addEventListener('change', (e) => { if (e.target.name === 'petType') validate('petType'); });
      form.addEventListener('input', (e) => {
        if (e.target.name === 'description') root.querySelector('#desc-count').textContent = `${e.target.value.length}/300`;
        if (e.target.closest('.field.invalid')) validate(e.target.name);
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const { v, firstBad } = validate();
        if (firstBad) {
          const el = form.elements[firstBad];
          (el.length ? el[0] : el).focus();
          UI.toast('Revisa los campos marcados.');
          return;
        }
        UI.openModal(`
          <h2 id="modal-title">Confirmar solicitud</h2>
          <p class="modal-sub">Verifica que la información sea correcta antes de enviarla a ${esc(s.provider)}.</p>
          <div class="rows">
            <div class="row"><span>Servicio</span><span>${esc(s.name)} · ${esc(s.category)}</span></div>
            <div class="row"><span>Mascota</span><span>${esc(v.petName)} · ${esc(v.petType)}</span></div>
            <div class="row"><span>Fecha</span><span>${longDate(v.preferredDate)}</span></div>
            <div class="row"><span>Hora</span><span>${time12(v.preferredTime)}</span></div>
            <div class="row"><span>Teléfono</span><span>${esc(v.phone)}</span></div>
            <div class="row total"><span>Valor</span><span>${money(s.price)}</span></div>
          </div>
          <div class="note"><small>Descripción</small>${esc(v.description)}</div>
          <div class="form-actions">
            <button type="button" class="btn btn-outline" data-act="edit">Editar</button>
            <button type="button" class="btn btn-primary" data-act="ok" data-autofocus>Confirmar solicitud</button>
          </div>`, (wrap) => {
          wrap.querySelector('[data-act="edit"]').onclick = UI.closeModal;
          wrap.querySelector('[data-act="ok"]').onclick = () => {
            try {
              const r = Store.create({ ...v, serviceId: s.id });
              UI.closeModal();
              UI.toast(`Solicitud ${r.id} enviada correctamente.`, 'ok');
              go('#/solicitudes?id=' + r.id + '&nuevo=1');
            } catch (ex) {
              UI.closeModal();
              UI.toast('No se pudo guardar la solicitud: ' + ex.message);
            }
          };
        });
      });
    }
    return { html, bind };
  }

  /* =================================================================
     4. Gestión de solicitudes (propietario)
     ================================================================= */
  const OWNER_TABS = [['todas', 'Todas', null], ['pendientes', 'Pendientes', STATUS.PENDING], ['aceptadas', 'Aceptadas', STATUS.ACCEPTED], ['rechazadas', 'Rechazadas', STATUS.REJECTED]];

  function filterList(list, q) {
    if (!q) return list;
    const n = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return list.filter((r) => n([r.id, r.petName, r.serviceName, r.serviceType, r.provider, r.ownerName, r.description].join(' ')).includes(n(q)));
  }

  function myRequests(params) {
    Store.markSeen();
    const tab = OWNER_TABS.find((t) => t[0] === params.get('tab')) || OWNER_TABS[0];
    const q = (params.get('q') || '').trim();
    const all = Store.all();
    const list = filterList(tab[2] ? all.filter((r) => r.status === tab[2]) : all, q);
    const selId = params.get('id');
    const sel = list.find((r) => r.id === selId) || list[0] || null;
    const justCreated = params.get('nuevo') === '1' && sel && sel.id === selId;
    const tabHref = (t) => '#/solicitudes?tab=' + t;

    const html = `
      <div class="page-head">
        <div><h1>Mis solicitudes</h1><p>Consulta el estado de tus solicitudes y gestiona tus servicios.</p></div>
        <a class="btn btn-primary" href="#/servicios">Nueva solicitud ${icon('arrow')}</a>
      </div>
      ${justCreated ? `
        <div class="alert success">
          <span class="alert-ico">${icon('check')}</span>
          <div><strong>Solicitud ${esc(sel.id)} registrada</strong><span>${esc(sel.provider)} revisará tu solicitud y te responderá pronto.</span></div>
        </div>` : ''}
      <div class="tabs" role="tablist">
        ${OWNER_TABS.map(([k, label, st]) => `<a role="tab" class="tab ${tab[0] === k ? 'active' : ''}" aria-selected="${tab[0] === k}" href="${tabHref(k)}">${label} (${st ? all.filter((r) => r.status === st).length : all.length})</a>`).join('')}
      </div>
      ${q ? `<p class="muted small" style="margin-bottom:16px">Filtrando por “${esc(q)}” · <a href="#/solicitudes">Limpiar</a></p>` : ''}
      ${!list.length ? `<div class="card">${all.length
          ? empty('No hay solicitudes en esta sección', 'Cambia de pestaña para ver las demás.')
          : empty('Aún no tienes solicitudes', 'Elige un servicio y envía tu primera solicitud.', '<a class="btn btn-primary btn-sm" href="#/servicios">Explorar servicios</a>')}</div>`
      : `<div class="split">
          <div class="list">${list.map((r) => requestItem(r, { selected: sel && r.id === sel.id })).join('')}</div>
          <aside class="card detail" aria-label="Detalle de la solicitud">
            <div class="detail-head"><h2>Detalle de la solicitud</h2>${badge(sel.status)}</div>
            <div class="provider-box">${photo((SERVICES.find((s) => s.id === sel.serviceId) || {}).photo || '', sel.provider, '')}<div><strong>${esc(sel.provider)}</strong><div class="caption muted">${esc(sel.serviceType)}</div></div></div>
            ${detailRows(sel, false)}
            <h3 style="font-size:14px">Seguimiento</h3>
            ${tracking(sel)}
            ${sel.status === STATUS.PENDING
              ? `<div class="detail-actions"><button type="button" class="btn btn-danger btn-block" data-cancel="${sel.id}">Cancelar solicitud</button></div>`
              : `<p class="small muted">${sel.status === STATUS.ACCEPTED ? 'El proveedor aceptó tu solicitud.' : 'El proveedor no puede atender esta solicitud. Puedes elegir otro servicio.'} ${sel.updatedAt ? 'Actualizada el ' + dateTime(sel.updatedAt) + '.' : ''}</p>
                 ${sel.status === STATUS.REJECTED ? '<div class="detail-actions" style="margin-top:12px"><a class="btn btn-outline btn-block" href="#/servicios">Buscar otro servicio</a></div>' : ''}`}
          </aside>
        </div>`}`;

    function bind(root) {
      root.querySelectorAll('[data-select]').forEach((b) => {
        b.onclick = () => go(`#/solicitudes?tab=${tab[0]}&id=${b.dataset.select}${q ? '&q=' + encodeURIComponent(q) : ''}`);
      });
      const c = root.querySelector('[data-cancel]');
      if (c) c.onclick = async () => {
        const ok = await UI.confirm({ title: 'Cancelar solicitud', text: `Se eliminará la solicitud ${c.dataset.cancel}. Esta acción no se puede deshacer.`, ok: 'Sí, cancelar', cancel: 'Volver', danger: true });
        if (!ok) return;
        Store.remove(c.dataset.cancel);
        UI.toast('Solicitud cancelada.');
        App.render();
      };
    }
    return { html, bind };
  }

  /* =================================================================
     5. Solicitudes recibidas (proveedor)
     ================================================================= */
  const PROV_TABS = [['nuevas', 'Nuevas', STATUS.PENDING], ['aceptadas', 'Aceptadas', STATUS.ACCEPTED], ['rechazadas', 'Rechazadas', STATUS.REJECTED]];

  function provider(params) {
    const tab = PROV_TABS.find((t) => t[0] === params.get('tab')) || PROV_TABS[0];
    const q = (params.get('q') || '').trim();
    const all = Store.all();
    const list = filterList(all.filter((r) => r.status === tab[2]), q);
    const selId = params.get('id');
    const sel = list.find((r) => r.id === selId) || list[0] || null;
    const last = params.get('ok');
    const lastReq = last ? Store.get(last) : null;

    const html = `
      <div class="page-head"><div><h1>Solicitudes recibidas</h1><p>Acepta o rechaza las solicitudes de los propietarios.</p></div></div>
      ${lastReq ? `
        <div class="alert ${lastReq.status === STATUS.ACCEPTED ? 'success' : ''}">
          <span class="alert-ico">${icon(lastReq.status === STATUS.ACCEPTED ? 'check' : 'info')}</span>
          <div><strong>Solicitud ${lastReq.status === STATUS.ACCEPTED ? 'aceptada' : 'rechazada'}</strong><span>${esc(lastReq.ownerName)} verá el cambio de estado de ${esc(lastReq.id)} en “Mis solicitudes”.</span></div>
        </div>` : ''}
      <div class="tabs" role="tablist">
        ${PROV_TABS.map(([k, label, st]) => `<a role="tab" class="tab ${tab[0] === k ? 'active' : ''}" aria-selected="${tab[0] === k}" href="#/proveedor?tab=${k}">${label} (${all.filter((r) => r.status === st).length})</a>`).join('')}
      </div>
      ${q ? `<p class="muted small" style="margin-bottom:16px">Filtrando por “${esc(q)}” · <a href="#/proveedor">Limpiar</a></p>` : ''}
      ${!list.length ? `<div class="card">${empty(tab[2] === STATUS.PENDING ? 'No hay solicitudes nuevas' : 'Sin solicitudes en esta sección',
          tab[2] === STATUS.PENDING ? 'Cuando un propietario envíe una solicitud aparecerá aquí.' : 'Cambia de pestaña para ver las demás.')}</div>`
      : `<div class="split">
          <div class="list">${list.map((r) => requestItem(r, { selected: sel && r.id === sel.id, providerActions: true })).join('')}</div>
          <aside class="card detail" aria-label="Detalle de la solicitud">
            <div class="detail-head"><h2>Detalle de la solicitud</h2>${badge(sel.status)}</div>
            <div class="provider-box"><span class="avatar">${esc(initials(sel.ownerName))}</span><div><strong>${esc(sel.ownerName)}</strong><div class="caption muted">Para ${esc(sel.provider)}</div></div></div>
            ${detailRows(sel, true)}
            ${sel.status === STATUS.PENDING ? `
              <div class="detail-actions">
                <button type="button" class="btn btn-primary btn-block" data-status="${STATUS.ACCEPTED}" data-id="${sel.id}">Aceptar solicitud ${icon('arrow')}</button>
                <button type="button" class="btn btn-danger btn-block" data-status="${STATUS.REJECTED}" data-id="${sel.id}">Rechazar</button>
              </div>` : `<p class="small muted">Respondida el ${dateTime(sel.updatedAt)}.</p>`}
          </aside>
        </div>`}`;

    function bind(root) {
      root.querySelectorAll('[data-select]').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          go(`#/proveedor?tab=${tab[0]}&id=${row.dataset.select}`);
        });
      });
      root.querySelectorAll('[data-status]').forEach((b) => {
        b.onclick = async (e) => {
          e.stopPropagation();
          const st = b.dataset.status;
          if (st === STATUS.REJECTED) {
            const ok = await UI.confirm({ title: 'Rechazar solicitud', text: `¿Seguro que quieres rechazar la solicitud ${b.dataset.id}?`, ok: 'Rechazar', danger: true });
            if (!ok) return;
          }
          Store.setStatus(b.dataset.id, st);
          UI.toast(`Solicitud ${b.dataset.id} ${st === STATUS.ACCEPTED ? 'aceptada' : 'rechazada'}.`, st === STATUS.ACCEPTED ? 'ok' : '');
          go(`#/proveedor?tab=${tab[0]}&ok=${b.dataset.id}`);
        };
      });
    }
    return { html, bind };
  }

  function notFound() {
    return { html: `<div class="card">${empty('Página no encontrada', 'La sección que buscas no existe.', '<a class="btn btn-primary btn-sm" href="#/inicio">Ir al inicio</a>')}</div>` };
  }

  return { dashboard, services, requestForm, myRequests, provider, notFound };
})();
