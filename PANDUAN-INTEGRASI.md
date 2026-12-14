# Panduan Integrasi Frontend (FELMS) dengan Backend LMS

Dokumen ini menjelaskan lapisan API yang sudah dibuat di frontend, cara menjalankannya,
dan cara menyambungkan layar-layar di `src/App.jsx` ke backend Laravel di
`C:\laragon\www\lms-backend`.

---

## 1. Ringkasan yang sudah dikerjakan

### Backend (`lms-backend`)

| Perubahan | Keterangan |
|---|---|
| `GET /api/v1/kelas-katalog` | Katalog semua kelas untuk murid, lengkap dengan flag `sudah_terdaftar` dan `kode_kelas`. |
| Tabel `progres_materi` | Menyimpan materi yang sudah ditandai selesai per murid. |
| `PATCH /api/v1/materi/{materi}/selesai` | Menandai / membatalkan selesai materi (`{ "selesai": true }`). |
| `GET /api/v1/dashboard/murid` | Ringkasan kelas, tugas, nilai terbaru, tenggat terdekat, dan progres materi. |
| `GET /api/v1/dashboard/pengajar` | Ringkasan kelas, murid, pengumpulan yang perlu dinilai, dan daftar pengumpulan terbaru. |
| Submit tugas via tautan | `POST /tugas/{id}/kumpulkan` sekarang menerima `tautan_file` (URL) **atau** `file` (multipart). |
| Format detail kelas | `GET /kelas/{id}` sekarang memakai formatter yang sama dengan endpoint materi/tugas. |
| Ganti password | Validasi `current_password` diperbaiki agar bekerja dengan token Sanctum. |

### Frontend (`felms`)

| File | Fungsi |
|---|---|
| `src/service/index.js` | HTTP client + semua fungsi endpoint (auth, kelas, materi, tugas, pendaftaran, dashboard). |
| `src/service/adapters.js` | Mengubah response API (`snake_case`) menjadi bentuk yang dipakai komponen UI (`id`, `nama`, `t`, `due`, dll). |
| `src/App.jsx` | Layar auth, dashboard, kelas, materi, tugas, penilaian, profil, dan modal CRUD sudah memanggil API. |
| `.env.local` | Menyimpan `VITE_API_BASE_URL`. |
| `.env.example` | Contoh konfigurasi. |

---

## 2. Cara menjalankan

### Backend

```powershell
cd C:\laragon\www\lms-backend

# Wajib sekali setelah pull perubahan ini
php artisan migrate

# Jalankan API
php artisan serve
# API tersedia di http://127.0.0.1:8000/api/v1
```

Jika memakai virtual host Laragon, base URL bisa menjadi
`http://lms-backend.test/api/v1`.

Untuk file PDF/berkas yang diunggah:

```powershell
php artisan storage:link
```

### Frontend

```powershell
cd C:\laragon\www\felms
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

### Konfigurasi API

File `.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Ganti nilainya jika backend berjalan di host/port lain, lalu restart `npm run dev`.

CORS backend sudah mengizinkan `*`, termasuk header `Authorization`, sehingga
frontend bisa langsung memanggil API tanpa proxy.

### Akun uji

| Peran | Email | Password |
|---|---|---|
| Murid | `dimasmurid@gmail.com` | `Password456` |
| Pengajar | `budipengajard@gmail.com` | `budi1234` |
| Admin | `lolease941@gmail.com` | `lmstugas21@` |

> Login dibatasi 5 percobaan gagal. Jika terkena 429, jalankan
> `php artisan cache:clear` di backend.

---

## 3. Struktur lapisan API frontend

### `src/service/index.js`

Berisi:

