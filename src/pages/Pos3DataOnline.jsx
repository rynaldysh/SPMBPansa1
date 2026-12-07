import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const INITIAL_ONLINE_FORM = {
  edit_nisn: '',
  edit_no_pendaftaran: '',
  nama_ro: '',
  nik_murid: '',
  anak_ke: '',
  jml_saudara: '',
  no_pip: '',
  no_akta: '',
  gol_darah: '',
  tinggi_badan: '',
  berat_badan: '',
  lingkar_kepala: '',
  waktu_tempuh: '',
  jenis_tinggal: 'Bersama Orang Tua',
  transportasi: 'Sepeda Motor',
  penyakit_bawaan: '',
  nama_ayah_ro: '',
  nik_ayah: '',
  pekerjaan_ayah: '',
  penghasilan_ayah: '',
  thn_lahir_ayah: '',
  pendidikan_ayah: '',
  nama_ibu_ro: '',
  nik_ibu: '',
  pekerjaan_ibu: '',
  penghasilan_ibu: '',
  thn_lahir_ibu: '',
  pendidikan_ibu: '',
  nama_wali_ro: '',
  nik_wali: '',
  thn_lahir_wali: '',
  pendidikan_wali: '',
  alamat_wali: '',
};

export default function Pos3DataOnline() {
  const [cariNoDaftar, setCariNoDaftar] = useState('');
  const [listPendaftar, setListPendaftar] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [formData, setFormData] = useState(INITIAL_ONLINE_FORM);
  const [modalSukses, setModalSukses] = useState(null);

  const adaWali =
    formData.nama_wali_ro &&
    formData.nama_wali_ro.trim() !== '' &&
    formData.nama_wali_ro.trim() !== '-';

  const cariDataPendaftar = useCallback(async (keyword = cariNoDaftar) => {
    setLoadingList(true);
    let query = supabase
      .from('pendaftar')
      .select('nisn, no_pendaftaran, nama, asal_sekolah');

    if (keyword.trim()) {
      query = query.ilike('no_pendaftaran', `%${keyword.trim()}%`);
    } else {
      query = query.order('created_at', { ascending: false }).limit(10);
    }

    const { data, error } = await query;
    if (!error && data) {
      setListPendaftar(data);
    } else {
      setListPendaftar([]);
    }
    setLoadingList(false);
  }, [cariNoDaftar]);

  useEffect(() => {
    cariDataPendaftar('');
  }, [cariDataPendaftar]);

  const pilihPendaftar = async (nisn) => {
    const { data, error } = await supabase
      .from('pendaftar')
      .select('*')
      .eq('nisn', nisn)
      .maybeSingle();

    if (error || !data) {
      alert('Gagal mengambil detail pendaftar.');
      return;
    }

    setSelectedSiswa({
      nama: data.nama || '-',
      no_pendaftaran: data.no_pendaftaran || 'Belum Ada',
      nisn: data.nisn || '-',
    });

    const namaWaliVal = data.nama_wali || '';
    const hasWali =
      namaWaliVal && namaWaliVal.trim() !== '' && namaWaliVal.trim() !== '-';

    setFormData({
      edit_nisn: data.nisn,
      edit_no_pendaftaran: data.no_pendaftaran || '',
      nama_ro: data.nama || '',
      nik_murid: data.nik_murid || '',
      anak_ke: data.anak_ke || '',
      jml_saudara: data.jml_saudara || '',
      no_pip: data.no_pip || '',
      no_akta: data.no_akta || '',
      gol_darah: data.gol_darah || '',
      tinggi_badan: data.tinggi_badan || '',
      berat_badan: data.berat_badan || '',
      lingkar_kepala: data.lingkar_kepala || '',
      waktu_tempuh: data.waktu_tempuh || '',
      jenis_tinggal: data.jenis_tinggal || 'Bersama Orang Tua',
      transportasi: data.transportasi || 'Sepeda Motor',
      penyakit_bawaan: data.penyakit_bawaan || '',
      nama_ayah_ro: data.nama_ayah || '',
      nik_ayah: data.nik_ayah || '',
      pekerjaan_ayah: data.pekerjaan_ayah || '',
      penghasilan_ayah: data.penghasilan_ayah || '',
      thn_lahir_ayah: data.thn_lahir_ayah || '',
      pendidikan_ayah: data.pendidikan_ayah || '',
      nama_ibu_ro: data.nama_ibu || '',
      nik_ibu: data.nik_ibu || '',
      pekerjaan_ibu: data.pekerjaan_ibu || '',
      penghasilan_ibu: data.penghasilan_ibu || '',
      thn_lahir_ibu: data.thn_lahir_ibu || '',
      pendidikan_ibu: data.pendidikan_ibu || '',
      nama_wali_ro: namaWaliVal || '-',
      nik_wali: hasWali ? data.nik_wali || '' : '',
      thn_lahir_wali: hasWali ? data.thn_lahir_wali || '' : '',
      pendidikan_wali: hasWali ? data.pendidikan_wali || '' : '',
      alamat_wali: hasWali ? data.alamat_wali || '' : '',
    });
  };

  const batalEdit = () => {
    setSelectedSiswa(null);
    setFormData(INITIAL_ONLINE_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.edit_nisn) {
      alert('Kesalahan Sistem: NISN target tidak ditemukan!');
      return;
    }

    const payloadUpdate = {
      nik_murid: formData.nik_murid,
      anak_ke: formData.anak_ke,
      jml_saudara: formData.jml_saudara,
      no_pip: formData.no_pip,
      no_akta: formData.no_akta,
      gol_darah: formData.gol_darah,
      tinggi_badan: formData.tinggi_badan,
      berat_badan: formData.berat_badan,
      lingkar_kepala: formData.lingkar_kepala,
      waktu_tempuh: formData.waktu_tempuh,
      jenis_tinggal: formData.jenis_tinggal,
      transportasi: formData.transportasi,
      penyakit_bawaan: formData.penyakit_bawaan,
      nik_ayah: formData.nik_ayah,
      pekerjaan_ayah: formData.pekerjaan_ayah,
      penghasilan_ayah: formData.penghasilan_ayah,
      thn_lahir_ayah: formData.thn_lahir_ayah,
      pendidikan_ayah: formData.pendidikan_ayah,
      nik_ibu: formData.nik_ibu,
      pekerjaan_ibu: formData.pekerjaan_ibu,
      penghasilan_ibu: formData.penghasilan_ibu,
      thn_lahir_ibu: formData.thn_lahir_ibu,
      pendidikan_ibu: formData.pendidikan_ibu,
      nik_wali: adaWali ? formData.nik_wali : null,
      thn_lahir_wali: adaWali ? formData.thn_lahir_wali : null,
      pendidikan_wali: adaWali ? formData.pendidikan_wali : null,
      alamat_wali: adaWali ? formData.alamat_wali : null,
    };

    const { error } = await supabase
      .from('pendaftar')
      .update(payloadUpdate)
      .eq('nisn', formData.edit_nisn);

    if (error) {
      alert('Gagal memperbarui Data Online: ' + error.message);
      console.error(error);
      return;
    }

    setModalSukses({
      nama: selectedSiswa?.nama || '-',
      no_pendaftaran: formData.edit_no_pendaftaran || '-',
    });
  };

  const tutupModalSukses = () => {
    setModalSukses(null);
    cariDataPendaftar();
    batalEdit();
  };

  return (
    <div className="font-sans text-gray-800 p-3 md:p-6 flex flex-col lg:h-screen bg-gray-100 lg:overflow-hidden">
      <div className="max-w-6xl w-full mx-auto flex flex-col h-full space-y-4">
        {/* HEADER */}
        <header className="bg-indigo-700 text-white p-3.5 rounded-lg shadow-md flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-xl font-bold">Pos 3: Data Online</h1>
            <p className="text-indigo-200 text-xs mt-0.5">
              Lengkapi data dapodik dan kependudukan siswa
            </p>
          </div>
          <Link
            to="/"
            className="bg-indigo-500 hover:bg-indigo-600 px-3.5 py-2 rounded text-sm font-semibold transition shadow"
          >
            Menu Utama
          </Link>
        </header>

        {/* KONTEN UTAMA DUA KOLOM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-grow overflow-hidden pb-2">
          {/* PANEL KIRI */}
          <div className="lg:col-span-4 bg-white p-4 rounded-lg shadow-md flex flex-col h-full overflow-hidden">
            <h2 className="font-bold text-base text-gray-800 border-b pb-2 mb-3">
              Cari Pendaftar
            </h2>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={cariNoDaftar}
                onChange={(e) => setCariNoDaftar(e.target.value.toUpperCase())}
                className="border border-gray-300 w-full px-3 py-2 text-base rounded focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input transition"
                placeholder="Nomor Pendaftaran..."
              />
              <button
                onClick={() => cariDataPendaftar(cariNoDaftar)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded font-semibold shadow transition text-sm whitespace-nowrap"
              >
                🔍 Cari
              </button>
            </div>

            <div className="bg-indigo-50 text-indigo-800 text-xs p-2.5 rounded border border-indigo-100 mb-3 leading-relaxed shrink-0">
              Ketik <strong>Nomor Pendaftaran</strong> (contoh: 27001) lalu klik
              Cari. Pilih nama dari daftar di bawah.
            </div>

            <h3 className="font-bold text-xs text-gray-600 mb-1.5 uppercase tracking-wide">
              Hasil Pencarian / 10 Terakhir:
            </h3>
            <div className="overflow-y-auto light-scroll flex-grow border rounded bg-gray-50 p-2 space-y-2 max-h-80 lg:max-h-none">
              {loadingList ? (
                <div className="text-center text-gray-500 text-sm p-4">
                  Memuat data...
                </div>
              ) : listPendaftar.length === 0 ? (
                <div className="text-center text-red-500 text-sm p-4 font-semibold">
                  Pendaftar dengan Nomor Pendaftaran tersebut tidak ditemukan.
                </div>
              ) : (
                listPendaftar.map((p) => (
                  <div
                    key={p.nisn}
                    onClick={() => pilihPendaftar(p.nisn)}
                    className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-xs hover:border-indigo-400 transition flex justify-between items-center gap-2 cursor-pointer"
                  >
                    <div className="overflow-hidden">
                      <div className="font-bold text-gray-800 text-xs truncate">
                        {p.nama}
                      </div>
                      <div className="text-[11px] text-indigo-600 font-mono font-semibold">
                        No. Daftar: {p.no_pendaftaran || '-'}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">
                        {p.asal_sekolah || 'Asal Sekolah Kosong'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="bg-indigo-100 hover:bg-indigo-600 hover:text-white text-indigo-700 px-2.5 py-1.5 rounded text-[11px] font-bold transition whitespace-nowrap border border-indigo-200"
                    >
                      Pilih
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* PANEL KANAN */}
          <div className="lg:col-span-8 bg-white rounded-lg shadow-md relative h-full flex flex-col overflow-hidden min-h-[480px]">
            {!selectedSiswa ? (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-8">
                <div className="text-5xl mb-3">📄</div>
                <h2 className="text-xl font-bold text-gray-700 mb-2">
                  Belum Ada Pendaftar yang Dipilih
                </h2>
                <p className="text-gray-500 text-sm max-w-md">
                  Silakan cari berdasarkan <strong>Nomor Pendaftaran</strong>{' '}
                  pada panel di sebelah kiri, lalu klik tombol "Pilih" untuk
                  melengkapi data online.
                </p>
              </div>
            ) : (
              <>
                <div className="bg-indigo-50 border-l-4 border-indigo-600 p-3.5 m-4 mb-0 rounded flex justify-between items-start shrink-0">
                  <div>
                    <h2 className="text-lg font-bold text-indigo-900">
                      {selectedSiswa.nama}
                    </h2>
                    <div className="text-xs text-indigo-700 font-mono mt-0.5 font-bold">
                      Nomor Pendaftaran: {selectedSiswa.no_pendaftaran} | NISN:{' '}
                      {selectedSiswa.nisn}
                    </div>
                  </div>
                  <span className="bg-indigo-200 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    Sedang Diedit
                  </span>
                </div>

                <div className="flex-grow overflow-y-auto light-scroll p-4 pt-3">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* SEGMEN A */}
                    <div className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h3 className="font-bold text-base mb-4 border-b pb-2 text-indigo-900">
                        A. Data Kependudukan & Fisik Siswa
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            Nama Lengkap (Dari Pos 1)
                          </label>
                          <input
                            type="text"
                            value={formData.nama_ro}
                            className="w-full border border-gray-300 px-3 py-2 rounded-md bg-gray-100 text-gray-600 uppercase-input text-base"
                            readOnly
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            1. NIK Murid <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={formData.nik_murid}
                            onChange={(e) =>
                              setFormData({ ...formData, nik_murid: e.target.value })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="16 Digit NIK"
                            maxLength={16}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            2. Anak ke- <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={formData.anak_ke}
                            onChange={(e) =>
                              setFormData({ ...formData, anak_ke: e.target.value })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 2"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            3. Berapa Bersaudara{' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={formData.jml_saudara}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                jml_saudara: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 3"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            4. Nomor PIP / KIP (Jika Ada)
                          </label>
                          <input
                            type="text"
                            value={formData.no_pip}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                no_pip: e.target.value.toUpperCase(),
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base"
                            placeholder="Nomor KIP/PIP"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            5. No Registrasi Akta Kelahiran
                          </label>
                          <input
                            type="text"
                            value={formData.no_akta}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                no_akta: e.target.value.toUpperCase(),
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base"
                            placeholder="Nomor Akta"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            6. Golongan Darah
                          </label>
                          <select
                            value={formData.gol_darah}
                            onChange={(e) =>
                              setFormData({ ...formData, gol_darah: e.target.value })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                          >
                            <option value="">- Pilih -</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="AB">AB</option>
                            <option value="O">O</option>
                            <option value="Belum Tahu">Belum Tahu</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            7. Tinggi Badan (cm){' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={formData.tinggi_badan}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                tinggi_badan: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 165"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            8. Berat Badan (kg){' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={formData.berat_badan}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                berat_badan: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 55"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            9. Lingkar Kepala (cm){' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={formData.lingkar_kepala}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                lingkar_kepala: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 56"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            10. Waktu dari Rumah ke Sekolah (menit)
                          </label>
                          <input
                            type="number"
                            value={formData.waktu_tempuh}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                waktu_tempuh: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            placeholder="Cth: 30"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            11. Jenis Tinggal
                          </label>
                          <select
                            value={formData.jenis_tinggal}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                jenis_tinggal: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                          >
                            <option value="Bersama Orang Tua">
                              Bersama Orang Tua
                            </option>
                            <option value="Wali">Wali</option>
                            <option value="Kost">Kost</option>
                            <option value="Asrama">Asrama</option>
                            <option value="Panti Asuhan">Panti Asuhan</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            12. Transportasi ke Sekolah
                          </label>
                          <select
                            value={formData.transportasi}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                transportasi: e.target.value,
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                          >
                            <option value="Sepeda Motor">Sepeda Motor</option>
                            <option value="Jalan Kaki">Jalan Kaki</option>
                            <option value="Kendaraan Umum">
                              Kendaraan Umum / Angkot
                            </option>
                            <option value="Sepeda">Sepeda</option>
                            <option value="Antar Jemput">Antar Jemput</option>
                            <option value="Kereta Api">Kereta Api</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            13. Penyakit Bawaan / Riwayat Kesehatan{' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={formData.penyakit_bawaan}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                penyakit_bawaan: e.target.value.toUpperCase(),
                              })
                            }
                            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base"
                            placeholder="TIDAK ADA / TULISKAN JIKA ADA"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* SEGMEN B */}
                    <div className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h3 className="font-bold text-base mb-4 border-b pb-2 text-indigo-900">
                        B. Data Orang Tua
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Ayah */}
                        <div className="border border-gray-200 bg-gray-50 p-3.5 rounded-lg space-y-3">
                          <h4 className="font-bold text-sm text-indigo-800 border-b border-indigo-200 pb-1.5">
                            Data Ayah
                          </h4>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-500 uppercase">
                              Nama Ayah (Dari Pos 1)
                            </label>
                            <input
                              type="text"
                              value={formData.nama_ayah_ro}
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-gray-100 text-gray-600 uppercase-input text-base"
                              readOnly
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              NIK Ayah <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={formData.nik_ayah}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  nik_ayah: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                              placeholder="16 Digit NIK Ayah"
                              maxLength={16}
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Pekerjaan Ayah
                            </label>
                            <input
                              type="text"
                              value={formData.pekerjaan_ayah}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  pekerjaan_ayah: e.target.value.toUpperCase(),
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base"
                              placeholder="PEKERJAAN AYAH"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Penghasilan Ayah
                            </label>
                            <select
                              value={formData.penghasilan_ayah}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  penghasilan_ayah: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            >
                              <option value="">- Pilih Penghasilan -</option>
                              <option value="Kurang dari Rp 1.000.000">
                                Kurang dari Rp 1.000.000
                              </option>
                              <option value="Rp 1.000.000 - Rp 2.000.000">
                                Rp 1.000.000 - Rp 2.000.000
                              </option>
                              <option value="Rp 2.000.000 - Rp 5.000.000">
                                Rp 2.000.000 - Rp 5.000.000
                              </option>
                              <option value="Lebih dari Rp 5.000.000">
                                Lebih dari Rp 5.000.000
                              </option>
                              <option value="Tidak Berpenghasilan">
                                Tidak Berpenghasilan
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Tahun Lahir Ayah
                            </label>
                            <input
                              type="number"
                              value={formData.thn_lahir_ayah}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  thn_lahir_ayah: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                              placeholder="Cth: 1975"
                              min={1900}
                              max={2010}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Pendidikan Ayah
                            </label>
                            <select
                              value={formData.pendidikan_ayah}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  pendidikan_ayah: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            >
                              <option value="">- Pilih Pendidikan -</option>
                              <option value="SD/Sederajat">SD/Sederajat</option>
                              <option value="SMP/Sederajat">SMP/Sederajat</option>
                              <option value="SMA/SMK/Sederajat">
                                SMA/SMK/Sederajat
                              </option>
                              <option value="D1/D2/D3">D1/D2/D3</option>
                              <option value="S1/D4">S1/D4</option>
                              <option value="S2/S3">S2/S3</option>
                              <option value="Tidak Sekolah">Tidak Sekolah</option>
                            </select>
                          </div>
                        </div>

                        {/* Ibu */}
                        <div className="border border-gray-200 bg-gray-50 p-3.5 rounded-lg space-y-3">
                          <h4 className="font-bold text-sm text-pink-800 border-b border-pink-200 pb-1.5">
                            Data Ibu
                          </h4>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-500 uppercase">
                              Nama Ibu (Dari Pos 1)
                            </label>
                            <input
                              type="text"
                              value={formData.nama_ibu_ro}
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-gray-100 text-gray-600 uppercase-input text-base"
                              readOnly
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              NIK Ibu <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={formData.nik_ibu}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  nik_ibu: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                              placeholder="16 Digit NIK Ibu"
                              maxLength={16}
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Pekerjaan Ibu
                            </label>
                            <input
                              type="text"
                              value={formData.pekerjaan_ibu}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  pekerjaan_ibu: e.target.value.toUpperCase(),
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base"
                              placeholder="PEKERJAAN IBU"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Penghasilan Ibu
                            </label>
                            <select
                              value={formData.penghasilan_ibu}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  penghasilan_ibu: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            >
                              <option value="">- Pilih Penghasilan -</option>
                              <option value="Kurang dari Rp 1.000.000">
                                Kurang dari Rp 1.000.000
                              </option>
                              <option value="Rp 1.000.000 - Rp 2.000.000">
                                Rp 1.000.000 - Rp 2.000.000
                              </option>
                              <option value="Rp 2.000.000 - Rp 5.000.000">
                                Rp 2.000.000 - Rp 5.000.000
                              </option>
                              <option value="Lebih dari Rp 5.000.000">
                                Lebih dari Rp 5.000.000
                              </option>
                              <option value="Tidak Berpenghasilan">
                                Tidak Berpenghasilan
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Tahun Lahir Ibu
                            </label>
                            <input
                              type="number"
                              value={formData.thn_lahir_ibu}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  thn_lahir_ibu: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                              placeholder="Cth: 1980"
                              min={1900}
                              max={2010}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1 text-gray-700 uppercase">
                              Pendidikan Ibu
                            </label>
                            <select
                              value={formData.pendidikan_ibu}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  pendidikan_ibu: e.target.value,
                                })
                              }
                              className="w-full border border-gray-300 px-3 py-2 rounded bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base"
                            >
                              <option value="">- Pilih Pendidikan -</option>
                              <option value="SD/Sederajat">SD/Sederajat</option>
                              <option value="SMP/Sederajat">SMP/Sederajat</option>
                              <option value="SMA/SMK/Sederajat">
                                SMA/SMK/Sederajat
                              </option>
                              <option value="D1/D2/D3">D1/D2/D3</option>
                              <option value="S1/D4">S1/D4</option>
                              <option value="S2/S3">S2/S3</option>
                              <option value="Tidak Sekolah">Tidak Sekolah</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SEGMEN C */}
                    <div className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h3 className="font-bold text-base mb-4 border-b pb-2 text-indigo-900">
                        C. Data Wali (Opsional)
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            Nama Wali (Dari Pos 1)
                          </label>
                          <input
                            type="text"
                            value={formData.nama_wali_ro}
                            className="w-full border border-gray-300 px-3 py-2 rounded bg-gray-100 text-gray-600 uppercase-input text-base"
                            readOnly
                            placeholder="-"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            NIK Wali
                          </label>
                          <input
                            type="text"
                            value={formData.nik_wali}
                            onChange={(e) =>
                              setFormData({ ...formData, nik_wali: e.target.value })
                            }
                            disabled={!adaWali}
                            className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base disabled:bg-gray-100 disabled:text-gray-400"
                            placeholder="16 Digit NIK Wali"
                            maxLength={16}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            Tahun Lahir Wali
                          </label>
                          <input
                            type="number"
                            value={formData.thn_lahir_wali}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                thn_lahir_wali: e.target.value,
                              })
                            }
                            disabled={!adaWali}
                            className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-base disabled:bg-gray-100 disabled:text-gray-400"
                            placeholder="Cth: 1970"
                            min={1900}
                            max={2010}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1 text-gray-700">
                            Pendidikan Wali
                          </label>
                          <select
                            value={formData.pendidikan_wali}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                pendidikan_wali: e.target.value,
                              })
                            }
                            disabled={!adaWali}
                            className="w-full border border-gray-300 px-3 py-2 rounded bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-base disabled:bg-gray-100 disabled:text-gray-400"
                          >
                            <option value="">- Pilih Pendidikan -</option>
                            <option value="SD/Sederajat">SD/Sederajat</option>
                            <option value="SMP/Sederajat">SMP/Sederajat</option>
                            <option value="SMA/SMK/Sederajat">
                              SMA/SMK/Sederajat
                            </option>
                            <option value="D1/D2/D3">D1/D2/D3</option>
                            <option value="S1/D4">S1/D4</option>
                            <option value="S2/S3">S2/S3</option>
                            <option value="Tidak Sekolah">Tidak Sekolah</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1 text-gray-700">
                          Alamat Wali
                        </label>
                        <input
                          type="text"
                          value={formData.alamat_wali}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              alamat_wali: e.target.value.toUpperCase(),
                            })
                          }
                          disabled={!adaWali}
                          className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none uppercase-input text-base disabled:bg-gray-100 disabled:text-gray-400"
                          placeholder="ALAMAT LENGKAP TEMPAT TINGGAL WALI"
                        />
                      </div>
                    </div>

                    <div className="pt-2 pb-2">
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 shadow-lg text-base flex justify-center items-center gap-2 transition"
                      >
                        <span>💾</span> Simpan Data Online
                      </button>
                      <button
                        type="button"
                        onClick={batalEdit}
                        className="w-full mt-2 bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-300 transition text-sm"
                      >
                        Batal / Tutup Pendaftar Ini
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal Notifikasi Sukses Simpan */}
      {modalSukses && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full text-center animate-scale-in">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <span className="text-green-600 text-2xl font-bold">✓</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Data Berhasil Disimpan!
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Perubahan data online telah berhasil diperbarui.
            </p>

            <div className="bg-gray-50 p-3.5 rounded-lg border border-gray-200 mb-6 text-left">
              <p className="text-xs text-gray-500">Nama Siswa:</p>
              <p className="font-bold text-gray-800 text-base mb-2">
                {modalSukses.nama}
              </p>

              <p className="text-xs text-gray-500">Nomor Pendaftaran:</p>
              <p className="font-mono font-bold text-indigo-700 text-lg">
                {modalSukses.no_pendaftaran}
              </p>
            </div>

            <button
              type="button"
              onClick={tutupModalSukses}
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
