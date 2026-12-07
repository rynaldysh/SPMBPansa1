import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const KOLOM_LABELS = {
  skl: 'SKL / Ijazah',
  akte: 'Akte Kelahiran',
  pip: 'PIP / KIP',
  baju: 'Baju',
  celana: 'Celana',
  aksi: 'Status Aksi (Penerimaan)',
  daftar_ulang: 'Daftar Ulang',
};

export default function Pos4Verifikasi() {
  const [keyword, setKeyword] = useState('');
  const [globalDataList, setGlobalDataList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [halamanAktif, setHalamanAktif] = useState(1);
  const dataPerHalaman = 10;

  const [selectedIds, setSelectedIds] = useState(new Set());
  const [kolomMassal, setKolomMassal] = useState('');
  const [nilaiMassal, setNilaiMassal] = useState('');

  const [rowEdits, setRowEdits] = useState({});
  const [modalKonfirmasi, setModalKonfirmasi] = useState(false);
  const [modalSukses, setModalSukses] = useState('');

  const muatDataVerifikasi = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('pendaftar')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      alert('Gagal memuat data: ' + error.message);
      setLoading(false);
      return;
    }

    const kw = keyword.trim().toUpperCase();
    let filtered = data || [];
    if (kw) {
      filtered = filtered.filter(
        (p) =>
          (p.nama && p.nama.toUpperCase().includes(kw)) ||
          (p.no_pendaftaran && p.no_pendaftaran.toUpperCase().includes(kw))
      );
    }

    const editsMap = {};
    filtered.forEach((p) => {
      editsMap[p.nisn] = {
        kode_voucher: p.kode_voucher || '',
        skl: p.skl || 'BELUM',
        akte: p.akte || 'BELUM',
        pip: p.pip || 'TIDAK',
        baju: p.baju || 'BELUM',
        celana: p.celana || 'BELUM',
        aksi: p.aksi || 'BELUM DITERIMA',
        daftar_ulang: p.daftar_ulang || 'BELUM',
        keterangan: p.keterangan || '',
      };
    });

    setRowEdits(editsMap);
    setGlobalDataList(filtered);
    setSelectedIds(new Set());
    setLoading(false);
  }, [keyword]);

  useEffect(() => {
    muatDataVerifikasi();
  }, [muatDataVerifikasi]);

  const totalData = globalDataList.length;
  const totalHalaman = Math.ceil(totalData / dataPerHalaman) || 1;
  const safePage = Math.min(Math.max(halamanAktif, 1), totalHalaman);
  const awalIndex = (safePage - 1) * dataPerHalaman;
  const akhirIndex = awalIndex + dataPerHalaman;
  const dataPaging = globalDataList.slice(awalIndex, akhirIndex);

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(new Set(dataPaging.map((p) => p.nisn)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleRowSelect = (nisn) => {
    const next = new Set(selectedIds);
    if (next.has(nisn)) next.delete(nisn);
    else next.add(nisn);
    setSelectedIds(next);
  };

  const handleRowChange = (nisn, field, value) => {
    setRowEdits((prev) => ({
      ...prev,
      [nisn]: {
        ...prev[nisn],
        [field]: value,
      },
    }));
  };

  const generateVoucher = (nisn) => {
    const randNum = Math.floor(100 + Math.random() * 900);
    handleRowChange(nisn, 'kode_voucher', `VCR-${randNum}`);
  };

  const hapusVoucher = (nisn) => {
    handleRowChange(nisn, 'kode_voucher', '');
  };

  const simpanBaris = async (nisn) => {
    const item = rowEdits[nisn];
    if (!item) return;

    const { error } = await supabase
      .from('pendaftar')
      .update({
        kode_voucher: item.kode_voucher.trim() || null,
        skl: item.skl,
        akte: item.akte,
        pip: item.pip,
        baju: item.baju,
        celana: item.celana,
        aksi: item.aksi,
        daftar_ulang: item.daftar_ulang,
        keterangan: item.keterangan.trim(),
      })
      .eq('nisn', nisn);

    if (error) {
      alert('Gagal menyimpan data: ' + error.message);
      return;
    }

    alert('Data verifikasi berhasil disimpan!');
    muatDataVerifikasi();
  };

  const konfirmasiAksiMassal = () => {
    if (selectedIds.size === 0) {
      alert(
        'Pilih minimal satu pendaftar terlebih dahulu dengan mencentang kotak pada tabel!'
      );
      return;
    }
    if (!kolomMassal) {
      alert('Silakan pilih kolom yang ingin diubah secara massal!');
      return;
    }
    if (!nilaiMassal) {
      alert('Silakan pilih nilai baru untuk diterapkan!');
      return;
    }
    setModalKonfirmasi(true);
  };

  const terapkanAksiMassal = async () => {
    setModalKonfirmasi(false);
    let successCount = 0;

    for (const nisn of selectedIds) {
      const updatePayload = { [kolomMassal]: nilaiMassal };
      const { error } = await supabase
        .from('pendaftar')
        .update(updatePayload)
        .eq('nisn', nisn);

      if (!error) successCount++;
    }

    setModalSukses(
      `Sejumlah ${successCount} data pada kolom [${KOLOM_LABELS[kolomMassal]}] telah berhasil diubah menjadi [${nilaiMassal}].`
    );
  };

  const renderOpsiNilaiMassal = () => {
    if (kolomMassal === 'skl' || kolomMassal === 'akte') {
      return (
        <>
          <option value="">-- Pilih Nilai Baru --</option>
          <option value="BELUM">BELUM</option>
          <option value="ASLI">ASLI</option>
          <option value="FC">FC</option>
        </>
      );
    }
    if (kolomMassal === 'pip') {
      return (
        <>
          <option value="">-- Pilih Nilai Baru --</option>
          <option value="TIDAK">TIDAK</option>
          <option value="ADA">ADA</option>
        </>
      );
    }
    if (kolomMassal === 'baju' || kolomMassal === 'celana') {
      return (
        <>
          <option value="">-- Pilih Nilai Baru --</option>
          <option value="BELUM">BELUM</option>
          <option value="SUDAH">SUDAH</option>
        </>
      );
    }
    if (kolomMassal === 'aksi') {
      return (
        <>
          <option value="">-- Pilih Nilai Baru --</option>
          <option value="BELUM DITERIMA">BELUM</option>
          <option value="DITERIMA">DITERIMA</option>
        </>
      );
    }
    if (kolomMassal === 'daftar_ulang') {
      return (
        <>
          <option value="">-- Pilih Nilai Baru --</option>
          <option value="BELUM">BELUM</option>
          <option value="SEBAGIAN">SEBAGIAN</option>
          <option value="LUNAS">LUNAS</option>
        </>
      );
    }
    return <option value="">-- Pilih Kolom Dulu --</option>;
  };

  const allOnPageSelected =
    dataPaging.length > 0 && dataPaging.every((p) => selectedIds.has(p.nisn));

  return (
    <div className="bg-gray-100 min-h-screen text-gray-800 font-sans p-4 md:p-6">
      <div className="max-w-full mx-auto space-y-6">
        {/* HEADER */}
        <header className="bg-red-700 text-white p-4 rounded-lg shadow-md flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">
              Pos 4: Verifikasi & Kontrol Admin
            </h1>
            <p className="text-red-200 text-sm mt-1">
              Kelola status berkas, atribut, dan validasi akhir pendaftar (Fitur
              Massal Dinamis)
            </p>
          </div>
          <Link
            to="/"
            className="bg-red-600 hover:bg-red-800 px-4 py-2 rounded text-sm font-semibold transition shadow border border-red-500"
          >
            Menu Utama
          </Link>
        </header>

        {/* KONTROL, PENCARIAN & AKSI MASSAL */}
        <div className="bg-white p-4 rounded-lg shadow-md flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto flex-grow">
            <div className="w-full md:w-72">
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value.toUpperCase());
                  setHalamanAktif(1);
                }}
                placeholder="🔍 Cari Nama / No. Pendaftaran..."
                className="w-full bg-gray-50 border border-gray-300 text-gray-800 px-3 py-2 rounded-md text-sm outline-none focus:ring-2 focus:ring-red-500 uppercase-input"
              />
            </div>
          </div>

          {/* PANEL AKSI MASSAL */}
          <div className="flex flex-wrap items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-200 w-full md:w-auto">
            <span className="text-xs font-bold text-gray-700 ml-1">
              Aksi Massal (<span>{selectedIds.size}</span> dipilih):
            </span>
            <select
              value={kolomMassal}
              onChange={(e) => {
                setKolomMassal(e.target.value);
                setNilaiMassal('');
              }}
              className="border border-gray-300 px-2 py-1.5 rounded text-xs bg-white"
            >
              <option value="">-- Pilih Kolom --</option>
              <option value="skl">SKL / Ijazah</option>
              <option value="akte">Akte Kelahiran</option>
              <option value="pip">PIP / KIP</option>
              <option value="baju">Baju</option>
              <option value="celana">Celana</option>
              <option value="aksi">Status Aksi (Penerimaan)</option>
              <option value="daftar_ulang">Daftar Ulang</option>
            </select>
            <select
              value={nilaiMassal}
              onChange={(e) => setNilaiMassal(e.target.value)}
              className="border border-gray-300 px-2 py-1.5 rounded text-xs bg-white"
            >
              {renderOpsiNilaiMassal()}
            </select>
            <button
              onClick={konfirmasiAksiMassal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-xs font-bold shadow transition"
            >
              ⚡ Terapkan Terpilih
            </button>
            <button
              onClick={muatDataVerifikasi}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold transition"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* TABEL VERIFIKASI */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto light-scroll">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-800 text-white uppercase text-xs tracking-wider">
                  <th className="p-3 border-b text-center w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      className="cursor-pointer w-4 h-4 accent-red-600"
                    />
                  </th>
                  <th className="p-3 border-b">Nama / No. Pendaftar</th>
                  <th className="p-3 border-b">Jurusan</th>
                  <th className="p-3 border-b">Kode Voucher</th>
                  <th className="p-3 border-b text-center">SKL / Ijazah</th>
                  <th className="p-3 border-b text-center">Akte Kelahiran</th>
                  <th className="p-3 border-b text-center">PIP / KIP</th>
                  <th className="p-3 border-b text-center">Baju</th>
                  <th className="p-3 border-b text-center">Celana</th>
                  <th className="p-3 border-b text-center">Status Aksi</th>
                  <th className="p-3 border-b text-center">Daftar Ulang</th>
                  <th className="p-3 border-b">Keterangan</th>
                  <th className="p-3 border-b text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="13" className="text-center p-6 text-gray-500">
                      Memuat data verifikasi...
                    </td>
                  </tr>
                ) : dataPaging.length === 0 ? (
                  <tr>
                    <td colSpan="13" className="text-center p-6 text-gray-500">
                      Tidak ada data pendaftar ditemukan.
                    </td>
                  </tr>
                ) : (
                  dataPaging.map((p) => {
                    const edit = rowEdits[p.nisn] || {};
                    return (
                      <tr key={p.nisn} className="hover:bg-gray-50 transition">
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(p.nisn)}
                            onChange={() => toggleRowSelect(p.nisn)}
                            className="cursor-pointer w-4 h-4 accent-red-600"
                          />
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">
                            {p.nama || '-'}
                          </div>
                          <div className="text-xs text-indigo-600 font-mono font-semibold">
                            No. Daftar: {p.no_pendaftaran || '-'}
                          </div>
                        </td>
                        <td className="p-3 text-xs text-gray-700">
                          {p.jurusan || '-'}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1 items-center">
                            <input
                              type="text"
                              value={edit.kode_voucher || ''}
                              onChange={(e) =>
                                handleRowChange(
                                  p.nisn,
                                  'kode_voucher',
                                  e.target.value.toUpperCase()
                                )
                              }
                              placeholder="TANPA REFERRAL"
                              disabled={!p.nama_pembawa}
                              className={`border border-gray-300 px-2 py-1 rounded text-xs w-32 uppercase-input ${
                                !p.nama_pembawa ? 'bg-gray-100' : ''
                              }`}
                            />
                            {p.nama_pembawa && (
                              <>
                                <button
                                  onClick={() => generateVoucher(p.nisn)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded text-[10px] font-bold"
                                  title="Generate Voucher"
                                >
                                  Gen
                                </button>
                                <button
                                  onClick={() => hapusVoucher(p.nisn)}
                                  className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-[10px] font-bold"
                                  title="Hapus Voucher"
                                >
                                  Hapus
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.skl}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'skl', e.target.value)
                            }
                            className="border border-gray-300 px-2 py-1 rounded text-xs bg-white"
                          >
                            <option value="BELUM">BELUM</option>
                            <option value="ASLI">ASLI</option>
                            <option value="FC">FC</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.akte}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'akte', e.target.value)
                            }
                            className="border border-gray-300 px-2 py-1 rounded text-xs bg-white"
                          >
                            <option value="BELUM">BELUM</option>
                            <option value="ASLI">ASLI</option>
                            <option value="FC">FC</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.pip}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'pip', e.target.value)
                            }
                            className="border border-gray-300 px-2 py-1 rounded text-xs bg-white"
                          >
                            <option value="TIDAK">TIDAK</option>
                            <option value="ADA">ADA</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.baju}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'baju', e.target.value)
                            }
                            className="border border-gray-300 px-2 py-1 rounded text-xs bg-white"
                          >
                            <option value="BELUM">BELUM</option>
                            <option value="SUDAH">SUDAH</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.celana}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'celana', e.target.value)
                            }
                            className="border border-gray-300 px-2 py-1 rounded text-xs bg-white"
                          >
                            <option value="BELUM">BELUM</option>
                            <option value="SUDAH">SUDAH</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.aksi}
                            onChange={(e) =>
                              handleRowChange(p.nisn, 'aksi', e.target.value)
                            }
                            className={`border border-gray-300 px-2 py-1 rounded text-xs font-bold ${
                              edit.aksi === 'DITERIMA'
                                ? 'text-green-600 bg-green-50'
                                : 'text-orange-600 bg-orange-50'
                            }`}
                          >
                            <option value="BELUM DITERIMA">BELUM</option>
                            <option value="DITERIMA">DITERIMA</option>
                          </select>
                        </td>
                        <td className="p-3 text-center">
                          <select
                            value={edit.daftar_ulang}
                            onChange={(e) =>
                              handleRowChange(
                                p.nisn,
                                'daftar_ulang',
                                e.target.value
                              )
                            }
                            className={`border border-gray-300 px-2 py-1 rounded text-xs font-bold ${
                              edit.daftar_ulang === 'LUNAS'
                                ? 'text-green-600 bg-green-50'
                                : edit.daftar_ulang === 'SEBAGIAN'
                                ? 'text-yellow-600 bg-yellow-50'
                                : 'text-red-600 bg-red-50'
                            }`}
                          >
                            <option value="BELUM">BELUM</option>
                            <option value="SEBAGIAN">SEBAGIAN</option>
                            <option value="LUNAS">LUNAS</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={edit.keterangan || ''}
                            onChange={(e) =>
                              handleRowChange(
                                p.nisn,
                                'keterangan',
                                e.target.value.toUpperCase()
                              )
                            }
                            placeholder="Catatan..."
                            className="border border-gray-300 px-2 py-1 rounded text-xs w-32 uppercase-input"
                          />
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => simpanBaris(p.nisn)}
                            className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-xs font-bold shadow transition"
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

          {/* PAGINATION */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex flex-wrap justify-between items-center gap-4">
            <div className="text-xs text-gray-600">
              {totalData > 0
                ? `Menampilkan data ${awalIndex + 1} - ${Math.min(
                    akhirIndex,
                    totalData
                  )} dari total ${totalData} pendaftar`
                : 'Menampilkan 0 dari 0 data'}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHalamanAktif((h) => Math.max(1, h - 1))}
                disabled={safePage === 1}
                className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded text-xs font-semibold shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ◀ Sebelumnya
              </button>
              <span className="text-xs font-bold text-gray-700 px-2">
                Hal {safePage} dari {totalHalaman}
              </span>
              <button
                onClick={() =>
                  setHalamanAktif((h) => Math.min(totalHalaman, h + 1))
                }
                disabled={safePage === totalHalaman || totalData === 0}
                className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded text-xs font-semibold shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Berikutnya ▶
              </button>
            </div>
          </div>
        </div>
        <div className="text-xs text-gray-500 italic">
          * Catatan: Pilihan nilai pada aksi massal akan otomatis menyesuaikan
          dengan kolom yang Anda pilih di atasnya.
        </div>
      </div>

      {/* Modal Konfirmasi Aksi Massal */}
      {modalKonfirmasi && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center animate-scale-in">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 mb-4">
              <span className="text-indigo-600 text-2xl font-bold">?</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Konfirmasi Perubahan Massal
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              Anda akan mengubah kolom <b>[{KOLOM_LABELS[kolomMassal]}]</b>{' '}
              menjadi{' '}
              <span className="text-indigo-600 font-bold">[{nilaiMassal}]</span>{' '}
              untuk total{' '}
              <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">
                {selectedIds.size} data pendaftar
              </span>{' '}
              yang dipilih.
              <br />
              <br />
              Apakah Anda yakin ingin mengubah data tersebut?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalKonfirmasi(false)}
                className="flex-1 bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-300 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={terapkanAksiMassal}
                className="flex-1 bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition"
              >
                Ya, Ubah Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Notifikasi Sukses */}
      {modalSukses && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center animate-scale-in">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <span className="text-green-600 text-2xl font-bold">✓</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Berhasil Diubah!
            </h2>
            <p className="text-sm text-gray-600 mb-6">{modalSukses}</p>
            <button
              type="button"
              onClick={() => {
                setModalSukses('');
                muatDataVerifikasi();
              }}
              className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