- `BASE_URL` dari `VITE_API_BASE_URL`.
- Penyimpanan token di `localStorage` (`lms_access_token`, `lms_user`).
- `request()` yang otomatis:
  - mengirim `Accept: application/json`,
  - menambahkan `Authorization: Bearer <token>`,
  - mendukung `FormData` untuk upload,
  - melempar `ApiError` berisi `status`, `message`, dan `errors`,
  - menghapus sesi dan memicu event `lms:unauthorized` saat menerima 401.
- Kumpulan endpoint:

```js
authApi.login(email, password)
authApi.register(payload)
authApi.forgotPassword(email)
authApi.me()
authApi.updateProfile(payload)
authApi.logout()

kelasApi.list(query)
kelasApi.katalog(query)
kelasApi.detail(id)
kelasApi.create(payload)
kelasApi.update(id, payload)
kelasApi.destroy(id)
kelasApi.members(id, query)
kelasApi.removeMember(id, idMurid)

pendaftaranApi.kelasSaya(query)
pendaftaranApi.gabung(kodeKelas)
pendaftaranApi.updateStatusBelajar(idKelas, status)
pendaftaranApi.keluar(idKelas)

materiApi.list(idKelas, query)
materiApi.detail(id)
materiApi.create(idKelas, payload)   // payload boleh berisi File
materiApi.update(id, payload)        // payload boleh berisi File
materiApi.destroy(id)
materiApi.setSelesai(id, true|false)

tugasApi.list(idKelas, query)
tugasApi.detail(id)
tugasApi.create(idKelas, payload)
tugasApi.update(id, payload)
tugasApi.destroy(id)
tugasApi.submit(id, { file })        // upload berkas
tugasApi.submit(id, { tautan_file }) // kirim tautan
tugasApi.pengumpulan(id, query)
tugasApi.nilai(idPengumpulan, nilai)

dashboardApi.murid()
dashboardApi.pengajar()
```

### `src/service/adapters.js`

Mengubah response API menjadi model UI. Contoh:

```js
import { toKelas, toMateri, toTugas } from "./service/adapters.js";

const kelasUI = toKelas(data);   // { id, kode, nama, peng, progres, status, ... }
const materiUI = toMateri(data); // { id, t, j, v, selesai, fileUrl, ... }
const tugasUI = toTugas(data);   // { id, t, due, max, sub, nilai, tautan, ... }
```

Fungsi yang tersedia:

`toUser`, `toKelas`, `toPendaftaran`, `toMateri`, `toTugas`, `toMember`,
`toPengumpulan`, `toTenggat`, `toNilaiTerbaru`, `toLanjutMateri`,
`mergeMembersWithSubmissions`, `formatDateTime`, `toDateTimeLocal`,
`fromDateTimeLocal`, `mapStatusBelajar`.

---

## 4. Cara memakai service di komponen lain

### Login dan simpan sesi

```js
import { authApi, setSession } from "./service/index.js";
import { toUser } from "./service/adapters.js";

const { data } = await authApi.login(email, password);
const user = toUser(data.user);
setSession(data.access_token, user);
```

### Ambil kelas dan detail kelas

```js
import { kelasApi, materiApi, tugasApi } from "./service/index.js";
import { toKelas, toMateri, toTugas } from "./service/adapters.js";

const { data } = await kelasApi.detail(idKelas);
const kelas = toKelas(data);

const materi = (await materiApi.list(idKelas)).data.map(toMateri);
const tugas = (await tugasApi.list(idKelas)).data.map(toTugas);
```

### Upload materi PDF

```js
await materiApi.create(idKelas, {
  judul_materi: "Modul 1",
  jenis_konten: "PDF",
  file: fileDariInput, // File object
});
```

### Kirim tugas berupa tautan

```js
await tugasApi.submit(idTugas, {
  tautan_file: "https://drive.google.com/...",
});
```

### Kirim tugas berupa berkas (opsional)

```js
await tugasApi.submit(idTugas, { file: fileDariInput });
```

### Tangani error

