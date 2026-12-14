/**
 * Adapter: mengubah bentuk response API (snake_case) menjadi
 * bentuk yang dipakai komponen UI (id, kode, nama, t, due, dst).
 *
 * Dengan adapter ini, komponen tampilan tidak perlu diubah total.
 */

const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatDateTime(iso) {
  if (!iso) return "–";

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "–";

  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type) => parts.find((part) => part.type === type)?.value ?? "";

  return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")}`;
}

export function toDateTimeLocal(iso) {
  if (!iso) return "";

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (value) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

export function mapStatusBelajar(value) {
  if (value === "berlangsung") return "berlangsung";
  if (value === "selesai") return "selesai";
  return "belum";
}

export function toUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    nama_lengkap: user.nama_lengkap,
    email: user.email,
    role: user.role,
    nomor_induk: user.nomor_induk,
    bidang_keahlian: user.bidang_keahlian,
    status_akun: user.status_akun,
    raw: user,
  };
}

export function toKelas(kelas) {
  if (!kelas) return null;

  const pendaftaran = kelas.pendaftaran_saya || null;

  return {
    id: kelas.id_kelas,
    kode: kelas.kode_kelas,
    nama: kelas.nama_kelas,
    desk: kelas.deskripsi || "",
    peng: kelas.pengajar?.nama_lengkap || "–",
    pengId: kelas.pengajar?.id ?? null,
    jumlahMurid: Number(kelas.jumlah_murid ?? 0),
    jumlahMateri: Number(kelas.jumlah_materi ?? 0),
    jumlahTugas: Number(kelas.jumlah_tugas ?? 0),
    sudahTerdaftar: Boolean(
      kelas.sudah_terdaftar ?? pendaftaran ?? kelas.mine
    ),
    statusBelajar:
      pendaftaran?.status_belajar || kelas.status_belajar || null,
    status: mapStatusBelajar(
      pendaftaran?.status_belajar || kelas.status_belajar
    ),
    progres: Number(kelas.progres?.persentase ?? 0),
    progresDetail: kelas.progres || null,
    tanggalGabung: pendaftaran?.tanggal_gabung || null,
    raw: kelas,
  };
}

export function toPendaftaran(item) {
  if (!item) return null;

  const kelas = toKelas(item.kelas);

  return {
    ...kelas,
    idPendaftaran: item.id_pendaftaran,
    statusBelajar: item.status_belajar,
    status: mapStatusBelajar(item.status_belajar),
    progres: Number(item.progres?.persentase ?? kelas?.progres ?? 0),
    progresDetail: item.progres || kelas?.progresDetail || null,
    tanggalGabung: item.tanggal_gabung,
  };
}

export function toMateri(materi) {
  if (!materi) return null;

  const jenis = materi.jenis_konten;
  let isi = materi.isi_teks || "";

  if (jenis === "TAUTAN") {
    isi = materi.tautan_file || materi.file_url || "";
  } else if (jenis === "PDF") {
    isi = materi.file_url || materi.tautan_file || "";
  }

  return {
    id: materi.id_materi,
    kelasId: materi.id_kelas,
    t: materi.judul_materi,
    j: jenis,
    v: isi,
    isiTeks: materi.isi_teks || "",
    tautanFile: materi.tautan_file || "",
    fileUrl: materi.file_url || "",
    urutan: Number(materi.nomor_urutan ?? 0),
    selesai: Boolean(materi.selesai),
    raw: materi,
  };
}

