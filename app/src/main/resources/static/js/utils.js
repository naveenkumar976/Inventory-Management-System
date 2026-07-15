/**
 * utils.js — Shared utilities: toast notifications, formatters, and nav helpers.
 */

// ─── Toast ──────────────────────────────────────────────────────────────────
const toast = (() => {
  let container;

  function getContainer() {
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };

  function show(message, type = 'info', duration = 3800) {
    const c = getContainer();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${icons[type] || '•'}</span><span>${message}</span>`;
    c.appendChild(el);

    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  return {
    success: (m) => show(m, 'success'),
    error:   (m) => show(m, 'error'),
    warning: (m) => show(m, 'warning'),
    info:    (m) => show(m, 'info')
  };
})();

// ─── Formatters ─────────────────────────────────────────────────────────────
function fmtCurrency(val) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2
  }).format(val || 0);
}

function fmtDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function fmtDateShort(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function fmtNumber(n) {
  return new Intl.NumberFormat('en-IN').format(n || 0);
}

// ─── Badge helpers ───────────────────────────────────────────────────────────
function txBadge(type) {
  const map = {
    IN:         '<span class="badge badge-success">↑ IN</span>',
    OUT:        '<span class="badge badge-danger">↓ OUT</span>',
    ADJUSTMENT: '<span class="badge badge-warning">⇄ ADJ</span>'
  };
  return map[type] || `<span class="badge badge-info">${type}</span>`;
}

function stockBadge(qty, min) {
  if (qty === 0)    return '<span class="badge badge-danger">Out of stock</span>';
  if (qty <= min)   return `<span class="badge badge-warning">Low (${qty})</span>`;
  return `<span class="badge badge-success">In stock</span>`;
}

// ─── Animated counter ────────────────────────────────────────────────────────
function animateCount(el, target, duration = 900) {
  if (!el) return;
  const start = performance.now();
  const from = 0;
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.round(from + (target - from) * ease);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── Active nav ──────────────────────────────────────────────────────────────
function setActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-item').forEach(a => {
    a.classList.remove('active');
    const href = a.getAttribute('href') || '';
    const isIndex = href === '/' || href === '/index.html';
    const onIndex = path === '/' || path === '/index.html' || path === '';
    if ((isIndex && onIndex) || (!isIndex && path.includes(href.replace('.html', '').replace('/', '')))) {
      a.classList.add('active');
    }
  });
}

// ─── Loading / empty helpers ─────────────────────────────────────────────────
function showLoading(container) {
  container.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div><span>Loading…</span>
    </div>`;
}

function showEmpty(container, icon = '📭', title = 'Nothing here yet', hint = 'Use the button above to add your first entry.') {
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">${icon}</div>
      <div class="empty-title">${title}</div>
      <div class="empty-hint">${hint}</div>
    </div>`;
}

// ─── Modal helpers ───────────────────────────────────────────────────────────
function openModal(id)  { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

// Close modal when clicking the backdrop
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});
// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});
