import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function AdminMpls() {
  const [cacheDataMpls, setCacheDataMpls] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSet, setSelectedSet] = useState(new Set());
  const [rowStatusMap, setRowStatusMap] = useState({});

  const refreshDataServer = useCallback(async () => {
    setLoading(true);
    setSelectedSet(new Set());

    const { data, error } = await supabase
      .from('pendaftar')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      alert('Gagal memuat data: ' + error.message);
      setLoading(false);
      return;
    }

    const processed = (data || []).map((p) => {
      let statusMpls = p.hadir_mpls;
      if (p.aksi === 'DITERIMA' && (!statusMpls || statusMpls === '')) {
        statusMpls = 'HADIR';
        if (p.no_pendaftaran) {
          supabase
            .from('pendaftar')
            .update({ hadir_mpls: 'HADIR' })
            .eq('no_pendaftaran', p.no_pendaftaran)
            .then();
        }
      } else if (!statusMpls) {
        statusMpls = 'TIDAK HADIR';
      }
      return { ...p, hadir_mpls: statusMpls };
    });

    const map = {};
    processed.forEach((p) => {
      if (p.no_pendaftaran) map[p.no_pendaftaran] = p.hadir_mpls;
    });

    setRowStatusMap(map);
    setCacheDataMpls(processed);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshDataServer();
  }, [refreshDataServer]);

  const queryData = jurusan
    ? cacheDataMpls.filter((p) => p.jurusan === jurusan)
    : cacheDataMpls;

  const trimmedKeyword = keyword.trim().toUpperCase();
  const filteredData = trimmedKeyword
    ? queryData.filter((p) => {
        const namaSiswa = (p.nama || '').toUpperCase();
        const noPendaftaran = (p.no_pendaftaran || '').toUpperCase();
        return namaSiswa.includes(trimmedKeyword) || noPendaftaran.includes(trimmedKeyword);
      })
    : queryData;

  const allSelected =
    filteredData.length > 0 &&
    filteredData.every((p) => selectedSet.has(p.no_pendaftaran));

  const toggleSelectAll = (checked) => {
    const next = new Set(selectedSet);
    filteredData.forEach((p) => {
      if (checked) {
        next.add(p.no_pendaftaran);
      } else {
        next.delete(p.no_pendaftaran);
      }
    });
    setSelectedSet(next);
  };

  const toggleRow = (noPendaftaran, checked) => {
    const next = new Set(selectedSet);
    if (checked) {
      next.add(noPendaftaran);
    } else {
      next.delete(noPendaftaran);
    }
    setSelectedSet(next);
  };

  const ubahMassal = async (statusBaru) => {
    if (selectedSet.size === 0) {
      alert('Silakan centang setidaknya satu siswa pada tabel terlebih dahulu!');
      return;
    }

    if (!window.confirm(`Yakin ingin mengubah status ${selectedSet.size} siswa terpilih menjadi ${statusBaru}?`)) {
      return;
    }

    const listNoPendaftaran = Array.from(selectedSet);

    const { error } = await supabase
      .from('pendaftar')
      .update({ hadir_mpls: statusBaru })
      .in('no_pendaftaran', listNoPendaftaran);

    if (error) {
      alert('Gagal memperbarui status secara massal: ' + error.message);
      console.error(error);
      return;
    }

    setCacheDataMpls((prev) =>
      prev.map((item) =>
        listNoPendaftaran.includes(item.no_pendaftaran)
          ? { ...item, hadir_mpls: statusBaru }
          : item
      )
    );

    setRowStatusMap((prev) => {
      const next = { ...prev };
      listNoPendaftaran.forEach((id) => {
        next[id] = statusBaru;
      });
      return next;
    });

    alert(`Berhasil memperbarui ${listNoPendaftaran.length} data siswa menjadi ${statusBaru}!`);
    setSelectedSet(new Set());
  };

  const simpanPresensi = async (noPendaftaran) => {
    const statusMpls = rowStatusMap[noPendaftaran] || 'TIDAK HADIR';

    const { error } = await supabase
      .from('pendaftar')
      .update({ hadir_mpls: statusMpls })
      .eq('no_pendaftaran', noPendaftaran);

    if (error) {
      alert('Gagal menyimpan presensi: ' + error.message);
      console.error(error);
      return;
    }

    setCacheDataMpls((prev) =>
      prev.map((item) =>
        item.no_pendaftaran === noPendaftaran
          ? { ...item, hadir_mpls: statusMpls }
          : item
      )
    );

    alert('Status kehadiran MPLS berhasil diperbarui!');
  };

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-gray-800 border border-gray-700 p-5 rounded-2xl shadow-lg flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="bg-emerald-600 text-white p-2.5 rounded-xl font-black text-xl shadow-md">MPLS</span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">PRESENSI KEHADIRAN MPLS</h1>
              <p className="text-xs text-gray-400">Kelola Status Kehadiran Masa Pengenalan Lingkungan Sekolah</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold border border-gray-600 transition flex items-center gap-2"
            >
              <span>⬅️ Kembali ke Admin</span>
            </Link>
            <button
              onClick={refreshDataServer}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md transition flex items-center gap-2"
            >
              <span>🔄 Segarkan Data</span>
            </button>
          </div>
        </div>

        {/* FILTER & PENCARIAN */}
        <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl shadow-md flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-grow">
            <div className="w-full md:w-72">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari nama / no pendaftaran..."
                className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none uppercase-input"
              />
            </div>
            <select
              value={jurusan}
              onChange={(e) => setJurusan(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Semua Jurusan</option>
              <option value="Teknik Mesin (TM)">Teknik Mesin (TM)</option>
              <option value="Teknik Kendaraan Ringan (TKR)">Teknik Kendaraan Ringan (TKR)</option>
              <option value="Teknik Sepeda Motor (TSM)">Teknik Sepeda Motor (TSM)</option>
              <option value="Layanan Kesehatan (Lkes)">Layanan Kesehatan (Lkes)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 border-gray-700 pt-3 md:pt-0">
            <span className="text-xs text-gray-400 mr-2 font-semibold">{selectedSet.size} siswa dipilih</span>
            <button
              onClick={() => ubahMassal('HADIR')}
              className="bg-green-600 hover:bg-green-500 text-white px-3 py-2 rounded-lg text-xs font-bold shadow transition"
            >
              ✅ Tandai Hadir (Massal)
            </button>
            <button
              onClick={() => ubahMassal('TIDAK HADIR')}
              className="bg-red-600 hover:bg-red-500 text-white px-3 py-2 rounded-lg text-xs font-bold shadow transition"
            >
              ❌ Tandai Tidak Hadir (Massal)
            </button>
          </div>
        </div>

        {/* TABEL DATA */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto max-h-[650px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-gray-900 text-gray-300 text-xs uppercase border-b border-gray-700">
                <tr>
                  <th className="p-3.5 text-center w-12">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5">No. Daftar</th>
                  <th className="p-3.5">Nama Lengkap</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-center">Kehadiran MPLS</th>
                  <th className="p-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-gray-400">
                      Memuat data peserta...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-gray-500">
                      Data tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((p) => {
                    const identifier = p.no_pendaftaran || '';
                    const isDiterima = p.aksi === 'DITERIMA';
                    const currentVal = rowStatusMap[identifier] ?? p.hadir_mpls ?? 'TIDAK HADIR';
                    const isHadir = currentVal === 'HADIR';
                    const selectColorClass = isHadir
                      ? 'bg-green-950 text-green-300 border-green-600 font-bold'
                      : 'bg-red-950 text-red-300 border-red-600 font-bold';

                    return (
                      <tr key={identifier} className="hover:bg-gray-750/60 transition">
                        <td className="p-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={selectedSet.has(identifier)}
                            onChange={(e) => toggleRow(identifier, e.target.checked)}
                            className="row-checkbox w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                          />
                        </td>
                        <td className="p-3.5 font-mono text-emerald-400 font-bold">{identifier || '-'}</td>
                        <td className="p-3.5 font-semibold text-white uppercase">{p.nama || '-'}</td>
                        <td className="p-3.5 text-center text-xs">
                          {isDiterima ? (
                            <span className="bg-green-900 text-green-200 px-2.5 py-1 rounded font-bold">DITERIMA</span>
                          ) : (
                            <span className="bg-yellow-900 text-yellow-200 px-2.5 py-1 rounded font-bold">
                              {p.aksi || 'PROSES'}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <select
                            value={currentVal}
                            onChange={(e) =>
                              setRowStatusMap((prev) => ({
                                ...prev,
                                [identifier]: e.target.value,
                              }))
                            }
                            className={`px-3 py-1.5 rounded text-xs transition border ${selectColorClass}`}
                          >
                            <option value="HADIR" className="bg-gray-900 text-green-400">
                              HADIR
                            </option>
                            <option value="TIDAK HADIR" className="bg-gray-900 text-red-400">
                              TIDAK HADIR
                            </option>
                          </select>
                        </td>
                        <td className="p-3.5 text-center">
                          <button
                            onClick={() => simpanPresensi(identifier)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded text-xs font-bold shadow transition"
                          >
                            Simpan
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
