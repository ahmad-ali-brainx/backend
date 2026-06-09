(function () {
  const TRASH_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M10 11v6M14 11v6"/></svg>';

  const apiBaseInput = document.getElementById('apiBase');
  const saveBaseBtn = document.getElementById('saveBase');
  const lastResponseEl = document.getElementById('lastResponse');
  const authGuest = document.getElementById('authGuest');
  const sessionAuthed = document.querySelector('.session--authed');

  let cachedCategories = [];

  function getBase() {
    return (localStorage.getItem('myApiBase') || apiBaseInput.value || '').replace(/\/$/, '');
  }

  /** Nest global prefix is `/api`; root handler is GET `/api` not `/api/`. */
  function apiUrl(path) {
    const b = getBase();
    const raw = path == null ? '' : String(path);
    if (raw === '' || raw === '/') {
      return b + '/api';
    }
    const p = raw.startsWith('/') ? raw : '/' + raw;
    return b + '/api' + p;
  }

  function updateAuthChrome() {
    const token = !!localStorage.getItem('accessToken');
    document.documentElement.classList.toggle('has-token', token);
    if (authGuest) authGuest.hidden = token;
    if (sessionAuthed) sessionAuthed.hidden = !token;
  }

  function showLastResponse(payload) {
    if (!lastResponseEl) return;
    try {
      lastResponseEl.textContent = JSON.stringify(payload, null, 2);
    } catch {
      lastResponseEl.textContent = String(payload);
    }
    lastResponseEl.closest('.response-panel')?.classList.add('response-panel--has-data');
  }

  /**
   * @param {boolean} [opts.silent] If true, skip updating “Last response” on success (errors always shown).
   */
  async function callApi(path, options = {}, attachBearerIfPresent = false, opts = {}) {
    const silent = opts.silent === true;

    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (attachBearerIfPresent) {
      const t = localStorage.getItem('accessToken');
      if (t) headers['Authorization'] = 'Bearer ' + t;
    }

    let res;
    let text = '';
    try {
      res = await fetch(apiUrl(path), { ...options, headers });
      text = await res.text();
    } catch (err) {
      const payload = {
        ok: false,
        status: 0,
        statusText: 'Network error',
        body: String(err && err.message ? err.message : err),
      };
      showLastResponse(payload);
      return payload;
    }

    let body;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }

    const result = {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      body,
    };

    if (!silent || !res.ok) {
      showLastResponse(result);
    }

    if (res.ok && (path === '/auth/login' || path === '/auth/register') && body && body.access_token) {
      localStorage.setItem('accessToken', body.access_token);
      updateAuthChrome();
      await callApi('/categories', { method: 'GET' }, true, { silent: true });
      await callApi('/todos', { method: 'GET' }, true, { silent: true });
    }

    if (res.ok && options.method === 'GET' && (path === '/categories' || path.startsWith('/categories?'))) {
      if (Array.isArray(body)) {
        cachedCategories = body;
        renderCategoryList(body);
        fillCategorySelects();
      }
    }

    if (res.ok && options.method === 'GET' && (path === '/todos' || path.startsWith('/todos?'))) {
      if (Array.isArray(body)) renderTodoList(body);
    }

    return result;
  }

  function fillCategorySelects() {
    const filterSel = document.getElementById('todoCategoryFilter');
    const createSel = document.getElementById('todoCreateCategory');
    const patchSel = document.getElementById('todoPatchCategory');
    const rows = cachedCategories;

    if (filterSel) {
      while (filterSel.options.length > 1) filterSel.remove(1);
      rows.forEach((c) => {
        const o = document.createElement('option');
        o.value = String(c.id);
        o.textContent = c.name;
        filterSel.appendChild(o);
      });
    }

    if (createSel) {
      while (createSel.options.length > 1) createSel.remove(1);
      rows.forEach((c) => {
        const o = document.createElement('option');
        o.value = String(c.id);
        o.textContent = c.name;
        createSel.appendChild(o);
      });
    }

    if (patchSel) {
      while (patchSel.options.length > 2) patchSel.remove(2);
      rows.forEach((c) => {
        const o = document.createElement('option');
        o.value = String(c.id);
        o.textContent = c.name + ' (#' + c.id + ')';
        patchSel.appendChild(o);
      });
    }
  }

  function renderCategoryList(rows) {
    const ul = document.getElementById('categoryList');
    if (!ul) return;
    ul.innerHTML = '';
    if (!Array.isArray(rows) || !rows.length) {
      ul.innerHTML =
        '<li class="empty-hint">No categories yet — add one above.</li>';
      return;
    }
    rows.forEach((c) => {
      const li = document.createElement('li');
      li.innerHTML =
        '<div><span class="category-list__name">' +
        escapeHtml(String(c.name ?? '')) +
        '</span><span class="category-list__meta">#' +
        c.id +
        '</span></div>' +
        '<button type="button" class="btn-icon-trash" data-cat-del="' +
        c.id +
        '" title="Delete category" aria-label="Delete category">' +
        TRASH_SVG +
        '</button>';
      ul.appendChild(li);
    });
  }

  function renderTodoList(rows) {
    const ul = document.getElementById('todoList');
    if (!ul) return;
    ul.innerHTML = '';
    if (!Array.isArray(rows) || !rows.length) {
      ul.innerHTML =
        '<li class="todo-row-empty">No tasks yet — add one with the composer above.</li>';
      return;
    }
    rows.forEach((t) => {
      const li = document.createElement('li');
      if (t.completed) li.classList.add('is-done');

      const catLabel = t.category ? escapeHtml(t.category.name) : '';
      const chipClass = t.category ? 'todo-list__chip' : 'todo-list__chip is-uncat';
      const chipText = t.category ? catLabel : 'Uncategorized';

      const checked = t.completed ? ' checked' : '';
      li.innerHTML =
        '<label class="todo-check">' +
        '<input type="checkbox"' +
        checked +
        ' data-todo-toggle="' +
        t.id +
        '" aria-label="Mark complete" /></label>' +
        '<div class="todo-list__body">' +
        '<p class="todo-list__title">' +
        escapeHtml(String(t.title ?? '')) +
        '</p>' +
        '<span class="' +
        chipClass +
        '">' +
        chipText +
        '</span></div>' +
        '<button type="button" class="btn-icon-trash" data-todo-del="' +
        t.id +
        '" title="Delete task" aria-label="Delete task">' +
        TRASH_SVG +
        '</button>';

      ul.appendChild(li);
    });
  }

  function escapeHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function formToJsonObject(fd) {
    const o = {};
    fd.forEach((v, k) => {
      o[k] = v;
    });
    return o;
  }

  document.getElementById('loadCategories').addEventListener('click', () => {
    callApi('/categories', { method: 'GET' }, true);
  });

  document.getElementById('categoryList').addEventListener('click', (ev) => {
    const delBtn = ev.target.closest('[data-cat-del]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-cat-del');
      callApi('/categories/' + encodeURIComponent(id), { method: 'DELETE' }, true);
    }
  });

  document.getElementById('categoryCreateForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    callApi('/categories', {
      method: 'POST',
      body: JSON.stringify(formToJsonObject(fd)),
    }, true);
  });

  document.getElementById('categoryPatchForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const o = formToJsonObject(fd);
    const id = o.id;
    delete o.id;
    callApi('/categories/' + encodeURIComponent(id != null ? String(id) : ''), {
      method: 'PATCH',
      body: JSON.stringify(o),
    }, true);
  });

  document.getElementById('categoryDelBtn').addEventListener('click', () => {
    const id = document.getElementById('categoryDelId').value;
    callApi('/categories/' + encodeURIComponent(id), { method: 'DELETE' }, true);
  });

  document.getElementById('loadTodos').addEventListener('click', () => {
    const cat = document.getElementById('todoCategoryFilter').value;
    const q = cat ? '?categoryId=' + encodeURIComponent(cat) : '';
    callApi('/todos' + q, { method: 'GET' }, true);
  });

  document.getElementById('todoList').addEventListener('click', (ev) => {
    const delBtn = ev.target.closest('[data-todo-del]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-todo-del');
      callApi('/todos/' + encodeURIComponent(id), { method: 'DELETE' }, true);
    }
  });

  document.getElementById('todoList').addEventListener('change', async (ev) => {
    const input = ev.target.closest('[data-todo-toggle]');
    if (!input || input.type !== 'checkbox') return;
    const id = input.getAttribute('data-todo-toggle');
    const completed = input.checked;
    const previous = !completed;
    const result = await callApi('/todos/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }, true);
    if (result && !result.ok) input.checked = previous;
    else if (result && result.ok) {
      const row = input.closest('li');
      if (row) {
        row.classList.toggle('is-done', completed);
        const titleEl = row.querySelector('.todo-list__title');
        if (titleEl) titleEl.style.textDecoration = completed ? 'line-through' : '';
      }
    }
  });

  document.getElementById('todoCreateForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const raw = formToJsonObject(fd);
    const payload = { title: raw.title };
    if (raw.categoryId !== undefined && raw.categoryId !== null && String(raw.categoryId).trim() !== '') {
      payload.categoryId = Number(raw.categoryId);
    }
    callApi('/todos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, true);
  });

  document.getElementById('todoPatchForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const o = formToJsonObject(fd);
    const id = o.id;
    delete o.id;
    const payload = {};
    if (o.title !== undefined && String(o.title).trim() !== '') payload.title = o.title;
    if (o.completed === 'true') payload.completed = true;
    if (o.completed === 'false') payload.completed = false;
    if (o.categoryId === '__clear__') payload.categoryId = null;
    else if (o.categoryId !== undefined && String(o.categoryId).trim() !== '') {
      payload.categoryId = Number(o.categoryId);
    }
    callApi('/todos/' + encodeURIComponent(id != null ? String(id) : ''), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, true);
  });

  document.getElementById('todoDelBtn').addEventListener('click', () => {
    const id = document.getElementById('todoDelId').value;
    callApi('/todos/' + encodeURIComponent(id), { method: 'DELETE' }, true);
  });

  document.getElementById('loginForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    callApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify(formToJsonObject(fd)),
    }, false);
  });

  document.getElementById('registerForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    callApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(formToJsonObject(fd)),
    }, false);
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('accessToken');
    updateAuthChrome();
    showLastResponse({
      ok: true,
      status: 0,
      statusText: 'Local',
      body: { message: 'Signed out (token cleared locally).' },
    });
  });

  saveBaseBtn.addEventListener('click', () => {
    localStorage.setItem('myApiBase', apiBaseInput.value.trim());
    callApi('', { method: 'GET' }, false);
  });

  apiBaseInput.value = getBase() || apiBaseInput.value;
  updateAuthChrome();
  callApi('', { method: 'GET' }, false);

  void (async () => {
    if (localStorage.getItem('accessToken')) {
      await callApi('/categories', { method: 'GET' }, true, { silent: true });
      await callApi('/todos', { method: 'GET' }, true, { silent: true });
    }
  })();
})();