```js
import { ApiError } from "./service/index.js";

try {
  await authApi.login(email, password);
} catch (e) {
  if (e instanceof ApiError) {
    console.log(e.status);  // 401, 422, 429, 500, ...
    console.log(e.message); // pesan utama
    console.log(e.errors);  // error validasi per field (422)
  }
}
```

Jika token kedaluwarsa/tidak valid, service otomatis menghapus sesi dan
mengirim event `lms:unauthorized`; `App.jsx` akan mengarahkan kembali ke
halaman masuk.

---

## 5. Peta layar ke endpoint

| Layar / aksi | Endpoint |
|---|---|
| Login | `POST /auth/login` |
| Daftar | `POST /auth/register` |
| Lupa password | `POST /auth/forgot-password` |
| Cek sesi saat buka aplikasi | `GET /auth/me` |
| Logout | `POST /auth/logout` |
| Profil / ganti password | `PUT /auth/profile` |
| Dashboard murid | `GET /dashboard/murid`, `GET /pendaftaran-kelas` |
| Dashboard pengajar | `GET /dashboard/pengajar`, `GET /kelas` |
| Katalog kelas murid | `GET /kelas-katalog` |
| Daftar ke kelas | `POST /pendaftaran-kelas/gabung` |
| Kelas saya (murid) | `GET /pendaftaran-kelas` |
| Detail kelas | `GET /kelas/{id}`, `GET /kelas/{id}/materi`, `GET /kelas/{id}/tugas` |
| Baca materi | `GET /kelas/{id}/materi`, `GET /materi/{id}` |
| Tandai materi selesai | `PATCH /materi/{id}/selesai` |
| Kerjakan tugas | `GET /tugas/{id}`, `POST /tugas/{id}/kumpulkan` |
| Buat/ubah kelas | `POST /kelas`, `PUT /kelas/{id}` |
| Hapus kelas | `DELETE /kelas/{id}` |
| Anggota kelas | `GET /kelas/{id}/members` |
| Tambah/ubah/hapus materi | `POST /kelas/{id}/materi`, `PUT /materi/{id}`, `DELETE /materi/{id}` |
| Tambah/ubah/hapus tugas | `POST /kelas/{id}/tugas`, `PUT /tugas/{id}`, `DELETE /tugas/{id}` |
| Daftar pengumpulan | `GET /tugas/{id}/pengumpulan` |
| Beri nilai | `PATCH /pengumpulan-tugas/{id}/nilai` |
| Pengumpulan saya (murid) | `GET /tugas/{id}/pengumpulan-saya` |

---

## 6. Keputusan mismatch A–H yang sudah diterapkan

| Kode | Keputusan | Implementasi |
|---|---|---|
| A | Opsi 2: katalog tersedia | Backend menambah `GET /kelas-katalog`; murid melihat semua kelas dan bisa mendaftar memakai `kode_kelas` dari katalog. |
| B | Opsi 2: progres materi persisten | Tabel `progres_materi` + endpoint `PATCH /materi/{id}/selesai`; persentase muncul di kelas dan dashboard. |
| C | Ikut saran: endpoint dashboard | `GET /dashboard/murid` dan `GET /dashboard/pengajar`. |
| D | Ubah backend menerima tautan | Submit tugas menerima `tautan_file`; pengumpulan berbentuk file tetap didukung. |
| E | Ikut saran: PDF jadi upload | Modal materi memakai `<input type="file">` untuk PDF, tautan tetap untuk jenis TAUTAN, dan textarea untuk TEKS. |
| F | Ikut saran: kode kelas otomatis | Form kelas tidak lagi meminta kode; kode dibuat server dan ditampilkan setelah kelas dibuat. |
| G | Ikut saran: detail kelas konsisten | `GET /kelas/{id}` memakai formatter yang sama; frontend juga memakai endpoint materi/tugas khusus. |
| H | Register disamakan dengan UI | Form register meminta `nama_lengkap`, `nomor_induk`/`bidang_keahlian`, dan konfirmasi password; payload langsung dikirim ke `POST /auth/register`. |

