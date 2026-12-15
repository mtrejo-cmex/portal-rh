const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    credentials = "include",
    cache = "no-store",
    throwOnError = false,
  } = options;

  const isFormData = body instanceof FormData;
  const finalHeaders = isFormData
    ? headers
    : { ...(body ? { "Content-Type": "application/json" } : {}), ...headers };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: finalHeaders,
    credentials,
    cache,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const err = new Error(errorData.detail || `Error HTTP: ${response.status}`);
    err.status = response.status;
    err.detail = errorData.detail;
    if (throwOnError) throw err;
    return { ok: false, status: response.status, error: err, data: null };
  }

  const data = await response.json().catch(() => null);
  return { ok: true, status: response.status, error: null, data };
}

export const http = {
  get: (endpoint, opts = {}) => request(endpoint, { ...opts, method: "GET" }),
  post: (endpoint, body, opts = {}) =>
    request(endpoint, { ...opts, method: "POST", body }),
  put: (endpoint, body, opts = {}) =>
    request(endpoint, { ...opts, method: "PUT", body }),
  patch: (endpoint, body, opts = {}) =>
    request(endpoint, { ...opts, method: "PATCH", body }),
  delete: (endpoint, opts = {}) =>
    request(endpoint, { ...opts, method: "DELETE" }),
};
