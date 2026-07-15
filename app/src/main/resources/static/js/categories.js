// categories.js — Categories page logic

let allCategories = [];

// ─── Load ──────────────────────────────────────────────────────────────────
async function loadCategories() {
  try {
    allCategories = await api.categories.getAll();
    renderTable(allCategories);
    document.getElementById('cat-count').textContent =
      `${allCategories.length} categor${allCategories.length !== 1 ? 'ies' : 'y'} defined`;
  } catch (err) {
    toast.error('Failed to load categories: ' + err.message);
    document.getElementById('cat-tbody').innerHTML =
      '<tr><td colspan="4" class="empty-cell">Error loading categories.</td></tr>';
  }
}

// ─── Render ────────────────────────────────────────────────────────────────
function renderTable(cats) {
  const tbody = document.getElementById('cat-tbody');
  if (!cats || cats.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="4">
        <div class="empty-state">
          <div class="empty-icon">🏷️</div>
          <div class="empty-title">No categories yet</div>
          <div class="empty-hint">Create your first category using the button above.</div>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = cats.map((c, i) => `
    <tr>
      <td style="color:var(--text-muted); font-size:12px;">${i + 1}</td>
      <td><strong>${c.name}</strong></td>
      <td style="color:var(--text-2); font-size:13px;">${c.description || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>
        <div class="action-btns">
          <button class="btn btn-ghost btn-icon btn-sm" title="Edit" onclick="openEditModal(${c.id})">✏️</button>
          <button class="btn btn-danger-ghost btn-icon btn-sm" title="Delete" onclick="deleteCategory(${c.id}, '${c.name.replace(/'/g,"\\'")}')">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Modal — Add ──────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('cat-modal-title').textContent = 'Add Category';
  document.getElementById('cat-id').value = '';
  document.getElementById('cat-form').reset();
  openModal('cat-modal');
}

// ─── Modal — Edit ─────────────────────────────────────────────────────────
async function openEditModal(id) {
  const cat = allCategories.find(c => c.id === id);
  if (!cat) return;
  document.getElementById('cat-modal-title').textContent = 'Edit Category';
  document.getElementById('cat-id').value    = cat.id;
  document.getElementById('c-name').value   = cat.name || '';
  document.getElementById('c-desc').value   = cat.description || '';
  openModal('cat-modal');
}

// ─── Submit ────────────────────────────────────────────────────────────────
async function submitCategory(e) {
  e.preventDefault();
  const id      = document.getElementById('cat-id').value;
  const payload = {
    name:        document.getElementById('c-name').value.trim(),
    description: document.getElementById('c-desc').value.trim() || null
  };

  try {
    if (id) {
      await api.categories.update(parseInt(id), payload);
      toast.success('Category updated!');
    } else {
      await api.categories.create(payload);
      toast.success('Category created!');
    }
    closeModal('cat-modal');
    await loadCategories();
  } catch (err) {
    toast.error(err.message);
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────
async function deleteCategory(id, name) {
  if (!confirm(`Delete category "${name}"?`)) return;
  try {
    await api.categories.delete(id);
    toast.success(`"${name}" deleted.`);
    await loadCategories();
  } catch (err) {
    toast.error('Delete failed: ' + err.message);
  }
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setActiveNav();
  await loadCategories();
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'new') {
    openAddModal();
  }
});
