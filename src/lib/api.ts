import {
  DEMO_BOOKINGS as initialDemoBookings,
  DEMO_CUSTOMER,
  DEMO_DASHBOARD,
  DEMO_ERP_CUSTOMERS,
  DEMO_ERP_HOTELS,
  DEMO_ERP_PACKAGES,
  DEMO_HOTEL_RESERVATIONS,
  DEMO_PORTAL_CATALOG,
  DEMO_STAFF_USER,
  createDemoBooking,
  DEMO_MODE,
} from './demoMode';

let authToken = '';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');
const demoBookings = [...initialDemoBookings];
const demoCollections: Record<string, unknown[]> = {
  'crm/customers': [...DEMO_ERP_CUSTOMERS],
  packages: [...DEMO_ERP_PACKAGES],
  hotels: [...DEMO_ERP_HOTELS],
  'hotel-reservations': [...DEMO_HOTEL_RESERVATIONS],
  flights: [],
  'fleet/vehicles': [],
  'fleet/logs': [],
  operations: [],
  'finance/invoices': [],
  'finance/bills': [],
  'finance/transactions': [],
  'hrm/employees': [],
  'hrm/leaves': [],
  'hrm/payroll': [],
  'rbac/roles': [],
  'extensions/visas': [],
  'extensions/documents': [],
  'extensions/suppliers': [],
  'extensions/procurement': [],
  'extensions/commissions': [],
  'extensions/onlineBookings': [],
  'extensions/branches': [],
  'extensions/notifications': [],
  'extensions/foreignDispatches': [],
};

