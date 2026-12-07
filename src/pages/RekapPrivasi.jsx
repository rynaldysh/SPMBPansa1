import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function RekapPrivasi() {
  const [keyword, setKeyword] = useState('');
  const [cariVoucher, setCariVoucher] = useState('');
  const [filterJurusan, setFilterJurusan] = useState('');
  const [cacheDataGlobal, setCacheDataGlobal] = useState([]);
  const [loading, setLoading] = useState(true);

  const muatDataPrivasi = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('pendaftar')
      .select('*')
      .order('created_at', { ascending: false });

    if (filterJurusan) {
      query = query.eq('jurusan', filterJurusan);
    }

    const { data, error } = await query;

    if (error) {
      alert('Gagal memuat data: ' + error.message);
      setLoading(false);
      return;
    }

    let filteredData = data || [];
    const kw = keyword.trim().toUpperCase();
    const vcr = cariVoucher.trim().toUpperCase();

    if (kw) {
      filteredData = filteredData.filter((p) => {
        const namaSiswa = (p.nama || '').toUpperCase();
        const noDaftar = (p.no_pendaftaran || '').toUpperCase();
        return namaSiswa.includes(kw) || noDaftar.includes(kw);
      });
    }

    if (vcr) {
      filteredData = filteredData.filter(
        (p) => p.kode_voucher && p.kode_voucher.toUpperCase().includes(vcr)
      );
    }

    setCacheDataGlobal(filteredData);
    setLoading(false);
  }, [keyword, cariVoucher, filterJurusan]);

  useEffect(() => {
    muatDataPrivasi();
  }, [muatDataPrivasi]);

  const ubahStatusVoucher = async (nisn, statusBaru) => {
    const { error } = await supabase
      .from('pendaftar')
      .update({
        voucher_ditukar: statusBaru,
        tanggal_tukar_voucher: statusBaru ? new Date().toISOString() : null,
      })
      .eq('nisn', nisn);

    if (error) {
      alert('Gagal memperbarui status voucher: ' + error.message);
      return;
    }

    muatDataPrivasi();
  };

  const downloadCSV = () => {
    if (!cacheDataGlobal || cacheDataGlobal.length === 0) {
      alert('Tidak ada data untuk diunduh!');
      return;
    }

    const keys = Object.keys(cacheDataGlobal[0]);
    let csvContent = keys.join(',') + '\n';

    cacheDataGlobal.forEach((row) => {
      const values = keys.map((key) => {
        let val =
          row[key] !== null && row[key] !== undefined ? row[key] : '';
        val = String(val).replace(/"/g, '""');
        return `"${val}"`;
      });
      csvContent += values.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Rekap_Voucher_SPMB_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER PRIVASI */}
        <header className="bg-gray-800 border border-gray-700 text-white p-5 rounded-xl shadow-lg flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                🔒 Akses Rahasia
              </span>
              <h1 className="text-xl md:text-2xl font-bold">
                Panel Rekapitulasi & Kontrol Voucher
              </h1>
            </div>
            <p className="text-gray-400 text-xs mt-1">
              Halaman privat untuk pencarian voucher dan pemantauan penukaran.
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
              onClick={downloadCSV}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow flex items-center gap-2"
            >
              📥 Download CSV
            </button>
            <button
              onClick={muatDataPrivasi}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition border border-gray-600"
            >
              🔄 Refresh
            </button>
          </div>
        </header>

        {/* FILTER & PENCARIAN */}
        <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl shadow-md flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-grow">
            <div className="w-full md:w-72">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value.toUpperCase())}
                placeholder="Cari nama / no pendaftaran..."
                className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input"
              />
            </div>
            <div className="w-full md:w-64">
              <input
                type="text"
                value={cariVoucher}
                onChange={(e) => setCariVoucher(e.target.value.toUpperCase())}
                placeholder="🔍 Cari Kode Voucher..."
                className="w-full bg-gray-900 border border-yellow-600/60 text-yellow-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 outline-none uppercase-input font-mono"
              />
            </div>
            <select
              value={filterJurusan}
              onChange={(e) => setFilterJurusan(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Semua Jurusan</option>
              <option value="Teknik Otomotif (Kendaraan Ringan)">
                Teknik Otomotif (Kendaraan Ringan)
              </option>
              <option value="Teknik Otomotif (Sepeda Motor)">
                Teknik Otomotif (Sepeda Motor)
              </option>
              <option value="Teknik Pengelasan dan Fabrikasi Logam (TPFL)">
                Teknik Pengelasan dan Fabrikasi Logam (TPFL)
              </option>
              <option value="Teknik Jaringan Komputer dan Telekomunikasi (TJKT)">
                Teknik Jaringan Komputer dan Telekomunikasi (TJKT)
              </option>
              <option value="Teknik Mesin (TM)">Teknik Mesin (TM)</option>
              <option value="Layanan Kesehatan (Lkes)">
                Layanan Kesehatan (Lkes)
              </option>
            </select>
          </div>
          <div className="text-xs text-gray-400 font-mono">
            {loading
              ? 'Total Data: Memuat...'
              : `Total Data: ${cacheDataGlobal.length} Pendaftar`}
          </div>
        </div>

        {/* TABEL DATA */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-900 text-gray-400 uppercase text-[11px] tracking-wider border-b border-gray-700">
                  <th className="p-3.5">No. Daftar</th>
                  <th className="p-3.5">Nama Lengkap</th>
                  <th className="p-3.5">Tempat, Tanggal Lahir</th>
                  <th className="p-3.5">Jurusan</th>
                  <th className="p-3.5">No. Murid / Ortu</th>
                  <th className="p-3.5 text-center">Hadir MPLS</th>
                  <th className="p-3.5 text-center">Kode Voucher</th>
                  <th className="p-3.5 text-center">Status Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="text-center p-8 text-gray-400">
                      Menarik data aman...
                    </td>
                  </tr>
                ) : cacheDataGlobal.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center p-8 text-gray-400">
                      Tidak ada data ditemukan.
                    </td>
                  </tr>
                ) : (
                  cacheDataGlobal.map((p) => {
                    const sudahDitukar = p.voucher_ditukar === true;
                    const statusHadir = p.hadir_mpls ? p.hadir_mpls : 'HADIR';

                    return (
                      <tr
                        key={p.nisn || p.no_pendaftaran}
                        className="hover:bg-gray-700/40 transition text-gray-200 text-xs"
                      >
                        <td className="p-3.5 font-mono font-bold text-indigo-400">
                          {p.no_pendaftaran || '-'}
                        </td>
                        <td className="p-3.5 font-bold text-white">
                          {p.nama || '-'}
                        </td>
                        <td className="p-3.5 text-gray-300">
                          {`${p.tempat_lahir || '-'}, ${p.tgl_lahir || '-'}`}
                        </td>
                        <td className="p-3.5 text-gray-300">
                          {p.jurusan || '-'}
                        </td>
                        <td className="p-3.5 font-mono text-gray-300">
                          M: {p.hp_siswa || '-'}
                          <br />
                          O: {p.hp_ortu || '-'}
                        </td>
                        <td className="p-3.5 text-center">
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              statusHadir === 'HADIR' || statusHadir === 'SUDAH'
                                ? 'bg-green-900 text-green-200'
                                : 'bg-gray-700 text-gray-300'
                            }`}
                          >
                            {statusHadir}
                          </span>
                        </td>
                        <td className="p-3.5 text-center font-mono font-bold text-yellow-400 text-sm">
                          {p.kode_voucher || '-'}
                        </td>
                        <td className="p-3.5 text-center">
                          <div>
                            {sudahDitukar ? (
                              <span className="bg-emerald-900 text-emerald-200 px-2.5 py-1 rounded-full font-bold text-[10px] inline-block">
                                ✅ SUDAH DITUKAR
                              </span>
                            ) : (
                              <span className="bg-yellow-900/80 text-yellow-200 px-2.5 py-1 rounded-full font-bold text-[10px] inline-block">
                                ⏳ BELUM DITUKAR
                              </span>
                            )}
                          </div>
                          {p.kode_voucher &&
                            (sudahDitukar ? (
                              <button
                                onClick={() =>
                                  ubahStatusVoucher(p.nisn, false)
                                }
                                className="text-[10px] text-gray-400 hover:text-yellow-400 underline block mx-auto mt-1"
                              >
                                Batalkan
                              </button>
                            ) : (
                              <button
                                onClick={() => ubahStatusVoucher(p.nisn, true)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-[10px] font-bold shadow transition block mx-auto mt-1"
                              >
                                Tandai Ditukar
                              </button>
                            ))}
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
