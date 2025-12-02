/**
 * Central API service for Harmoniq frontend
 * Note: Auth tokens are stored in httpOnly cookies by backend
 * Frontend should use 'credentials: include' to send cookies
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const getHeaders = (isJson = true) => {
  const headers = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  return headers;
};

const safeFetch = async (url, options = {}) => {
  try {
    // Include credentials for cookies and attach CSRF token for unsafe methods
    const finalOptions = { ...options, credentials: 'include' };
    const method = (finalOptions.method || 'GET').toUpperCase();
    if (typeof window !== 'undefined' && method !== 'GET' && method !== 'HEAD') {
      // Read CSRF token from cookie and attach header
      const match = document.cookie.match(new RegExp('(^|; )' + 'csrftoken' + '=([^;]+)'));
      const csrf = match ? decodeURIComponent(match[2]) : null;
      if (csrf) {
        finalOptions.headers = {
          ...(finalOptions.headers || {}),
          'X-CSRFToken': csrf,
        };
      }
    }
    return await fetch(url, finalOptions);
  } catch (e) {
    const err = new Error('Network error: ' + (e && e.message ? e.message : 'Failed to fetch'));
    err.original = e;
    throw err;
  }
};

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  let data = null;
  try {
    if (contentType.includes('application/json')) data = await response.json();
    else data = await response.text();
  } catch (e) {
    data = await response.text().catch(() => null);
  }

  if (!response.ok) {
    // Extract user-friendly error message
    let detail = 'API error';
    if (data && typeof data === 'object') {
      // Try common error message fields
      detail = data.error || data.detail || data.message || JSON.stringify(data);
    } else if (data) {
      detail = data;
    }
    const err = new Error(detail);
    err.status = response.status;
    err.body = data;
    throw err;
  }

  return data;
};

export const authAPI = {
  register: async (email, password, name) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/register/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ email, password, name }),
    });
    return handleResponse(resp);
  },
  login: async (email, password) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/token/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(resp);
  },
  getCurrentUser: async () => {
    const resp = await safeFetch(`${API_BASE_URL}/api/users/me/`, {
      method: 'GET',
      headers: getHeaders(true),
    });
    return handleResponse(resp);
  },
  updateProfileImage: async (file) => {
    const formData = new FormData();
    formData.append('profile_image', file);
    const resp = await safeFetch(`${API_BASE_URL}/api/users/me/`, {
      method: 'PUT',
      body: formData,
      // Note: Don't set Content-Type header, let browser set it with boundary
    });
    return handleResponse(resp);
  },
  removeProfileImage: async () => {
    const resp = await safeFetch(`${API_BASE_URL}/api/users/me/`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify({ profile_image: null }),
    });
    return handleResponse(resp);
  },
  searchByEmail: async (email) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/users/?search=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: getHeaders(true),
    });
    const data = await handleResponse(resp);
    if (data.results) return data.results;
    return Array.isArray(data) ? data : [];
  }
};

export const trackAPI = {
  createTrack: async (formData) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/tracks/`, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type for FormData
    });
    return handleResponse(resp);
  },
  getUserTracks: async () => {
    const resp = await safeFetch(`${API_BASE_URL}/api/tracks/`, {
      method: 'GET',
      headers: getHeaders(true),
    });
    const data = await handleResponse(resp);
    if (data.results) return data.results;
    return Array.isArray(data) ? data : [];
  },
  getTrack: async (id) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/tracks/${id}/`, { 
      method: 'GET', 
      headers: getHeaders(true) 
    });
    return handleResponse(resp);
  },
  deleteTrack: async (id) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/tracks/${id}/`, { 
      method: 'DELETE', 
      headers: getHeaders(true) 
    });
    if (!resp.ok) {
      const error = await resp.json();
      throw new Error(error.message || error.detail || 'Failed to delete track');
    }
    return { success: true };
  }
  ,
  addStreams: async (id, count, platform = 'manual') => {
    const resp = await safeFetch(`${API_BASE_URL}/api/tracks/${id}/add_streams_and_distribute/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ add_streams: parseInt(count, 10), platform }),
    });
    return handleResponse(resp);
  }
};

export const splitAPI = {
  createSplit: async (trackId, splitData) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/splits/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ track: trackId, ...splitData }),
    });
    return handleResponse(resp);
  }
};

export const walletAPI = {
  getMyWallet: async () => {
    let resp = await safeFetch(`${API_BASE_URL}/api/wallets/me/`, { 
      method: 'GET', 
      headers: getHeaders(true) 
    });
    if (resp.ok) return handleResponse(resp);
    if (resp.status === 404) {
      resp = await safeFetch(`${API_BASE_URL}/api/wallets/`, { 
        method: 'GET', 
        headers: getHeaders(true) 
      });
      const data = await handleResponse(resp);
      if (Array.isArray(data) && data.length > 0) return data[0];
      const err = new Error('Wallet not found'); 
      err.status = 404; 
      throw err;
    }
    return handleResponse(resp);
  }
  ,
  withdraw: async (walletId, amount) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/wallets/${walletId}/withdraw/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ amount }),
    });
    return handleResponse(resp);
  }
};

export const payoutAPI = {
  getMyPayouts: async () => {
    const resp = await safeFetch(`${API_BASE_URL}/api/payouts/`, { 
      method: 'GET', 
      headers: getHeaders(true) 
    });
    return handleResponse(resp);
  },
  createPayout: async (data) => {
    const resp = await safeFetch(`${API_BASE_URL}/api/payouts/`, { 
      method: 'POST', 
      headers: getHeaders(true), 
      body: JSON.stringify(data) 
    });
    return handleResponse(resp);
  }
};

export default {
  authAPI, trackAPI, splitAPI, walletAPI, payoutAPI
};
