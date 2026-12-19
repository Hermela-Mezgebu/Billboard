const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

export const BACKEND_URL = (
  configuredBackendUrl || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const API_BASE_URL = `${BACKEND_URL}/api`;

export function apiUrl(path: string): string {
  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}

export function backendUrl(path: string): string {
  return `${BACKEND_URL}/${path.replace(/^\/+/, "")}`;
}
