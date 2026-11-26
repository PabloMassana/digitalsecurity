import { Session } from "./session.js";

export const API_ORIGIN = "http://localhost:5001";

export async function api(path, { method = "GET", body, auth = false } = {}) {
  const token = auth ? Session.get()?.token : null;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_ORIGIN}/api${path}`, { method, headers, body });
  } catch {
    throw new Error("No se pudo conectar con el videoclub. Intenta de nuevo.");
  }

  if (response.status === 204) return;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (auth && response.status === 401 && Session.get()?.token === token) Session.clear();
    const message = data.details?.length ? data.details.join(" ") : data.error;
    const error = new Error(message || `Error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}
