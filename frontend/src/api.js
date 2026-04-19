function normalizeBaseUrl(url) {
  return url.replace(/\/+$/, '');
}

function resolveBaseUrl() {
  const configuredUrl = process.env.REACT_APP_API_URL?.trim();
  if (configuredUrl) {
    return normalizeBaseUrl(configuredUrl);
  }

  if (typeof window === 'undefined') {
    return '';
  }
  return '';
}

export const BASE_URL = resolveBaseUrl();

function toReadableError(error, fallback) {
  if (error instanceof Error && error.message === 'Failed to fetch') {
    return BASE_URL
      ? `Could not reach the backend at ${BASE_URL}. Check that the API is running and reachable.`
      : 'Could not reach the backend. If you are running locally, start the FastAPI server on port 8000. If this is deployed, configure REACT_APP_API_URL or a same-origin API proxy.';
  }
  return error instanceof Error ? error.message : fallback;
}

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    if (response.status === 401) {
       localStorage.removeItem('token');
       window.location.href = '/login';
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: response.statusText }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  } catch (error) {
    throw new Error(toReadableError(error, 'Request failed'));
  }
}

export const login = (email, password) => {
  const formData = new FormData();
  formData.append('username', email);
  formData.append('password', password);
  return fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: formData,
  }).then(res => {
     if (!res.ok) throw new Error('Invalid credentials');
     return res.json();
  });
};

export const signup = (payload) => apiFetch('/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

export const getProfile = () => apiFetch('/user/profile');
export const updateProfile = (payload) =>
  apiFetch('/user/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const getDashboard = () => apiFetch('/dashboard/summary');
export const getDocuments = () => apiFetch('/documents');
export const getTransactions = () => apiFetch('/finance/transactions');
export const getFinanceSummary = () => apiFetch('/finance/summary');
export const getInvoices = () => apiFetch('/invoices');
export const getAuditEvents = () => apiFetch('/audit/events');
export const getProofs = () => apiFetch('/audit/proofs');
export const getInsights = () => apiFetch('/finance/insights');
export const getPlanning = () => apiFetch('/finance/planning');
export const askCfo = (question) =>
  apiFetch('/cfo/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch('/documents/upload', {
    method: 'POST',
    body: formData,
  });
}

export const deleteDocument = (id) => apiFetch(`/documents/${id}`, { method: 'DELETE' });

export const createInvoice = (payload) =>
  apiFetch('/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const updateInvoiceStatus = (invoiceId, status) =>
  apiFetch(`/invoices/${invoiceId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

export async function verifyDocument(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiFetch('/verification/document', {
    method: 'POST',
    body: formData,
  });
}

export const verifyByHash = (documentHash) =>
  apiFetch('/verification/hash', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ document_hash: documentHash }),
  });

export const verifyChain = () => apiFetch('/verification/chain');
