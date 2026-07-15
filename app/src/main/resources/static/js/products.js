// products.js — Products page logic

let allProducts  = [];
let allCategories = [];
let allSuppliers  = [];

// ─── Load ──────────────────────────────────────────────────────────────────
async function loadAll() {
  try {
    [allProducts, allCategories, allSuppliers] = await Promise.all([
      api.products.getAll(),
      api.categories.getAll(),
      api.suppliers.getAll()
    ]);

    populateCategoryFilter();
    populateModalSelects();
    renderTable(allProducts);
    document.getElementById('product-count').textContent =
      `${allProducts.length} product${allProducts.length !== 1 ? 's' : ''} total`;
  } catch (err) {
    toast.error('Failed to load: ' + err.message);
    document.getElementById('products-tbody').innerHTML =
      '<tr><td colspan="9" class="empty-cell">Error loading products.</td></tr>';
  }
}

function populateCategoryFilter() {
  const sel = document.getElementById('filter-category');
  const curr = sel.value;
  sel.innerHTML = '<option value="">All Categories</option>' +
    allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  sel.value = curr;
}

function populateModalSelects() {
  const catSel = document.getElementById('p-category');
  const supSel = document.getElementById('p-supplier');
  catSel.innerHTML = '<option value="">— Select category —</option>' +
    allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  supSel.innerHTML = '<option value="">— Select supplier —</option>' +
    allSuppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

// ─── Render ────────────────────────────────────────────────────────────────
function renderTable(products) {
  const tbody = document.getElementById('products-tbody');
  if (!products || products.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="9">
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <div class="empty-title">No products found</div>
          <div class="empty-hint">Add your first product using the button above.</div>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = products.map((p, i) => `
    <tr>
      <td style="color:var(--text-muted); font-size:12px;">${i + 1}</td>
      <td>
        <strong>${p.name}</strong>
        ${p.description ? `<div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${p.description.substring(0,50)}${p.description.length>50?'…':''}</div>` : ''}
      </td>
      <td><code style="font-size:11px; color:var(--accent);">${p.sku || '—'}</code></td>
      <td>${p.categoryName ? `<span class="badge badge-violet">${p.categoryName}</span>` : '<span style="color:var(--text-muted)">—</span>'}</td>
      <td style="color:var(--text-2); font-size:13px;">${p.supplierName || '—'}</td>
      <td><strong>${fmtCurrency(p.price)}</strong></td>
      <td><strong>${p.quantity}</strong></td>
      <td>${stockBadge(p.quantity, p.minStockLevel)}</td>
      <td>
        <div class="action-btns">
          <button class="btn btn-ghost btn-icon btn-sm" title="Edit" onclick="openEditModal(${p.id})">✏️</button>
          <button class="btn btn-danger-ghost btn-icon btn-sm" title="Delete" onclick="deleteProduct(${p.id}, '${p.name.replace(/'/g,"\\'")}')">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Filter & Search ───────────────────────────────────────────────────────
function getFiltered() {
  const q     = document.getElementById('search-input').value.trim().toLowerCase();
  const catId = document.getElementById('filter-category').value;
  const stock = document.getElementById('filter-stock').value;

  return allProducts.filter(p => {
    const matchQ   = !q || p.name.toLowerCase().includes(q) ||
                          (p.sku && p.sku.toLowerCase().includes(q)) ||
                          (p.description && p.description.toLowerCase().includes(q));
    const matchCat = !catId || String(p.categoryId) === catId;
    const matchStk = !stock || (stock === 'low' && p.lowStock);
    return matchQ && matchCat && matchStk;
  });
}

let searchTimer;
function handleSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => renderTable(getFiltered()), 200);
}

function handleFilter() {
  renderTable(getFiltered());
}

// ─── Modal — Add ──────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('modal-title').textContent   = 'Add Product';
  document.getElementById('product-submit-btn').textContent = 'Save Product';
  document.getElementById('product-id').value  = '';
  document.getElementById('product-form').reset();
  // Reset minStockLevel default
  document.getElementById('p-minstock').value = 5;
  openModal('product-modal');
}

// ─── Modal — Edit ─────────────────────────────────────────────────────────
async function openEditModal(id) {
  try {
    const p = await api.products.getById(id);
    document.getElementById('modal-title').textContent        = 'Edit Product';
    document.getElementById('product-submit-btn').textContent = 'Update Product';
    document.getElementById('product-id').value   = p.id;
    document.getElementById('p-name').value       = p.name || '';
    document.getElementById('p-sku').value        = p.sku  || '';
    document.getElementById('p-desc').value       = p.description || '';
    document.getElementById('p-price').value      = p.price || '';
    document.getElementById('p-qty').value        = p.quantity ?? '';
    document.getElementById('p-minstock').value   = p.minStockLevel ?? 5;
    document.getElementById('p-category').value   = p.categoryId || '';
    document.getElementById('p-supplier').value   = p.supplierId  || '';
    openModal('product-modal');
  } catch (err) {
    toast.error('Could not load product: ' + err.message);
  }
}

// ─── Submit (Create / Update) ─────────────────────────────────────────────
async function submitProduct(e) {
  e.preventDefault();
  const id  = document.getElementById('product-id').value;
  const btn = document.getElementById('product-submit-btn');
  btn.disabled  = true;
  btn.textContent = 'Saving…';

  const payload = {
    name:          document.getElementById('p-name').value.trim(),
    sku:           document.getElementById('p-sku').value.trim() || null,
    description:   document.getElementById('p-desc').value.trim() || null,
    price:         parseFloat(document.getElementById('p-price').value),
    quantity:      parseInt(document.getElementById('p-qty').value),
    minStockLevel: parseInt(document.getElementById('p-minstock').value) || 5,
    categoryId:    document.getElementById('p-category').value ? parseInt(document.getElementById('p-category').value) : null,
    supplierId:    document.getElementById('p-supplier').value ? parseInt(document.getElementById('p-supplier').value) : null
  };

  try {
    if (id) {
      await api.products.update(parseInt(id), payload);
      toast.success('Product updated successfully!');
    } else {
      await api.products.create(payload);
      toast.success('Product added successfully!');
    }
    closeModal('product-modal');
    await loadAll();
  } catch (err) {
    toast.error(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = id ? 'Update Product' : 'Save Product';
  }
}

// ─── Delete ───────────────────────────────────────────────────────────────
async function deleteProduct(id, name) {
  if (!confirm(`Delete product "${name}"?\nThis cannot be undone.`)) return;
  try {
    await api.products.delete(id);
    toast.success(`"${name}" deleted.`);
    await loadAll();
  } catch (err) {
    toast.error('Delete failed: ' + err.message);
  }
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setActiveNav();
  await loadAll();
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'new') {
    openAddModal();
  }
});
