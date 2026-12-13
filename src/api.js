// Set di .env, contoh: VITE_API_URL=http://127.0.0.1:8000/api/v1
const BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiGet(path, { params = {}, signal } = {}) {
  if (!BASE_URL) throw new Error("VITE_API_URL belum diatur.");

  const url = new URL(BASE_URL + path, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  const token = localStorage.getItem("token");
  const res = await fetch(url, {
    signal,
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });

  // Respons error server kadang berupa HTML, bukan JSON
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(json?.message || `Permintaan gagal (${res.status}).`, res.status);
  }
  if (!json) {
    throw new ApiError("Respons server tidak valid.", res.status);
  }
  return json;
}