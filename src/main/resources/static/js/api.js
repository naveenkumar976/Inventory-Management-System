/**
 * api.js — Centralised Fetch API wrapper for the Inventory Management System.
 * All communication with the Spring Boot REST backend goes through this object.
 */

const BASE = '/api';

const api = {

  // ─── Core request ──────────────────────────────────────────────────────────
  async request(method, path, body = null) {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (body !== null) opts.body = JSON.stringify(body);

    let response;
    try {
      response = await fetch(BASE + path, opts);
    } catch (e) {
      throw new Error('Cannot reach server. Is Spring Boot running on port 8080?');
    }

    if (response.status === 204) return null;

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      // Collect all validation-error messages or fall back to a generic error
      const msgs = Object.values(data).filter(Boolean);
      throw new Error(msgs.join(' | ') || `HTTP ${response.status}`);
    }
    return data;
  },

  get:    (path)        => api.request('GET',    path),
  post:   (path, body)  => api.request('POST',   path, body),
  put:    (path, body)  => api.request('PUT',    path, body),
  delete: (path)        => api.request('DELETE', path),

  // ─── Categories ────────────────────────────────────────────────────────────
  categories: {
    getAll:   ()         => api.get('/categories'),
    getById:  (id)       => api.get(`/categories/${id}`),
    create:   (data)     => api.post('/categories', data),
    update:   (id, data) => api.put(`/categories/${id}`, data),
    delete:   (id)       => api.delete(`/categories/${id}`)
  },

  // ─── Suppliers ─────────────────────────────────────────────────────────────
  suppliers: {
    getAll:   ()         => api.get('/suppliers'),
    getById:  (id)       => api.get(`/suppliers/${id}`),
    create:   (data)     => api.post('/suppliers', data),
    update:   (id, data) => api.put(`/suppliers/${id}`, data),
    delete:   (id)       => api.delete(`/suppliers/${id}`)
  },

  // ─── Products ──────────────────────────────────────────────────────────────
  products: {
    getAll:       ()          => api.get('/products'),
    getById:      (id)        => api.get(`/products/${id}`),
    getByCategory:(catId)     => api.get(`/products/category/${catId}`),
    getBySupplier:(supId)     => api.get(`/products/supplier/${supId}`),
    getLowStock:  ()          => api.get('/products/low-stock'),
    search:       (q)         => api.get(`/products/search?q=${encodeURIComponent(q)}`),
    create:       (data)      => api.post('/products', data),
    update:       (id, data)  => api.put(`/products/${id}`, data),
    delete:       (id)        => api.delete(`/products/${id}`)
  },

  // ─── Transactions ──────────────────────────────────────────────────────────
  transactions: {
    getAll:       ()          => api.get('/transactions'),
    getByProduct: (productId) => api.get(`/transactions/product/${productId}`),
    create:       (data)      => api.post('/transactions', data)
  },

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  dashboard: {
    getStats: () => api.get('/dashboard/stats')
  }
};