---

## 7. Catatan penting

1. **Reset password**: backend memakai `MAIL_MAILER=log`, jadi tautan reset
   tertulis di `C:\laragon\www\lms-backend\storage\logs\laravel.log`. Halaman
   reset di frontend saat ini hanya mengirim permintaan tautan.
2. **Token Sanctum tidak kedaluwarsa** (`sanctum.expiration=null`). Logout akan
   menghapus token yang sedang dipakai.
3. **Admin** belum punya tampilan khusus di frontend. Jika login sebagai admin,
   aplikasi mengarah ke dashboard pengajar; pengelolaan user masih lewat API
   `/admin/users`.
4. **Pengumpulan tugas**: UI memakai tautan. Jika ingin upload berkas, backend
   sudah siap; tinggal ganti pemanggilan menjadi `tugasApi.submit(id, { file })`.
5. **Materi PDF**: backend hanya menerima file PDF untuk `jenis_konten=PDF`.
   Untuk tautan gunakan `jenis_konten=TAUTAN`, untuk teks gunakan `TEKS`.
6. **Nomor urut materi**: tombol naik/turun mengirim ulang `nomor_urutan` untuk
   semua materi di kelas. Backend mengizinkan nomor urut duplikat, jadi urutan
   tidak dijamin unik di database.
7. **Format tanggal**: backend menyimpan UTC; adapter menampilkan waktu
   `Asia/Jakarta`. Saat guru memilih tenggat lewat `datetime-local`, frontend
   mengubahnya menjadi ISO UTC sebelum dikirim.
8. **Seeder**: `DatabaseSeeder` bawaan bermasalah. Untuk admin gunakan
   `php artisan db:seed --class=AdminSeeder`.

---

## 8. Checklist pengujian manual

### Murid

- [ ] Login `dimasmurid@gmail.com` / `Password456`.
- [ ] Dashboard menampilkan jumlah kelas, tugas belum dikumpulkan, tenggat, dan nilai.
- [ ] Buka **Kelas Saya** → pilih kelas → materi muncul.
- [ ] Buka materi Teks/PDF/Tautan, lalu **Tandai selesai**; progres bertambah.
- [ ] Buka tugas → isi tautan `https://...` → **Kumpulkan tugas**.
- [ ] **Katalog** → cari kelas → **Daftar ke kelas** → kelas muncul di **Kelas Saya**.
- [ ] **Profil** → ubah nama/nomor induk → simpan.
- [ ] **Profil** → ganti password (lama, baru, konfirmasi) → login ulang dengan password baru.
- [ ] Logout.

### Pengajar

- [ ] Login `budipengajard@gmail.com` / `budi1234`.
- [ ] Dashboard menampilkan total kelas, murid, perlu dinilai, belum mengumpulkan.
- [ ] **Buat kelas** tanpa mengisi kode → kode muncul di toast.
- [ ] Ubah kelas (nama/deskripsi).
- [ ] Tambah materi Teks, PDF (upload), dan Tautan.
- [ ] Ubah/naik-turunkan materi, hapus materi.
- [ ] Buat tugas (judul, instruksi, tenggat, nilai maksimal), ubah, hapus.
- [ ] Buka tugas → daftar murid + status pengumpulan.
- [ ] Buka tautan pekerjaan murid, isi nilai, simpan.
- [ ] Logout.

---

## 9. Jika ingin memakai proxy Vite (opsional)

Cara saat ini memakai URL absolut lewat `.env.local`, jadi proxy tidak wajib.
Jika ingin menghindari CORS sepenuhnya di lingkungan lokal:

`vite.config.js`

```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
```

`.env.local`

```env
VITE_API_BASE_URL=/api/v1
```

Dengan begitu frontend memanggil `http://localhost:5173/api/v1/...` dan Vite
meneruskannya ke backend.
