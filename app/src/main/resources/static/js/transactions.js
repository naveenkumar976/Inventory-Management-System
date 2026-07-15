// transactions.js — Transactions page logic

let allTransactions = [];
let allProducts     = [];

// ─── Load ──────────────────────────────────────────────────────────────────
async function loadAll() {
  try {
    [allTransactions, allProducts] = await Promise.all([
      api.transactions.getAll(),
      api.products.getAll()
    ]);

    populateProductSelects();
    renderTable(allTransactions);
    document.getElementById('tx-count').textContent =
      `${allTransactions.length} transaction${allTransactions.length !== 1 ? 's' : ''} recorded`;
  } catch (err) {
    toast.error('Failed to load: ' + err.message);
    document.getElementById('tx-tbody').innerHTML =
      '<tr><td colspan="7" class="empty-cell">Error loading transactions.</td></tr>';
  }
}

function populateProductSelects() {
  const opts = allProducts.map(p =>
    `<option value="${p.id}">${p.name}${p.sku ? ` (${p.sku})` : ''} — Stock: ${p.quantity}</option>`
  ).join('');

  // Filter dropdown
  const filterSel = document.getElementById('filter-product');
  const curr = filterSel.value;
  filterSel.innerHTML = '<option value="">All Products</option>' + opts;
  filterSel.value = curr;

  // Modal dropdown
  document.getElementById('tx-product').innerHTML =
    '<option value="">— Select product —</option>' + opts;
}

// ─── Render ────────────────────────────────────────────────────────────────
function renderTable(txs) {
  const tbody = document.getElementById('tx-tbody');
  if (!txs || txs.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="empty-icon">⇄</div>
          <div class="empty-title">No transactions yet</div>
          <div class="empty-hint">Record your first stock movement using the button above.</div>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = txs.map((t, i) => `
    <tr>
      <td style="color:var(--text-muted); font-size:12px;">${i + 1}</td>
      <td style="color:var(--text-muted); font-size:12px; white-space:nowrap;">${fmtDate(t.createdAt)}</td>
      <td><strong>${t.productName}</strong></td>
      <td><code style="font-size:11px; color:var(--accent);">${t.productSku || '—'}</code></td>
      <td>${txBadge(t.transactionType)}</td>
      <td><strong>${t.quantity}</strong></td>
      <td style="color:var(--text-2); font-size:12px;">${t.note || '<span style="color:var(--text-muted)">—</span>'}</td>
    </tr>
  `).join('');
}

// ─── Filter ────────────────────────────────────────────────────────────────
function handleFilter() {
  const productId = document.getElementById('filter-product').value;
  const type      = document.getElementById('filter-type').value;

  const filtered = allTransactions.filter(t => {
    const matchProduct = !productId || String(t.productId) === productId;
    const matchType    = !type || t.transactionType === type;
    return matchProduct && matchType;
  });

  renderTable(filtered);
}

// ─── Modal — Add ──────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('tx-form').reset();
  document.getElementById('tx-hint').textContent = '';
  populateProductSelects();
  openModal('tx-modal');
}

// Show hint when product is selected in modal
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('tx-product')?.addEventListener('change', () => {
    const id = document.getElementById('tx-product').value;
    if (!id) { document.getElementById('tx-hint').textContent = ''; return; }
    const p = allProducts.find(x => x.id === parseInt(id));
    if (p) {
      document.getElementById('tx-hint').textContent =
        `Current stock: ${p.quantity} unit${p.quantity !== 1 ? 's' : ''}`;
    }
  });
});

// ─── Submit ────────────────────────────────────────────────────────────────
async function submitTransaction(e) {
  e.preventDefault();
  const btn = e.submitter;
  btn.disabled    = true;
  btn.textContent = 'Processing…';

  const payload = {
    productId:       parseInt(document.getElementById('tx-product').value),
    transactionType: document.getElementById('tx-type').value,
    quantity:        parseInt(document.getElementById('tx-qty').value),
    note:            document.getElementById('tx-note').value.trim() || null
  };

  try {
    await api.transactions.create(payload);
    toast.success('Transaction recorded successfully!');
    closeModal('tx-modal');
    await loadAll();
  } catch (err) {
    toast.error(err.message);
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Record Transaction';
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
