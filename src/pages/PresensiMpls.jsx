import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function PresensiMpls() {
  const [cacheDataMpls, setCacheDataMpls] = useState([]);
  const [keyword, setKeyword] = useState('');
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
      if (p.aksi !== 'DITERIMA') {
        statusMpls = 'TIDAK HADIR';
      } else if (!statusMpls || statusMpls === '') {
        statusMpls = 'HADIR';
        if (p.no_pendaftaran) {
          supabase
            .from('pendaftar')
            .update({ hadir_mpls: 'HADIR' })
            .eq('no_pendaftaran', p.no_pendaftaran)
            .then();
        }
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

  const kw = keyword.trim().toUpperCase();
  const filteredData = kw
    ? cacheDataMpls.filter(
        (p) =>
          (p.nama || '').toUpperCase().includes(kw) ||
          (p.no_pendaftaran || '').toUpperCase().includes(kw)
      )
    : cacheDataMpls;

  const totalHadir = filteredData.filter(
    (p) => p.hadir_mpls === 'HADIR'
  ).length;
  const totalTidakHadir = filteredData.length - totalHadir;

  const eligibleRows = filteredData.filter((p) => p.aksi === 'DITERIMA');
  const allEligibleChecked =
    eligibleRows.length > 0 &&
    eligibleRows.every((p) => selectedSet.has(p.no_pendaftaran));

  const toggleSelectAll = (checked) => {
    const next = new Set(selectedSet);
    eligibleRows.forEach((p) => {
      if (checked) next.add(p.no_pendaftaran);
      else next.delete(p.no_pendaftaran);
    });
    setSelectedSet(next);
  };

  const toggleCheckbox = (noDaftar) => {
    const next = new Set(selectedSet);
    if (next.has(noDaftar)) next.delete(noDaftar);
    else next.add(noDaftar);
    setSelectedSet(next);
  };

  const ubahMassal = async (statusBaru) => {
    if (selectedSet.size === 0) {
      alert(
        'Silakan centang setidaknya satu siswa yang DITERIMA pada tabel terlebih dahulu!'
      );
      return;
    }

    const listNoPendaftaran = Array.from(selectedSet);
    if (statusBaru === 'HADIR') {
      const invalidCheck = cacheDataMpls.some(
        (p) =>
          listNoPendaftaran.includes(p.no_pendaftaran) && p.aksi !== 'DITERIMA'
      );
      if (invalidCheck) {
        alert(
          'Peringatan: Terdapat siswa dengan status belum diterima di antara pilihan Anda!'
        );
        return;
      }
    }

    if (
      !window.confirm(
        `Yakin ingin mengubah status ${selectedSet.size} siswa terpilih menjadi ${statusBaru}?`
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from('pendaftar')
      .update({ hadir_mpls: statusBaru })
      .in('no_pendaftaran', listNoPendaftaran);

    if (error) {
      alert('Gagal melakukan update massal: ' + error.message);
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
      const updated = { ...prev };
      listNoPendaftaran.forEach((no) => {
        updated[no] = statusBaru;
      });
      return updated;
    });

    alert(
      `Berhasil memperbarui ${selectedSet.size} data siswa menjadi ${statusBaru}!`
    );
    setSelectedSet(new Set());
  };

  const simpanPresensi = async (noPendaftaran) => {
    const siswaData = cacheDataMpls.find(
      (item) => item.no_pendaftaran === noPendaftaran
    );
    if (siswaData && siswaData.aksi !== 'DITERIMA') {
      alert(
        'Siswa dengan status Belum Diterima tidak dapat diubah kehadirannya menjadi Hadir!'
      );
      return;
    }

    const statusMpls = rowStatusMap[noPendaftaran] || 'HADIR';
    const { error } = await supabase
      .from('pendaftar')
      .update({ hadir_mpls: statusMpls })
      .eq('no_pendaftaran', noPendaftaran);

    if (error) {
      alert('Gagal menyimpan presensi: ' + error.message);
      return;
    }

    setCacheDataMpls((prev) =>
      prev.map((item) =>
        item.no_pendaftaran === noPendaftaran
          ? { ...item, hadir_mpls: statusMpls }
          : item
      )
    );
    const nextSelected = new Set(selectedSet);
    nextSelected.delete(noPendaftaran);
    setSelectedSet(nextSelected);

    alert('Status kehadiran MPLS berhasil diperbarui!');
  };

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <header className="bg-gray-800 border border-gray-700 text-white p-5 rounded-xl shadow-lg flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                📋 Presensi MPLS
              </span>
              <h1 className="text-xl md:text-2xl font-bold">
                Kontrol Kehadiran Siswa MPLS
              </h1>
            </div>
            <p className="text-gray-400 text-xs mt-1">
              Gunakan checkbox untuk mengubah status kehadiran siswa secara
              massal (sekaligus).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition border border-gray-600"
            >
              ← Kembali ke Dashboard
            </Link>
            <button
              onClick={refreshDataServer}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow flex items-center gap-1.5"
            >
              🔄 Refresh Data
            </button>
          </div>
        </header>

        {/* PANEL AKSI MASSAL */}
        <div className="bg-emerald-950/40 border border-emerald-600/50 p-4 rounded-xl shadow-md flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
              ⚡ Aksi Massal Terpilih:
            </span>
            <button
              onClick={() => ubahMassal('HADIR')}
              className="bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow"
            >
              ✅ Set Terpilih HADIR
            </button>
            <button
              onClick={() => ubahMassal('TIDAK HADIR')}
              className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow"
            >
              ❌ Set Terpilih TIDAK HADIR
            </button>
          </div>
          <div className="text-xs text-emerald-400 font-mono">
            {selectedSet.size} siswa dipilih
          </div>
        </div>

        {/* PENCARIAN */}
        <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl shadow-md flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-grow">
            <div className="w-full md:w-96">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value.toUpperCase())}
                placeholder="Cari nama / no pendaftaran..."
                className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none uppercase-input"
              />
            </div>
          </div>
          <div className="text-xs text-gray-400 font-mono">
            {loading
              ? 'Statistik: Memuat...'
              : `Total Ditampilkan: ${filteredData.length} | Hadir: ${totalHadir} | Tidak Hadir: ${totalTidakHadir}`}
          </div>
        </div>

        {/* TABEL PRESENSI */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-900 text-gray-400 uppercase text-[11px] tracking-wider border-b border-gray-700">
                  <th className="p-3.5 text-center w-12">
                    <input
                      type="checkbox"
                      checked={allEligibleChecked}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5">No. Daftar</th>
                  <th className="p-3.5">Nama Lengkap</th>
                  <th className="p-3.5">Jurusan</th>
                  <th className="p-3.5 text-center">Status Seleksi</th>
                  <th className="p-3.5 text-center">Kehadiran MPLS</th>
                  <th className="p-3.5 text-center">Aksi Simpan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {loading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center p-8 text-emerald-400 font-semibold"
                    >
                      🔄 Mengambil data terbaru dari server...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center p-8 text-gray-400">
                      Tidak ada data pendaftar yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((p) => {
                    const isDiterima = p.aksi === 'DITERIMA';
                    const identifier = p.no_pendaftaran;
                    const currentVal =
                      rowStatusMap[identifier] || p.hadir_mpls || 'TIDAK HADIR';
                    const isHadir = currentVal === 'HADIR';

                    return (
                      <tr
                        key={identifier || p.nisn}
                        className="hover:bg-gray-700/40 transition text-gray-200 text-xs"
                      >
                        <td className="p-3.5 text-center">
                          <input
                            type="checkbox"
                            disabled={!isDiterima}
                            checked={selectedSet.has(identifier)}
                            onChange={() => toggleCheckbox(identifier)}
                            className="w-4 h-4 rounded accent-emerald-500 cursor-pointer disabled:opacity-40"
                          />
                        </td>
                        <td className="p-3.5 font-mono font-bold text-indigo-400">
                          {p.no_pendaftaran || '-'}
                        </td>
                        <td className="p-3.5 font-bold text-white">
                          {p.nama || '-'}
                        </td>
                        <td className="p-3.5 text-gray-300">
                          {p.jurusan || '-'}
                        </td>
                        <td className="p-3.5 text-center">
                          {isDiterima ? (
                            <span className="bg-green-900 text-green-200 px-2.5 py-1 rounded font-bold">
                              DITERIMA
                            </span>
                          ) : (
                            <span className="bg-gray-700 text-gray-300 px-2.5 py-1 rounded font-bold">
                              {p.aksi || 'BELUM'}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <select
                            value={currentVal}
                            disabled={!isDiterima}
                            onChange={(e) =>
                              setRowStatusMap((prev) => ({
                                ...prev,
                                [identifier]: e.target.value,
                              }))
                            }
                            className={`px-3 py-1.5 rounded text-xs transition border font-bold disabled:opacity-60 disabled:cursor-not-allowed ${
                              isHadir
                                ? 'bg-green-950 text-green-300 border-green-600'
                                : 'bg-red-950 text-red-300 border-red-600'
                            }`}
                          >
                            <option
                              value="HADIR"
                              className="bg-gray-900 text-green-400"
                            >
                              HADIR
                            </option>
                            <option
                              value="TIDAK HADIR"
                              className="bg-gray-900 text-red-400"
                            >
                              TIDAK HADIR
                            </option>
                          </select>
                        </td>
                        <td className="p-3.5 text-center">
                          <button
                            onClick={() => simpanPresensi(identifier)}
                            disabled={!isDiterima}
                            className={`bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded text-xs font-bold shadow transition ${
                              !isDiterima ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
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