function demoCollectionPath(path: string): string {
  const segments = path.replace(/^\/api\//, '').split('/');
  if (segments[0] === 'extensions' && segments.length > 2) {
    return segments.slice(0, 2).join('/');
  }
  if (segments[0] === 'fleet' && segments.length > 2) {
    return segments.slice(0, 2).join('/');
  }
  return segments[0] === 'api' ? '' : segments.slice(0, Math.min(segments.length, 2)).join('/');
}

async function demoRequest<T>(url: string, method: string, data?: unknown): Promise<T> {
  const path = url.split('?')[0];
  const normalizedMethod = method.toUpperCase();
  let result: unknown;

  if (path === '/api/portal/catalog') {
    result = DEMO_PORTAL_CATALOG;
  } else if (path === '/api/portal/me') {
    result = { user: DEMO_CUSTOMER };
  } else if (path === '/api/portal/bookings' && normalizedMethod === 'GET') {
    result = [...demoBookings];
  } else if (path === '/api/portal/bookings' && normalizedMethod === 'POST') {
    const booking = createDemoBooking((data ?? {}) as Partial<(typeof demoBookings)[number]>);
    demoBookings.unshift(booking);
    result = booking;
  } else if (/^\/api\/portal\/bookings\/[^/]+\/cancel$/.test(path) && normalizedMethod === 'PATCH') {
    const bookingId = path.split('/')[4];
    const index = demoBookings.findIndex((booking) => booking.id === bookingId);
    if (index >= 0) {
      demoBookings[index] = { ...demoBookings[index], status: 'Cancelled' };
      result = demoBookings[index];
    }
  } else if (path === '/api/portal/login' || path === '/api/portal/register') {
    result = { token: 'demo-customer-session', user: DEMO_CUSTOMER };
  } else if (path === '/api/portal/support') {
    result = { ok: true, ticketCode: `DEMO-SUPPORT-${Date.now()}` };
  } else if (path === '/api/dashboard') {
    result = DEMO_DASHBOARD;
  } else if (path === '/api/auth/bootstrap') {
    result = {
      token: 'demo-staff-session',
      user: DEMO_STAFF_USER,
      switcherList: [],
    };
  } else if (path === '/api/auth/me') {
    result = { user: DEMO_STAFF_USER, switcherList: [] };
  } else if (path === '/api/foreign-branch/session') {
    const branch = {
      id: 'demo-branch-dubai',
      code: 'DEMO-DXB',
      name: 'Demo Dubai Branch',
      city: 'Dubai',
      country: 'United Arab Emirates',
      branchType: 'Foreign' as const,
      managerName: 'Demo Branch Lead',
      phone: '+971 00 000 0000',
      staffCount: 1,
      monthlyRevenueUsd: 0,
      status: 'Active' as const,
    };
    result = { token: 'demo-foreign-session', activeBranch: branch, foreignBranches: [branch] };
  } else if (path === '/api/foreign-branch/overview') {
    result = {
      foreignBranches: [],
      customers: [...DEMO_ERP_CUSTOMERS],
      packages: [...DEMO_ERP_PACKAGES],
      dispatches: [],
    };
  } else if (path === '/api/foreign-branch/dispatches' && normalizedMethod === 'POST') {
    result = { created: [] };
  } else if (path.startsWith('/api/foreign-branch/')) {
    result = normalizedMethod === 'GET' ? {} : { ok: true };
  } else {
    const collectionPath = demoCollectionPath(path);
    const collection = demoCollections[collectionPath];
    const isCollectionPath = path === `/api/${collectionPath}`;

    if (normalizedMethod === 'GET') {
      result = collection ? [...collection] : [];
    } else if (normalizedMethod === 'POST') {
      const body = data && typeof data === 'object' ? data as Record<string, unknown> : {};
      const created = { ...body, id: `demo-record-${Date.now()}` };
      if (collection && isCollectionPath) collection.unshift(created);
      result = created;
    } else if (normalizedMethod === 'PATCH' || normalizedMethod === 'PUT') {
      const segments = path.replace(/^\/api\//, '').split('/');
      const id = segments[segments.length - 1];
      const body = data && typeof data === 'object' ? data as Record<string, unknown> : {};
      const existing = collection?.find((item) => (item as { id?: string }).id === id);
      result = existing ? Object.assign(existing, body) : { ...body, id };
    } else if (normalizedMethod === 'DELETE') {
      result = undefined;
    }
  }

  return result as T;
}

export function resolveApiUrl(url: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('//')) return url;
  const path = url.startsWith('/') ? url : `/${url}`;
  if (path !== '/api' && !path.startsWith('/api/')) return url;
  return `${API_BASE_URL}${path}`;
}

export function setAuthToken(token: string): void {
  authToken = token;
}

export function getAuthToken(): string {
  return authToken;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

export async function apiGet<T>(url: string): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'GET');
  const res = await fetch(resolveApiUrl(url), { headers: authHeaders() });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function apiPost<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'POST', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function apiPut<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'PUT', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function apiPatch<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'PATCH', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function apiDelete(url: string): Promise<void> {
  if (DEMO_MODE) return demoRequest<void>(url, 'DELETE');
  const res = await fetch(resolveApiUrl(url), {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatEtb(amountEtb: number): string {
  return `ETB ${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amountEtb))}`;
}

const CUSTOMER_TOKEN_STORAGE_KEY = 'hibir_customer_token';
const CUSTOMER_EMAIL_STORAGE_KEY = 'hibir_remembered_email';

let customerToken = '';

export function setCustomerToken(token: string): void {
  customerToken = token;
}

export function getCustomerToken(): string {
  return customerToken;
}

export function persistCustomerSession(token: string, remember: boolean, email?: string): void {
  customerToken = token;
  try {
    if (remember && token) {
      window.localStorage.setItem(CUSTOMER_TOKEN_STORAGE_KEY, token);
      if (email) {
        window.localStorage.setItem(CUSTOMER_EMAIL_STORAGE_KEY, email.trim().toLowerCase());
      }
    } else {
      window.localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(CUSTOMER_EMAIL_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getStoredCustomerToken(): string {
  try {
    return window.localStorage.getItem(CUSTOMER_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function getRememberedCustomerEmail(): string {
  try {
    return window.localStorage.getItem(CUSTOMER_EMAIL_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function clearCustomerSession(): void {
  customerToken = '';
  try {
    window.localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function customerHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (customerToken) {
    headers.Authorization = `Bearer ${customerToken}`;
  }
  return headers;
}

export async function portalGet<T>(url: string): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'GET');
  const res = await fetch(resolveApiUrl(url), { headers: customerHeaders() });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function portalPost<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'POST', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'POST',
    headers: customerHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function portalPatch<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'PATCH', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'PATCH',
    headers: customerHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

let foreignBranchToken = '';

export function setForeignBranchToken(token: string): void {
  foreignBranchToken = token;
}

export function getForeignBranchToken(): string {
  return foreignBranchToken;
}

function foreignBranchHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (foreignBranchToken) {
    headers.Authorization = `Bearer ${foreignBranchToken}`;
  }
  return headers;
}

export async function foreignGet<T>(url: string): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'GET');
  const res = await fetch(resolveApiUrl(url), { headers: foreignBranchHeaders() });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function foreignPost<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'POST', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'POST',
    headers: foreignBranchHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function foreignPatch<T>(url: string, data: unknown): Promise<T> {
  if (DEMO_MODE) return demoRequest<T>(url, 'PATCH', data);
  const res = await fetch(resolveApiUrl(url), {
    method: 'PATCH',
    headers: foreignBranchHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function readValidatedImageDataUrl(file: File): Promise<string> {
  const allowed = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
  if (!allowed.has(file.type)) {
    throw new Error('Please upload a PNG, JPG, or WebP image.');
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Image size must be 3 MB or smaller.');
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await readValidatedImageDataUrl(file);
  const res = await apiPost<{ url: string }>('/api/uploads/image', { dataUrl });
  return res.url;
}

export async function uploadForeignImageDataUrl(dataUrl: string): Promise<string> {
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,/.test(dataUrl)) {
    throw new Error('Captured photo must be a PNG, JPG, or WebP image.');
  }
  const res = await foreignPost<{ url: string }>('/api/foreign-branch/uploads/image', { dataUrl });
  return res.url;
}

export async function uploadForeignImageFile(file: File): Promise<string> {
  const dataUrl = await readValidatedImageDataUrl(file);
  return uploadForeignImageDataUrl(dataUrl);
}

