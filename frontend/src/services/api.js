const API_URL = "http://localhost:8000/api";

async function fetchConfig(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Error en la petición a la API");
  }

  // Some delete requests don't return content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  get: (endpoint) => fetchConfig(endpoint, { method: "GET" }),
  post: (endpoint, body) => fetchConfig(endpoint, { method: "POST", body: JSON.stringify(body) }),
  put: (endpoint, body) => fetchConfig(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  patch: (endpoint, body) => fetchConfig(endpoint, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (endpoint) => fetchConfig(endpoint, { method: "DELETE" }),
};
