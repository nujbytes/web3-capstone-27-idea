const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiFetch = async (endpoint, options = {}) => {
  const activeProfileId = localStorage.getItem('activeProfileId');
  const headers = {
    'Content-Type': 'application/json',
    ...(activeProfileId ? { 'x-profile-id': activeProfileId } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
};
