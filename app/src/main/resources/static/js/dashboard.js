// dashboard.js — Dashboard page logic

let categoryChartInstance = null;
let transactionChartInstance = null;

async function loadDashboard() {
  try {
    const stats = await api.dashboard.getStats();

    // Animate counters
    animateCount(document.getElementById('stat-products'),     stats.totalProducts);
    animateCount(document.getElementById('stat-categories'),   stats.totalCategories);
    animateCount(document.getElementById('stat-suppliers'),    stats.totalSuppliers);
    animateCount(document.getElementById('stat-transactions'), stats.totalTransactions);
    animateCount(document.getElementById('stat-lowstock'),     stats.lowStockCount);

    // Currency stat (no animation)
    document.getElementById('stat-value').textContent = fmtCurrency(stats.totalInventoryValue);

    renderRecentTransactions(stats.recentTransactions);
    renderLowStock(stats.lowStockProducts);

    // Fetch details for charts
    const [products, transactions] = await Promise.all([
      api.products.getAll().catch(() => []),
      api.transactions.getAll().catch(() => [])
    ]);

    renderCharts(products, transactions);

  } catch (err) {
    toast.error('Dashboard load failed: ' + err.message);
    document.getElementById('stat-products').textContent     = '—';
    document.getElementById('stat-categories').textContent  = '—';
    document.getElementById('stat-suppliers').textContent   = '—';
    document.getElementById('stat-transactions').textContent = '—';
    document.getElementById('stat-lowstock').textContent    = '—';
    document.getElementById('stat-value').textContent       = '—';
  }
}

function renderCharts(products, transactions) {
  // 1. Process Category Stock Value
  const catData = {};
  products.forEach(p => {
    const cat = p.categoryName || 'Uncategorized';
    const val = (p.price || 0) * (p.quantity || 0);
    catData[cat] = (catData[cat] || 0) + val;
  });

  const catLabels = Object.keys(catData);
  const catValues = Object.values(catData);

  // 2. Process Transaction Activity
  const txData = { IN: 0, OUT: 0, ADJUSTMENT: 0 };
  transactions.forEach(t => {
    if (txData[t.transactionType] !== undefined) {
      txData[t.transactionType]++;
    }
  });

  // Render Category Doughnut Chart
  const ctxCat = document.getElementById('categoryChart')?.getContext('2d');
  if (ctxCat) {
    if (categoryChartInstance) categoryChartInstance.destroy();
    categoryChartInstance = new Chart(ctxCat, {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{
          data: catValues,
          backgroundColor: [
            'rgba(99, 102, 241, 0.75)',  // Indigo
            'rgba(139, 92, 246, 0.75)',  // Violet
            'rgba(16, 185, 129, 0.75)',  // Emerald
            'rgba(245, 158, 11, 0.75)',  // Amber
            'rgba(239, 68, 68, 0.75)',   // Danger/Red
            'rgba(14, 165, 233, 0.75)'   // Sky Blue
          ],
          borderColor: '#0d1117',
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#e2e8f0',
              font: { family: 'Inter', size: 10, weight: '500' },
              boxWidth: 10
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return ` Value: ₹${fmtNumber(context.raw)}`;
              }
            }
          }
        }
      }
    });
  }

  // Render Transaction Bar Chart
  const ctxTx = document.getElementById('transactionChart')?.getContext('2d');
  if (ctxTx) {
    if (transactionChartInstance) transactionChartInstance.destroy();
    transactionChartInstance = new Chart(ctxTx, {
      type: 'bar',
      data: {
        labels: ['Incoming (IN)', 'Outgoing (OUT)', 'Adjustments (ADJ)'],
        datasets: [{
          label: 'Volume',
          data: [txData.IN, txData.OUT, txData.ADJUSTMENT],
          backgroundColor: [
            'rgba(16, 185, 129, 0.65)',  // Emerald for IN
            'rgba(239, 68, 68, 0.65)',   // Red for OUT
            'rgba(245, 158, 11, 0.65)'   // Amber for ADJUSTMENT
          ],
          borderColor: [
            '#10b981',
            '#ef4444',
            '#f59e0b'
          ],
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { family: 'Inter', size: 9 } }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8', font: { family: 'Inter', size: 9 }, stepSize: 1 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

function renderRecentTransactions(txs) {
  const tbody = document.getElementById('recent-tx-body');
  if (!txs || txs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-cell">No transactions recorded yet.</td></tr>';
    return;
  }
  tbody.innerHTML = txs.map(t => `
    <tr>
      <td style="max-width:140px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"
          title="${t.productName}">${t.productName}</td>
      <td>${txBadge(t.transactionType)}</td>
      <td><strong>${t.quantity}</strong></td>
      <td style="color:var(--text-muted); font-size:12px;">${fmtDate(t.createdAt)}</td>
    </tr>
  `).join('');
}

function renderLowStock(products) {
  const tbody = document.getElementById('low-stock-body');
  if (!products || products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-cell">✓ All items are well-stocked!</td></tr>';
    return;
  }
  tbody.innerHTML = products.map(p => `
    <tr>
      <td title="${p.name}" style="max-width:130px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
        ${p.name}
      </td>
      <td style="color:var(--text-muted); font-size:12px;">${p.sku || '—'}</td>
      <td>${stockBadge(p.quantity, p.minStockLevel)}</td>
      <td style="color:var(--text-muted);">${p.minStockLevel ?? '—'}</td>
    </tr>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  loadDashboard();
});