export function toTugas(tugas) {
  if (!tugas) return null;

  const submission = tugas.pengumpulan_saya || null;

  return {
    id: tugas.id_tugas,
    kelasId: tugas.id_kelas,
    kelasNama: tugas.kelas?.nama_kelas || "",
    t: tugas.judul_tugas,
    ins: tugas.instruksi || "",
    due: formatDateTime(tugas.tenggat_waktu),
    dueRaw: tugas.tenggat_waktu || null,
    max: Number(tugas.nilai_maksimal ?? 100),
    late: Boolean(tugas.is_lewat_tenggat),
    jumlahPengumpulan: Number(tugas.jumlah_pengumpulan ?? 0),
    sub: Boolean(submission),
    nilai: submission?.nilai ?? null,
    submissionId: submission?.id_pengumpulan ?? null,
    tautan: submission?.file_url || submission?.tautan_file || "",
    fileUrl: submission?.file_url || "",
    waktuKumpul: submission?.waktu_kumpul || null,
    isTerlambat: Boolean(submission?.is_terlambat),
    statusNilai: submission?.status_penilaian || null,
    raw: tugas,
  };
}

export function toMember(item) {
  if (!item) return null;

  const murid = item.murid || {};

  return {
    id: murid.id,
    n: murid.nama_lengkap || "–",
    ni: murid.nomor_induk || "–",
    email: murid.email || "",
    tg: formatDateTime(item.tanggal_gabung),
    statusBelajar: item.status_belajar,
    s: mapStatusBelajar(item.status_belajar),
    idPendaftaran: item.id_pendaftaran,
    submissionId: null,
    k: "Belum",
    w: "–",
    v: null,
    late: false,
    fileUrl: "",
    tautan: "",
    statusNilai: null,
    raw: item,
  };
}

export function toPengumpulan(item) {
  if (!item) return null;

  return {
    id: item.id_pengumpulan,
    tugasId: item.id_tugas,
    muridId: item.id_murid,
    muridNama: item.murid?.nama_lengkap || "",
    muridNomorInduk: item.murid?.nomor_induk || "",
    nilai: item.nilai,
    waktu: item.waktu_kumpul,
    isTerlambat: Boolean(item.is_terlambat),
    fileUrl: item.file_url || "",
    tautan: item.tautan_file || "",
    statusNilai: item.status_penilaian,
    tugas: item.tugas || null,
    raw: item,
  };
}

/**
 * Gabungkan daftar anggota kelas dengan daftar pengumpulan,
 * supaya murid yang belum mengumpulkan tetap tampil.
 */
export function mergeMembersWithSubmissions(members, submissions) {
  const byMurid = new Map(submissions.map((item) => [item.muridId, item]));

  return members.map((member) => {
    const submission = byMurid.get(member.id) || null;

    if (!submission) {
      return { ...member, k: "Belum", w: "–", v: null };
    }

    return {
      ...member,
      submissionId: submission.id,
      k: "Sudah",
      w: formatDateTime(submission.waktu),
      v: submission.nilai,
      late: submission.isTerlambat,
      fileUrl: submission.fileUrl,
      tautan: submission.tautan,
      statusNilai: submission.statusNilai,
      isTerlambat: submission.isTerlambat,
    };
  });
}

export function toTenggat(item) {
  return {
    id: item.id_tugas,
    idKelas: item.id_kelas,
    t: item.judul_tugas,
    kelasNama: item.nama_kelas || "",
    due: formatDateTime(item.tenggat_waktu),
    late: Boolean(item.is_lewat_tenggat),
    sub: false,
  };
}

export function toNilaiTerbaru(item) {
  return {
    id: item.id_tugas,
    t: item.tugas?.judul_tugas || item.judul_tugas || "Tugas",
    kelasNama: item.tugas?.kelas?.nama_kelas || item.nama_kelas || "",
    nilai: item.nilai,
    max: Number(item.tugas?.nilai_maksimal ?? item.nilai_maksimal ?? 100),
    waktu: formatDateTime(item.waktu_kumpul),
  };
}

export function toLanjutMateri(item) {
  if (!item) return null;

  return {
    id: item.id_materi,
    idKelas: item.id_kelas,
    t: item.judul_materi,
    kelasNama: item.nama_kelas || "",
    j: item.jenis_konten,
  };
}

export { BULAN };
