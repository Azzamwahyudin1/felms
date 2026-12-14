/**
 * API client LMS.
 *
 * Semua komunikasi ke backend Laravel lewat file ini.
 * Base URL diambil dari VITE_API_BASE_URL (lihat .env.local).
 * Default: http://127.0.0.1:8000/api/v1
 */

const BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1"
).replace(/\/+$/, "");

const TOKEN_KEY = "lms_access_token";
const USER_KEY = "lms_user";

export class ApiError extends Error {
  constructor(status, message, errors = null, payload = null) {
    super(message || "Terjadi kesalahan pada server.");
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.payload = payload;
  }
}

/* ---------------- Session ---------------- */

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* storage bisa diblokir browser; abaikan */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* abaikan */
  }
}

/* ---------------- Core request ---------------- */

function buildUrl(path, query) {
  const url = new URL(
    BASE_URL.startsWith("http")
      ? BASE_URL + path
      : window.location.origin + BASE_URL + path
  );

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.toString();
}

/**
 * @returns {Promise<{data:any, meta:any, message:string}>}
 */
export async function request(
  path,
  { method = "GET", body, query, auth = true, form = false } = {}
) {
  const headers = { Accept: "application/json" };
  const token = getToken();

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload;

  if (form) {
    payload = body; // FormData: biarkan browser mengatur Content-Type + boundary
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: payload,
    });
  } catch {
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke server API. Pastikan backend berjalan."
    );
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearSession();
      window.dispatchEvent(new CustomEvent("lms:unauthorized"));
    }

    throw new ApiError(
      response.status,
      json?.message || `Permintaan gagal (HTTP ${response.status}).`,
      json?.errors || null,
      json
    );
  }

  return {
    data: json?.data ?? null,
    meta: json?.meta ?? null,
    message: json?.message ?? "",
  };
}

function toFormData(payload) {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(key, value);
  });

  return formData;
}

/* ---------------- Auth ---------------- */

export const authApi = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
    }),

  register: (payload) =>
    request("/auth/register", { method: "POST", auth: false, body: payload }),

  forgotPassword: (email) =>
    request("/auth/forgot-password", {
      method: "POST",
      auth: false,
      body: { email },
    }),

  resetPassword: (payload) =>
    request("/auth/reset-password", {
      method: "POST",
      auth: false,
      body: payload,
    }),

  me: () => request("/auth/me"),

  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: payload }),

  logout: () => request("/auth/logout", { method: "POST" }),
};

/* ---------------- Kelas ---------------- */

export const kelasApi = {
  list: (query) => request("/kelas", { query }),

  katalog: (query) => request("/kelas-katalog", { query }),

  detail: (id) => request(`/kelas/${id}`),

  create: (payload) => request("/kelas", { method: "POST", body: payload }),

  update: (id, payload) =>
    request(`/kelas/${id}`, { method: "PUT", body: payload }),

  destroy: (id) => request(`/kelas/${id}`, { method: "DELETE" }),

  regenerateKode: (id) =>
    request(`/kelas/${id}/regenerate-kode`, { method: "PATCH" }),

  members: (id, query) => request(`/kelas/${id}/members`, { query }),

  removeMember: (id, idMurid) =>
    request(`/kelas/${id}/members/${idMurid}`, { method: "DELETE" }),
};

/* ---------------- Pendaftaran kelas (murid) ---------------- */

export const pendaftaranApi = {
  kelasSaya: (query) => request("/pendaftaran-kelas", { query }),

  gabung: (kodeKelas) =>
    request("/pendaftaran-kelas/gabung", {
      method: "POST",
      body: { kode_kelas: kodeKelas },
    }),

  updateStatusBelajar: (idKelas, statusBelajar) =>
    request(`/pendaftaran-kelas/${idKelas}/status-belajar`, {
      method: "PATCH",
      body: { status_belajar: statusBelajar },
    }),

  keluar: (idKelas) =>
    request(`/pendaftaran-kelas/${idKelas}/keluar`, { method: "DELETE" }),
};

/* ---------------- Materi ---------------- */

export const materiApi = {
  list: (idKelas, query) => request(`/kelas/${idKelas}/materi`, { query }),

  detail: (id) => request(`/materi/${id}`),

  create: (idKelas, payload) =>
    request(`/kelas/${idKelas}/materi`, {
      method: "POST",
      form: true,
      body: toFormData(payload),
    }),

  update: (id, payload) =>
    request(`/materi/${id}`, {
      method: "POST",
      form: true,
      body: toFormData({ ...payload, _method: "PUT" }),
    }),

  destroy: (id) => request(`/materi/${id}`, { method: "DELETE" }),

  setSelesai: (id, selesai) =>
    request(`/materi/${id}/selesai`, {
      method: "PATCH",
      body: { selesai: !!selesai },
    }),
};

/* ---------------- Tugas ---------------- */

export const tugasApi = {
  list: (idKelas, query) => request(`/kelas/${idKelas}/tugas`, { query }),

  detail: (id) => request(`/tugas/${id}`),

  create: (idKelas, payload) =>
    request(`/kelas/${idKelas}/tugas`, { method: "POST", body: payload }),

  update: (id, payload) =>
    request(`/tugas/${id}`, { method: "PUT", body: payload }),

  destroy: (id) => request(`/tugas/${id}`, { method: "DELETE" }),

  submit: (id, { file, tautan_file }) => {
    if (file) {
      return request(`/tugas/${id}/kumpulkan`, {
        method: "POST",
        form: true,
        body: toFormData({ file }),
      });
    }

    return request(`/tugas/${id}/kumpulkan`, {
      method: "POST",
      body: { tautan_file },
    });
  },

  mySubmission: (id) => request(`/tugas/${id}/pengumpulan-saya`),

  pengumpulan: (id, query) =>
    request(`/tugas/${id}/pengumpulan`, { query }),

  nilai: (idPengumpulan, nilai) =>
    request(`/pengumpulan-tugas/${idPengumpulan}/nilai`, {
      method: "PATCH",
      body: { nilai },
    }),
};

/* ---------------- Dashboard ---------------- */

export const dashboardApi = {
  murid: () => request("/dashboard/murid"),
  pengajar: () => request("/dashboard/pengajar"),
};
