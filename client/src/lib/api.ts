import { getToken } from './auth';
import { BACKEND, toAbsoluteMediaUrl, toSlug } from './config';

function buildUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = `${BACKEND}${path}`;
  if (!params) return url;
  const esc = (s: any) => encodeURIComponent(String(s));
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${esc(k)}=${esc(v as any)}`)
    .join('&');
  return q ? `${url}?${q}` : url;
}

async function fetchJson(path: string, init?: RequestInit, params?: Record<string, string | number | undefined>) {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init && (init as any).headers ? (init as any).headers : {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = buildUrl(path, params);
  const res = await fetch(url, { ...init, headers });
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  // Some endpoints return empty 204 responses
  if (res.status === 204) return null;
  return res.json();
}

export async function getProducts(params?: { page?: number; search?: string; ordering?: string; category?: string; page_size?: number }) {
  return fetchJson('/api/v1/products/', undefined, params as any);
}

export async function getProductBySlug(slug: string) {
  return fetchJson(`/api/v1/products/${encodeURIComponent(slug)}/`);
}

export async function getCategories() {
  return fetchJson('/api/v1/categories/');
}

export async function getProductImages(productId: number) {
  return fetchJson('/api/v1/product-images/', undefined, { product: productId });
}

export async function getCheckouts() {
  return fetchJson('/api/v1/checkouts/');
}

export async function getOrders() {
  return fetchJson('/api/v1/orders/');
}

export async function getPayments() {
  return fetchJson('/api/v1/payments/');
}

export async function getCarts() {
  return fetchJson('/api/v1/carts/');
}

export async function createCart() {
  return fetchJson('/api/v1/carts/', { method: 'POST' });
}

export async function addCartItem(cart: number, product: number, quantity: number, unit_price: number) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/cart-items/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ cart, product_id: product, quantity, unit_price }),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function updateCartItem(id: number, payload: { quantity?: number; unit_price?: number }) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/cart-items/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function deleteCartItem(id: number) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/cart-items/${id}/`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return null;
}

export async function createOrder(payload: { cart: number; shipping_address?: string; phone?: string; notes?: string }) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/orders/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function updateOrder(id: number, payload: { status?: string; shipping_address?: string; phone?: string; notes?: string }) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/orders/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function getOrderByTrackingId(trackingId: string) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/orders/?search=${encodeURIComponent(trackingId)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  const list = Array.isArray(data) ? data : data.results || [];
  return list[0] || null;
}

export async function getAddresses() {
  return fetchJson('/api/v1/addresses/');
}

export async function createAddress(payload: any) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/addresses/`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function updateAddress(id: number, payload: any) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/addresses/${id}/`, {
    method: 'PATCH',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function registerUser(payload: { username: string; email?: string; first_name?: string; last_name?: string; phone?: string; password: string }) {
  const url = `${BACKEND}/api/v1/users/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  // try parse JSON body
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }
  if (!res.ok) {
    // surface validation errors (dict) or message
    throw data || new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return data;
}

export async function requestPasswordReset(email: string) {
  const res = await fetch(`${BACKEND}/api/auth/password-reset/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status} ${res.statusText}`);
  return data;
}

export async function getMe() {
  return fetchJson('/api/v1/users/me/');
}

export async function checkUser(params: { username?: string; email?: string }) {
  const url = buildUrl('/api/v1/users/check/', params as any);
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Categories CRUD
export async function createCategory(payload: { name: string }) {
  const token = getToken();
  const enriched = { ...payload, slug: toSlug(payload.name) };
  const res = await fetch(`${BACKEND}/api/v1/categories/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(enriched),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function updateCategory(id: number, payload: { name?: string }) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/categories/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function deleteCategory(id: number) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/categories/${id}/`, { 
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return null;
}

// Products CRUD (backend)
export async function createProduct(payload: any) {
  const token = getToken();
  const enriched = { ...payload };
  if (enriched.title && !enriched.slug) enriched.slug = toSlug(enriched.title);
  const res = await fetch(`${BACKEND}/api/v1/products/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(enriched),
  });
  const data = await res.json();
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function updateProductApi(idOrSlug: number | string, payload: any) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/products/${idOrSlug}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function deleteProductApi(idOrSlug: number | string) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/products/${idOrSlug}/`, { 
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return null;
}

export async function uploadProductImage(productId: number, file: File, options?: { alt?: string; is_primary?: boolean }) {
  const token = getToken();
  const form = new FormData();
  form.append('product', String(productId));
  form.append('image', file);
  if (options?.alt) form.append('alt', options.alt);
  if (options?.is_primary !== undefined) form.append('is_primary', options.is_primary ? 'true' : 'false');

  const res = await fetch(`${BACKEND}/api/v1/product-images/`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!res.ok) throw data || new Error(`Request failed: ${res.status}`);
  return data;
}

export async function deleteProductImage(imageId: number) {
  const token = getToken();
  const res = await fetch(`${BACKEND}/api/v1/product-images/${imageId}/`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return null;
}

export default {
  BACKEND,
  toAbsoluteMediaUrl,
  getProducts,
  getProductBySlug,
  getCategories,
  getProductImages,
  getCheckouts,
  getOrders,
  getPayments,
  getCarts,
  createCart,
  addCartItem,
  updateCartItem,
  deleteCartItem,
  createOrder,
  updateOrder,
  getOrderByTrackingId,
  getAddresses,
  createAddress,
  updateAddress,
  registerUser,
  getMe,
  checkUser,
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProductApi,
  deleteProductApi,
  uploadProductImage,
  deleteProductImage,
};
