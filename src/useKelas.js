import { useCallback, useEffect, useState } from "react";
import { apiGet } from "./api";

const toKelas = (item) => ({
  id: item.id_kelas,
  kode: item.kode_kelas,
  nama: item.nama_kelas,
  pengajar: item.pengajar?.nama_lengkap ?? "Pengajar",
  deskripsi: item.deskripsi || "Tidak ada deskripsi.",
  terdaftar: Boolean(item.is_joined), // field ini harus dikirim Laravel
});

export function useKelas(search) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const keyword = search.trim();
    setLoading(true);
    setError("");

    // Debounce hanya saat mengetik; muatan awal langsung jalan
    const timer = setTimeout(async () => {
      try {
        const json = await apiGet("/kelas", {
          params: { search: keyword },
          signal: controller.signal,
        });
        setData((json.data ?? []).map(toKelas));
      } catch (err) {
        if (controller.signal.aborted) return;
        setData([]);
        setError(
          err.status === 401
            ? "Sesi berakhir. Silakan login kembali."
            : err instanceof TypeError
              ? "Tidak bisa terhubung ke server."
              : err.message
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, keyword ? 300 : 0);

    // Batalkan request lama supaya hasilnya tidak menimpa yang baru
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, attempt]);

  return { data, loading, error, retry };
}