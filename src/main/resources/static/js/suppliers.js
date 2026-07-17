// suppliers.js — Suppliers page logic

let allSuppliers = [];

// ─── Load ──────────────────────────────────────────────────────────────────
async function loadSuppliers() {
  try {
    allSuppliers = await api.suppliers.getAll();
    renderTable(allSuppliers);
    document.getElementById('sup-count').textContent =
      `${allSuppliers.length} supplier${allSuppliers.length !== 1 ? 's' : ''} registered`;
  } catch (err) {
    toast.error('Failed to load suppliers: ' + err.message);
    document.getElementById('sup-tbody').innerHTML =
      '<tr><td colspan="7" class="empty-cell">Error loading suppliers.</td></tr>';
  }
}

// ─── Render ────────────────────────────────────────────────────────────────
function renderTable(suppliers) {
  const tbody = document.getElementById('sup-tbody');
  if (!suppliers || suppliers.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="empty-icon">🚚</div>
          <div class="empty-title">No suppliers yet</div>
          <div class="empty-hint">Add your first supplier using the button above.</div>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = suppliers.map((s, i) => `
    <tr>
      <td style="color:var(--text-muted); font-size:12px;">${i + 1}</td>
      <td><strong>${s.name}</strong></td>
      <td style="color:var(--text-2);">${s.contactPerson || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>
        ${s.email
          ? `<a href="mailto:${s.email}" style="color:var(--accent); text-decoration:none;">${s.email}</a>`
          : '<span style="color:var(--text-muted)">—</span>'}
      </td>
      <td style="color:var(--text-2);">${s.phone || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td style="font-size:12px; color:var(--text-muted); max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"
          title="${s.address || ''}">${s.address || '—'}</td>
      <td>
        <div class="action-btns">
          <button class="btn btn-ghost btn-icon btn-sm" title="Edit" onclick="openEditModal(${s.id})">✏️</button>
          <button class="btn btn-danger-ghost btn-icon btn-sm" title="Delete" onclick="deleteSupplier(${s.id}, '${s.name.replace(/'/g,"\\'")}')">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Modal — Add ──────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('sup-modal-title').textContent = 'Add Supplier';
  document.getElementById('sup-id').value = '';
  document.getElementById('sup-form').reset();
  openModal('sup-modal');
}

// ─── Modal — Edit ─────────────────────────────────────────────────────────
function openEditModal(id) {
  const s = allSuppliers.find(x => x.id === id);
  if (!s) return;
  document.getElementById('sup-modal-title').textContent = 'Edit Supplier';
  document.getElementById('sup-id').value      = s.id;
  document.getElementById('s-name').value      = s.name          || '';
  document.getElementById('s-contact').value   = s.contactPerson || '';
  document.getElementById('s-email').value     = s.email         || '';
  document.getElementById('s-phone').value     = s.phone         || '';
  document.getElementById('s-address').value   = s.address       || '';
  openModal('sup-modal');
}

// ─── Submit ────────────────────────────────────────────────────────────────
async function submitSupplier(e) {
  e.preventDefault();
  const id      = document.getElementById('sup-id').value;
  const payload = {
    name:          document.getElementById('s-name').value.trim(),
    contactPerson: document.getElementById('s-contact').value.trim() || null,
    email:         document.getElementById('s-email').value.trim()   || null,
    phone:         document.getElementById('s-phone').value.trim()   || null,
    address:       document.getElementById('s-address').value.trim() || null
  };

  try {
    if (id) {
      await api.suppliers.update(parseInt(id), payload);
      toast.success('Supplier updated!');
    } else {
      await api.suppliers.create(payload);
      toast.success('Supplier added!');
    }
    closeModal('sup-modal');
    await loadSuppliers();
  } catch (err) {
    toast.error(err.message);
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────
async function deleteSupplier(id, name) {
  if (!confirm(`Delete supplier "${name}"?`)) return;
  try {
    await api.suppliers.delete(id);
    toast.success(`"${name}" deleted.`);
    await loadSuppliers();
  } catch (err) {
    toast.error('Delete failed: ' + err.message);
  }
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setActiveNav();
  await loadSuppliers();
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'new') {
    openAddModal();
  }
});
