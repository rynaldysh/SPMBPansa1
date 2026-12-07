import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const INITIAL_FORM = {
  no_pendaftaran: '',
  nisn: '',
  nama: '',
  jenis_pendaftar: '',
  jurusan: '',
  tempat_lahir: '',
  tgl_lahir: '',
  jk: '',
  agama: '',
  asal_sekolah_input: '',
  asal_sekolah_manual: '',
  jenjang_prestasi: '',
  peringkat_juara: '',
  alamat: '',
  rt: '',
  rw: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  hp_siswa: '',
  nama_ayah: '',
  nama_ibu: '',
  nama_wali: '',
  hp_ortu: '',
  sumber_info: '',
  nama_pembawa: '',
  alamat_pembawa: '',
  identitas_pembawa: '',
  hp_pembawa: '',
};

export default function Pos1Pendaftaran() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [cekNoDaftar, setCekNoDaftar] = useState('');
  const [filterNoDaftar, setFilterNoDaftar] = useState('');
  const [daftarSmpGlobal, setDaftarSmpGlobal] = useState([]);
  const [daftarPendaftar, setDaftarPendaftar] = useState([]);
  const [loadingTabel, setLoadingTabel] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [ketUmur, setKetUmur] = useState(null);
  const [foundDuplicateData, setFoundDuplicateData] = useState(null);
  const [successPrintModal, setSuccessPrintModal] = useState(null);
  const [printPayload, setPrintPayload] = useState(null);

  const isManualSekolahEnabled =
    formData.asal_sekolah_input.trim().toUpperCase() === 'LAINNYA';

  const muatDaftarSmp = useCallback(async () => {
    const { data, error } = await supabase
      .from('daftar_smp')
      .select('nama_smp')
      .order('nama_smp', { ascending: true });

    if (!error && data) {
      const list = data.map((item) => item.nama_smp);
      if (!list.includes('LAINNYA')) {
        list.push('LAINNYA');
      }
      setDaftarSmpGlobal(list);
      return list;
    }
    return [];
  }, []);

  const muatDaftarPendaftar = useCallback(async (searchFilter = filterNoDaftar) => {
    setLoadingTabel(true);
    let query = supabase.from('pendaftar').select('*');
    if (searchFilter.trim()) {
      query = query.ilike('no_pendaftaran', `%${searchFilter.trim()}%`);
    }
    const { data, error } = await query
      .order('no_pendaftaran', { ascending: false })
      .limit(5);

    if (!error && data) {
      setDaftarPendaftar(data);
    } else {
      setDaftarPendaftar([]);
    }
    setLoadingTabel(false);
  }, [filterNoDaftar]);

  useEffect(() => {
    muatDaftarSmp();
    muatDaftarPendaftar('');
  }, [muatDaftarSmp, muatDaftarPendaftar]);

  const hitungDanValidasiUmur = (tglLahirStr) => {
    if (!tglLahirStr) {
      setKetUmur(null);
      return false;
    }
    const birthDate = new Date(tglLahirStr);
    const today = new Date();
    let ageY = today.getFullYear() - birthDate.getFullYear();
    let ageM = today.getMonth() - birthDate.getMonth();
    let ageD = today.getDate() - birthDate.getDate();

    if (ageD < 0) {
      ageM--;
      ageD += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    if (ageM < 0) {
      ageY--;
      ageM += 12;
    }

    const teksUsia = `Usia saat ini: ${ageY} Tahun, ${ageM} Bulan, ${ageD} Hari.`;
    if (ageY < 14 || ageY > 21) {
      setKetUmur({
        valid: false,
        text: `${teksUsia} (Ditolak: Usia harus 14 - 21 Tahun)`,
      });
      setFormData((prev) => ({ ...prev, tgl_lahir: '' }));
      return false;
    } else {
      setKetUmur({
        valid: true,
        text: `${teksUsia} (Memenuhi syarat)`,
      });
      return true;
    }
  };

  const checkDuplicateName = async (namaVal = formData.nama, tglVal = formData.tgl_lahir) => {
    const namaInput = namaVal.trim().toUpperCase();
    if (!namaInput || namaInput.length < 3 || !tglVal) return;

    const { data } = await supabase
      .from('pendaftar')
      .select('*')
      .eq('nama', namaInput)
      .eq('tgl_lahir', tglVal)
      .limit(1)
      .maybeSingle();

    if (data) {
      setFoundDuplicateData(data);
    }
  };

  const populateFormWithData = (data, smpList = daftarSmpGlobal) => {
    const asalSekolahVal = data.asal_sekolah || '';
    let input1 = '';
    let input2 = '';

    if (smpList.includes(asalSekolahVal)) {
      input1 = asalSekolahVal;
    } else if (asalSekolahVal) {
      input1 = 'LAINNYA';
      input2 = asalSekolahVal;
    }

    setFormData({
      no_pendaftaran: data.no_pendaftaran || '',
      nisn: data.nisn || '',
      nama: data.nama || '',
      jenis_pendaftar: data.jenis_pendaftar || '',
      jurusan: data.jurusan || '',
      tempat_lahir: data.tempat_lahir || '',
      tgl_lahir: data.tgl_lahir || '',
      jk: data.jk || '',
      agama: data.agama || '',
      asal_sekolah_input: input1,
      asal_sekolah_manual: input2,
      jenjang_prestasi: data.jenjang_prestasi || '',
      peringkat_juara: data.peringkat_juara || '',
      alamat: data.alamat || '',
      rt: data.rt || '',
      rw: data.rw || '',
      kecamatan: data.kecamatan || '',
      kabupaten: data.kabupaten || '',
      provinsi: data.provinsi || '',
      hp_siswa: data.hp_siswa || '',
      nama_ayah: data.nama_ayah || '',
      nama_ibu: data.nama_ibu || '',
      nama_wali: data.nama_wali || '',
      hp_ortu: data.hp_ortu || '',
      sumber_info: data.sumber_info || '',
      nama_pembawa: data.nama_pembawa || '',
      alamat_pembawa: data.alamat_pembawa || '',
      identitas_pembawa: data.identitas_pembawa || '',
      hp_pembawa: data.hp_pembawa || '',
    });

    if (data.tgl_lahir) {
      hitungDanValidasiUmur(data.tgl_lahir);
    }
  };

  const refreshDataPos1 = async () => {
    setRefreshing(true);
    setFormData(INITIAL_FORM);
    setCekNoDaftar('');
    setFilterNoDaftar('');
    setKetUmur(null);
    await muatDaftarSmp();
    await muatDaftarPendaftar('');
    setTimeout(() => setRefreshing(false), 500);
  };

  const cariDataByNoDaftar = async () => {
    const noDaftarCari = cekNoDaftar.trim().toUpperCase();
    if (!noDaftarCari) {
      alert('Masukkan Nomor Pendaftaran!');
      return;
    }
    const { data } = await supabase
      .from('pendaftar')
      .select('*')
      .eq('no_pendaftaran', noDaftarCari)
      .maybeSingle();

    if (data) {
      populateFormWithData(data);
      alert('Data ditemukan dan dimuat ke form.');
    } else {
      alert('Data dengan Nomor Pendaftaran tersebut tidak ditemukan.');
    }
  };

  const generateNomorPendaftaranBaru = async () => {
    const { data } = await supabase
      .from('pendaftar')
      .select('no_pendaftaran')
      .like('no_pendaftaran', '27%')
      .order('no_pendaftaran', { ascending: false })
      .limit(1)
      .maybeSingle();

    let noBaru = '27001';
    if (data && data.no_pendaftaran) {
      const urutanTerakhir = parseInt(data.no_pendaftaran.substring(2), 10);
      const urutanBaru = urutanTerakhir + 1;
      noBaru = '27' + String(urutanBaru).padStart(3, '0');
    }
    return noBaru;
  };

  const cetakDataLangsung = (payload) => {
    setPrintPayload(payload);
    setTimeout(() => {
      window.print();
    }, 350);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.tgl_lahir) {
      alert('Tanggal Lahir wajib diisi dengan rentang usia 14-21 tahun.');
      return;
    }

    let noDaftar = formData.no_pendaftaran;
    if (!noDaftar) {
      noDaftar = await generateNomorPendaftaranBaru();
    }

    const valInput1 = formData.asal_sekolah_input.trim().toUpperCase();
    let finalAsalSekolah = '';

    if (!valInput1) {
      alert('Asal Sekolah wajib diisi!');
      return;
    }

    if (valInput1 === 'LAINNYA') {
      const valInput2 = formData.asal_sekolah_manual.trim().toUpperCase();
      if (!valInput2) {
        alert('Silakan ketik nama sekolah baru pada kolom kedua!');
        return;
      }
      finalAsalSekolah = valInput2.replace(/\s+/g, ' ');

      const { data: existingSmp } = await supabase
        .from('daftar_smp')
        .select('*')
        .ilike('nama_smp', finalAsalSekolah)
        .maybeSingle();

      if (existingSmp) {
        finalAsalSekolah = existingSmp.nama_smp;
      } else {
        await supabase.from('daftar_smp').insert({ nama_smp: finalAsalSekolah });
      }
    } else {
      finalAsalSekolah = valInput1;
    }

    const payload = {
      no_pendaftaran: noDaftar,
      nisn: formData.nisn,
      nama: formData.nama,
      jenis_pendaftar: formData.jenis_pendaftar,
      jurusan: formData.jurusan,
      tempat_lahir: formData.tempat_lahir,
      tgl_lahir: formData.tgl_lahir,
      jk: formData.jk,
      agama: formData.agama,
      asal_sekolah: finalAsalSekolah,
      jenjang_prestasi: formData.jenjang_prestasi,
      peringkat_juara: formData.peringkat_juara,
      alamat: formData.alamat,
      rt: formData.rt,
      rw: formData.rw,
      kecamatan: formData.kecamatan,
      kabupaten: formData.kabupaten,
      provinsi: formData.provinsi,
      hp_siswa: formData.hp_siswa,
      nama_ayah: formData.nama_ayah,
      nama_ibu: formData.nama_ibu,
      nama_wali: formData.nama_wali,
      hp_ortu: formData.hp_ortu,
      sumber_info: formData.sumber_info,
      nama_pembawa: formData.nama_pembawa,
      alamat_pembawa: formData.alamat_pembawa,
      identitas_pembawa: formData.identitas_pembawa,
      hp_pembawa: formData.hp_pembawa,
    };

    const { error } = await supabase
      .from('pendaftar')
      .upsert(payload, { onConflict: 'nisn' });

    if (error) {
      alert('Gagal menyimpan ke database Supabase: ' + error.message);
      console.error(error);
      return;
    }

    setSuccessPrintModal(payload);
    setFormData(INITIAL_FORM);
    setKetUmur(null);
    await muatDaftarSmp();
    await muatDaftarPendaftar();
  };

  // Format data untuk Print Area
  const getPrintData = (p) => {
    if (!p) return null;
    const waktuInput = p.created_at ? new Date(p.created_at) : new Date();
    const dd = String(waktuInput.getDate()).padStart(2, '0');
    const mm = String(waktuInput.getMonth() + 1).padStart(2, '0');
    const yyyy = waktuInput.getFullYear();
    const hh = String(waktuInput.getHours()).padStart(2, '0');
    const min = String(waktuInput.getMinutes()).padStart(2, '0');
    const ss = String(waktuInput.getSeconds()).padStart(2, '0');

    const dateWaktuStr = `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
    const tanggalText = waktuInput.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    let tglLahirFormat = '';
    if (p.tgl_lahir) {
      const parts = p.tgl_lahir.split('-');
      tglLahirFormat = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    const alamat1 = `Desa/Jalan ${p.alamat || '-'} Rt. ${p.rt || '-'} Rw. ${p.rw || '-'}`;
    const alamat2 = `Kecamatan ${p.kecamatan || '-'} Kabupaten ${p.kabupaten || '-'}`;

    return {
      dateWaktuStr,
      tanggalText,
      noNisn: `${p.no_pendaftaran || '-'} / ${p.nisn || '-'}`,
      jurusan: p.jurusan || '-',
      jenis: p.jenis_pendaftar || '-',
      nama: p.nama || '-',
      ttl: `${p.tempat_lahir || '-'}, ${tglLahirFormat}`,
      jkAgama: `${p.jk || '-'} / ${p.agama || '-'}`,
      jk: p.jk || '-',
      agama: p.agama || '-',
      sekolahNisn: `${p.asal_sekolah || '-'} / ${p.nisn || '-'}`,
      alamat1,
      alamat2,
      alamatGabung: `${alamat1}, ${alamat2}`,
      hpSiswa: p.hp_siswa || '-',
      ortuTabel: `${p.nama_ayah || '-'} / ${p.nama_ibu || '-'}`,
      ortuGabung: `Ayah : ${p.nama_ayah || '-'}      Ibu : ${p.nama_ibu || '-'}`,
      hpOrtu: p.hp_ortu || '-',
      jenjangPrestasi: p.jenjang_prestasi || '',
      peringkatJuara: p.peringkat_juara || '',
      sekolah: p.asal_sekolah || '-',
      hasReferral: Boolean(p.nama_pembawa && p.nama_pembawa.trim() !== ''),
      referralText: `Siswa/Alumni Pansa, ${p.alamat_pembawa || '-'}, ${p.nama_pembawa}, ${p.hp_pembawa || '-'}`,
      noDaftar: p.no_pendaftaran || '-',
    };
  };

  const pInfo = getPrintData(printPayload);

  return (
    <div className="bg-gray-100 min-h-screen text-gray-800 font-sans p-4 md:p-8 print:p-0 print:bg-white">
      <div className="max-w-5xl mx-auto no-print space-y-8">
        <header className="bg-blue-700 text-white p-4 rounded-t-lg shadow-md flex justify-between items-center">
          <h1 className="text-xl font-bold">Pos 1: Pendaftaran</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={refreshDataPos1}
              disabled={refreshing}
              className="bg-blue-600 hover:bg-blue-800 px-3.5 py-2 rounded text-sm font-semibold transition shadow flex items-center gap-1.5 border border-blue-500 disabled:opacity-60"
            >
              <span className={refreshing ? 'animate-spin inline-block' : ''}>🔄</span> Refresh
            </button>
            <Link
              to="/"
              className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded text-sm font-semibold transition"
            >
              Menu Utama
            </Link>
          </div>
        </header>

        {/* FORM PENDAFTARAN */}
        <section className="bg-white p-6 rounded-b-lg shadow-md relative">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-blue-50 p-4 border border-blue-200 rounded-md">
              <label className="block text-sm font-bold text-blue-900 mb-2">
                Cek Data Lama (Berdasarkan Nomor Pendaftaran)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cekNoDaftar}
                  onChange={(e) => setCekNoDaftar(e.target.value.toUpperCase())}
                  className="border border-gray-300 p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none uppercase-input"
                  placeholder="Masukkan Nomor Pendaftaran (Contoh: 27001)..."
                />
                <button
                  type="button"
                  onClick={cariDataByNoDaftar}
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-semibold shadow transition whitespace-nowrap"
                >
                  Cari Data
                </button>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded border">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="font-bold text-gray-700">Informasi Akademik</h3>
                <div className="text-sm font-bold text-blue-800 bg-blue-100 px-3 py-1 rounded">
                  No. Daftar:{' '}
                  <span>{formData.no_pendaftaran || 'Otomatis saat disimpan'}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Jenis Pendaftar <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.jenis_pendaftar}
                    onChange={(e) =>
                      setFormData({ ...formData, jenis_pendaftar: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                    required
                  >
                    <option value="">-- Pilih Jenis Pendaftar --</option>
                    <option value="Siswa Baru">Siswa Baru</option>
                    <option value="Pindahan">Pindahan</option>
                    <option value="Mengulang">Mengulang</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Jurusan Pilihan <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.jurusan}
                    onChange={(e) =>
                      setFormData({ ...formData, jurusan: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                    required
                  >
                    <option value="">-- Pilih Jurusan Pilihan --</option>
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
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded border">
              <h3 className="font-bold text-gray-700 mb-4 border-b pb-2">
                Identitas Siswa
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value.toUpperCase() })
                  }
                  onBlur={() => checkDuplicateName()}
                  className="w-full border border-gray-300 p-2 rounded uppercase-input"
                  placeholder="Masukkan nama lengkap siswa..."
                  required
                  autoComplete="off"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1">
                  NISN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.nisn}
                  onChange={(e) =>
                    setFormData({ ...formData, nisn: e.target.value.toUpperCase() })
                  }
                  className="w-full border border-gray-300 p-2 rounded uppercase-input"
                  placeholder="Masukkan nomor NISN..."
                  required
                />
                <p className="text-xs text-red-500 mt-1">
                  *Jika tidak ada NISN, gabungkan NAMA dan TGL LAHIR (Contoh:
                  BUDI_12052000)
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Tempat Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.tempat_lahir}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        tempat_lahir: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Contoh: KUTOARJO"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.tgl_lahir}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, tgl_lahir: val });
                      const ok = hitungDanValidasiUmur(val);
                      if (ok) checkDuplicateName(formData.nama, val);
                    }}
                    className="w-full border border-gray-300 p-2 rounded"
                    required
                  />
                  <p className="text-xs mt-1 min-h-[16px]">
                    {ketUmur && (
                      <span
                        className={
                          ketUmur.valid
                            ? 'text-green-600 font-bold'
                            : 'text-red-600 font-bold'
                        }
                      >
                        {ketUmur.text}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Jenis Kelamin <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.jk}
                    onChange={(e) => setFormData({ ...formData, jk: e.target.value })}
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                    required
                  >
                    <option value="">-- Pilih Jenis Kelamin --</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Agama <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.agama}
                    onChange={(e) =>
                      setFormData({ ...formData, agama: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                    required
                  >
                    <option value="">-- Pilih Agama --</option>
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                    <option value="Konghucu">Konghucu</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Asal Sekolah (Pilih / Ketik Huruf / Angka){' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    list="list_smp"
                    value={formData.asal_sekolah_input}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setFormData({
                        ...formData,
                        asal_sekolah_input: val,
                        asal_sekolah_manual:
                          val.trim() === 'LAINNYA' ? formData.asal_sekolah_manual : '',
                      });
                    }}
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Ketik nama atau angka sekolah..."
                    required
                    autoComplete="off"
                  />
                  <datalist id="list_smp">
                    {daftarSmpGlobal.map((nama, idx) => (
                      <option key={idx} value={nama} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Nama Sekolah Lainnya (Jika Pilih Lainnya)
                  </label>
                  <input
                    type="text"
                    value={formData.asal_sekolah_manual}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        asal_sekolah_manual: e.target.value.toUpperCase(),
                      })
                    }
                    disabled={!isManualSekolahEnabled}
                    required={isManualSekolahEnabled}
                    className={`w-full border border-gray-300 p-2 rounded uppercase-input ${
                      isManualSekolahEnabled ? 'bg-white' : 'bg-gray-100'
                    }`}
                    placeholder="Terbuka jika kolom 1 memilih LAINNYA..."
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded border">
              <h3 className="font-bold text-gray-700 mb-4 border-b pb-2">
                Data Prestasi (Opsional)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Jenjang Prestasi
                  </label>
                  <input
                    type="text"
                    value={formData.jenjang_prestasi}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        jenjang_prestasi: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Contoh: Kabupaten / Provinsi / Nasional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Peringkat / Juara
                  </label>
                  <input
                    type="text"
                    value={formData.peringkat_juara}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        peringkat_juara: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Contoh: Juara 1 Lomba Atletik"
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded border">
              <h3 className="font-bold text-gray-700 mb-4 border-b pb-2">
                Alamat & Data Orang Tua/Wali
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1">
                  Alamat (Jalan/Dusun) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.alamat}
                  onChange={(e) =>
                    setFormData({ ...formData, alamat: e.target.value.toUpperCase() })
                  }
                  className="w-full border border-gray-300 p-2 rounded mb-2 uppercase-input"
                  placeholder="Nama Jalan / Dusun"
                  required
                />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
                  <input
                    type="text"
                    value={formData.rt}
                    onChange={(e) =>
                      setFormData({ ...formData, rt: e.target.value.toUpperCase() })
                    }
                    className="border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="RT"
                    required
                  />
                  <input
                    type="text"
                    value={formData.rw}
                    onChange={(e) =>
                      setFormData({ ...formData, rw: e.target.value.toUpperCase() })
                    }
                    className="border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="RW"
                    required
                  />
                  <input
                    type="text"
                    value={formData.kecamatan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kecamatan: e.target.value.toUpperCase(),
                      })
                    }
                    className="border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Kecamatan"
                    required
                  />
                  <input
                    type="text"
                    value={formData.kabupaten}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kabupaten: e.target.value.toUpperCase(),
                      })
                    }
                    className="border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Kabupaten"
                    required
                  />
                </div>
                <input
                  type="text"
                  value={formData.provinsi}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      provinsi: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full border border-gray-300 p-2 rounded uppercase-input"
                  placeholder="Provinsi"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Nama Ayah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nama_ayah}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_ayah: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Nama Ayah Kandung"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Nama Ibu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nama_ibu}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_ibu: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Nama Ibu Kandung"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Nama Wali
                  </label>
                  <input
                    type="text"
                    value={formData.nama_wali}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_wali: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Nama Wali (Jika ada)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    No. HP / WA Siswa <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.hp_siswa}
                    onChange={(e) =>
                      setFormData({ ...formData, hp_siswa: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded"
                    placeholder="Contoh: 081234567890"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    No. HP Ortu/Wali <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.hp_ortu}
                    onChange={(e) =>
                      setFormData({ ...formData, hp_ortu: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded"
                    placeholder="Contoh: 081234567890"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Mengetahui Info Dari <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.sumber_info}
                    onChange={(e) =>
                      setFormData({ ...formData, sumber_info: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                    required
                  >
                    <option value="">-- Pilih Sumber Info --</option>
                    <option value="Presentasi SPMB di Sekolah">
                      Presentasi SPMB di Sekolah
                    </option>
                    <option value="Sosial Media">Sosial Media</option>
                    <option value="Siswa/Alumni Pansa">Siswa/Alumni Pansa</option>
                    <option value="Keinginan sendiri">Keinginan sendiri</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded border border-blue-200">
              <h3 className="font-bold text-blue-900 mb-4 border-b border-blue-200 pb-2">
                Data Referral (Pembawa Pendaftar)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Nama Pembawa (Opsional)
                  </label>
                  <input
                    type="text"
                    value={formData.nama_pembawa}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_pembawa: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded uppercase-input"
                    placeholder="Nama siswa/guru pembawa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    No HP Pembawa
                  </label>
                  <input
                    type="tel"
                    value={formData.hp_pembawa}
                    onChange={(e) =>
                      setFormData({ ...formData, hp_pembawa: e.target.value })
                    }
                    className="w-full border border-gray-300 p-2 rounded"
                    placeholder="No HP pembawa"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Kelas/Alamat Pembawa
                  </label>
                  <input
                    type="text"
                    value={formData.alamat_pembawa}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        alamat_pembawa: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded"
                    placeholder="Kelas atau alamat pembawa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Identitas Pembawa
                  </label>
                  <select
                    value={formData.identitas_pembawa}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        identitas_pembawa: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 p-2 rounded bg-white"
                  >
                    <option value="">-- Pilih Identitas --</option>
                    <option value="Siswa">Siswa</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Guru/Karyawan">Guru/Karyawan</option>
                    <option value="Warga sekitar">Warga sekitar</option>
                    <option value="Inisiatif sendiri">Inisiatif sendiri</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-700 shadow-md text-lg"
              >
                Simpan Data Pendaftaran
              </button>
            </div>
          </form>
        </section>

        {/* TABEL REKAP PENDAFTAR */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4 border-b pb-3 gap-2">
            <h3 className="font-bold text-gray-700 text-lg">
              Daftar Pendaftar (Maks. 5 Terbaru)
            </h3>
            <div className="flex gap-2 w-full md:w-auto">
              <input
                type="text"
                value={filterNoDaftar}
                onChange={(e) => setFilterNoDaftar(e.target.value.toUpperCase())}
                className="border border-gray-300 px-3 py-1.5 rounded text-sm uppercase-input w-full md:w-64"
                placeholder="Cari No. Pendaftaran..."
              />
              <button
                onClick={() => muatDaftarPendaftar(filterNoDaftar)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-semibold shadow whitespace-nowrap"
              >
                🔍 Cari
              </button>
            </div>
          </div>
          <div className="overflow-x-auto border rounded shadow-sm">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="p-3">No. Daftar</th>
                  <th className="p-3">NISN</th>
                  <th className="p-3">Nama Lengkap</th>
                  <th className="p-3">Jurusan</th>
                  <th className="p-3 text-center">Aksi Cetak</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loadingTabel ? (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">
                      Memuat data...
                    </td>
                  </tr>
                ) : daftarPendaftar.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">
                      Tidak ada data pendaftar ditemukan.
                    </td>
                  </tr>
                ) : (
                  daftarPendaftar.map((row) => (
                    <tr key={row.nisn || row.no_pendaftaran} className="hover:bg-gray-50">
                      <td className="p-3 font-bold text-blue-800">
                        {row.no_pendaftaran || '-'}
                      </td>
                      <td className="p-3 font-mono">{row.nisn}</td>
                      <td className="p-3 font-bold">{row.nama}</td>
                      <td className="p-3 text-xs">{row.jurusan || '-'}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => cetakDataLangsung(row)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold shadow transition"
                        >
                          🖨️ Cetak Form
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Modal Peringatan Duplikat Nama */}
      {foundDuplicateData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 no-print">
          <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full text-center animate-scale-in">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Peringatan: Nama & Tanggal Lahir Sama
            </h2>
            <p className="text-base text-gray-600 mb-8">
              Data dengan nama dan tanggal lahir yang sama sudah terdaftar! Anda{' '}
              <strong>wajib mengedit data yang sudah ada</strong> atas nama: <br />
              <span className="text-lg font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded inline-block mt-2">
                {foundDuplicateData.nama} (Lahir: {foundDuplicateData.tgl_lahir})
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                populateFormWithData(foundDuplicateData);
                setFoundDuplicateData(null);
              }}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition w-full"
            >
              Ya, Buka dan Edit Data
            </button>
          </div>
        </div>
      )}

      {/* Modal Sukses Simpan & Cetak */}
      {successPrintModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 no-print">
          <div className="bg-white p-10 rounded-xl shadow-2xl max-w-md w-full text-center animate-scale-in">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <span className="text-green-600 text-2xl">✓</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Data Berhasil Disimpan!
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              Pendaftar baru telah ditambahkan ke sistem.
            </p>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 text-left">
              <p className="text-sm text-gray-500">Nama Pendaftar:</p>
              <p className="text-lg font-bold text-gray-800 mb-2">
                {successPrintModal.nama}
              </p>

              <p className="text-sm text-gray-500">Nomor Pendaftaran:</p>
              <p className="text-xl font-mono font-bold text-blue-700">
                {successPrintModal.no_pendaftaran}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => cetakDataLangsung(successPrintModal)}
                className="flex-1 bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition"
              >
                🖨️ Cetak Formulir
              </button>
              <button
                type="button"
                onClick={() => setSuccessPrintModal(null)}
                className="flex-1 bg-red-500 text-white font-semibold py-2.5 rounded-lg hover:bg-red-600 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AREA CETAK 2 HALAMAN A4 */}
      {pInfo && (
        <div id="printArea" className="hidden">
          <div className="page-sheet">
            <div style={{ textAlign: 'center', marginBottom: '5px' }}>
              <img
                src="https://lh3.googleusercontent.com/d/1Yypgj6ns2keiS17HtN4vTO_Rn6ATkBhd"
                alt="Kop Sekolah"
                style={{
                  maxHeight: '3.5cm',
                  width: 'auto',
                  maxWidth: '100%',
                  display: 'inline-block',
                }}
              />
            </div>

            <div
              style={{
                textAlign: 'center',
                fontWeight: 'bold',
                fontSize: '12pt',
                marginBottom: '4px',
                lineHeight: 1.2,
              }}
            >
              BIODATA CALON MURID BARU SMK PANCASILA 1 KUTOARJO
              <br />
              TAHUN AJARAN 2027/2028
            </div>

            <div style={{ marginBottom: '4px', fontSize: '11pt' }}>
              Tanggal Input Online: <span>{pInfo.dateWaktuStr}</span>
            </div>

            <table className="print-table">
              <tbody>
                <tr>
                  <td colSpan="3" className="print-header-bg">
                    INFO PENDAFTARAN
                  </td>
                </tr>
                <tr>
                  <td style={{ width: '5%', textAlign: 'center' }}>1</td>
                  <td style={{ width: '33%' }}>Nomor Pendaftaran / NISN</td>
                  <td>{pInfo.noNisn}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>2</td>
                  <td>Jurusan</td>
                  <td>{pInfo.jurusan}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>3</td>
                  <td>Jenis Pendaftaran</td>
                  <td>{pInfo.jenis}</td>
                </tr>

                <tr>
                  <td colSpan="3" className="print-header-bg">
                    DATA CALON MURID BARU
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>4</td>
                  <td>Nama Lengkap</td>
                  <td>{pInfo.nama}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>5</td>
                  <td>Tempat / Tanggal Lahir</td>
                  <td>{pInfo.ttl}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>6</td>
                  <td>Jenis Kelamin/ Agama</td>
                  <td>{pInfo.jkAgama}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>7</td>
                  <td>Alamat</td>
                  <td>{pInfo.alamat1}</td>
                </tr>
                <tr>
                  <td style={{ borderTop: 'none', borderBottom: 'none' }}></td>
                  <td style={{ borderTop: 'none', borderBottom: 'none' }}></td>
                  <td>{pInfo.alamat2}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>8</td>
                  <td>Nomor HP / Whatsapp</td>
                  <td>{pInfo.hpSiswa}</td>
                </tr>

                <tr>
                  <td colSpan="3" className="print-header-bg">
                    DATA ORANG TUA
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>9</td>
                  <td>Nama Ayah / Nama Ibu</td>
                  <td>{pInfo.ortuTabel}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>10</td>
                  <td>Nomor HP / Whatsapp (Ortu)</td>
                  <td>{pInfo.hpOrtu}</td>
                </tr>

                <tr>
                  <td colSpan="3" className="print-header-bg">
                    DATA PRESTASI
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>11</td>
                  <td>Jenjang Prestasi</td>
                  <td>{pInfo.jenjangPrestasi}</td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>12</td>
                  <td>Peringkat / Juara</td>
                  <td>{pInfo.peringkatJuara}</td>
                </tr>

                <tr>
                  <td colSpan="3" className="print-header-bg">
                    DATA LAINYA
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: 'center' }}>13</td>
                  <td>Asal Sekolah</td>
                  <td>{pInfo.sekolah}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '10pt', fontSize: '11pt' }}>
              {pInfo.hasReferral && (
                <div style={{ float: 'left', width: '60%' }}>
                  <span style={{ fontWeight: 'bold' }}>
                    Informasi Pendaftaran:
                  </span>
                  <br />
                  <span>{pInfo.referralText}</span>
                </div>
              )}
              <div style={{ float: 'right', width: '220px', textAlign: 'left' }}>
                Kutoarjo, <span>{pInfo.tanggalText}</span>
                <br />
                Panitia SPMB 2027
                <br />
                <div style={{ marginTop: '2.2cm' }}>
                  ..........................................
                </div>
              </div>
              <div style={{ clear: 'both' }}></div>
            </div>

            <div style={{ marginTop: '15pt', fontSize: '11pt' }}>
              <div style={{ marginBottom: '2pt' }}>Disetujui</div>
              <table
                className="print-table"
                style={{ textAlign: 'center', marginBottom: '5px' }}
              >
                <tbody>
                  <tr>
                    <td
                      style={{
                        width: '20%',
                        height: '75px',
                        verticalAlign: 'top',
                        paddingTop: '5px',
                      }}
                    >
                      Sie. Pendaftaran
                    </td>
                    <td
                      style={{
                        width: '20%',
                        verticalAlign: 'top',
                        paddingTop: '5px',
                      }}
                    >
                      Sie. Minbak
                    </td>
                    <td
                      style={{
                        width: '20%',
                        verticalAlign: 'top',
                        paddingTop: '5px',
                      }}
                    >
                      Sie. Data Online
                    </td>
                    <td
                      style={{
                        width: '20%',
                        verticalAlign: 'top',
                        paddingTop: '5px',
                      }}
                    >
                      Sie. Verifikasi
                    </td>
                    <td
                      style={{
                        width: '20%',
                        verticalAlign: 'top',
                        paddingTop: '5px',
                      }}
                    >
                      Ukur baju
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              style={{ marginTop: '5pt', fontSize: '11pt', lineHeight: 1.5 }}
            >
              Catatan:
              <br />
              .......................................................................................................................
              <br />
              .......................................................................................................................
            </div>
          </div>

          <div className="page-sheet">
            {[
              { label: 'Lembar 1', target: 'Untuk Pendaftar' },
              { label: 'Lembar 2', target: 'Untuk PANITIA', isSecond: true },
            ].map((lembar, i) => (
              <React.Fragment key={i}>
                {lembar.isSecond && <div className="dashed-divider"></div>}
                <div className="half-page">
                  <img
                    src="https://lh3.googleusercontent.com/d/1SpyTxQzur32AjYNgbboaGxnjaEHRkOCS"
                    alt="Watermark"
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '80%',
                      opacity: 0.12,
                      pointerEvents: 'none',
                      zIndex: -1,
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '5px',
                    }}
                  >
                    <div style={{ width: '25%' }}>
                      <div style={{ fontSize: '11pt', marginBottom: '5px' }}>
                        {lembar.label}
                        <br />
                        <span style={{ fontWeight: 'bold' }}>
                          {lembar.target}
                        </span>
                      </div>
                      <img
                        src="https://lh3.googleusercontent.com/d/1BRFdBXyEP8owXLjOl0wUPDgsj7YuolQI"
                        alt="Logo"
                        style={{ width: '65px', height: 'auto' }}
                      />
                    </div>
                    <div
                      style={{
                        width: '50%',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        fontSize: '11pt',
                        lineHeight: 1.2,
                        paddingTop: '30px',
                      }}
                    >
                      FORMULIR PENDAFTARAN
                      <br />
                      CALON MURID BARU SMK PANCASILA 1 KUTOARJO
                      <br />
                      TAHUN PELAJARAN 2027/2028
                    </div>
                    <div style={{ width: '25%', textAlign: 'right' }}>
                      <img
                        src="https://lh3.googleusercontent.com/d/1cB3brK0UqWc0AZP9c_5X6O-oPKn1KuhG"
                        alt="Logo Kanan"
                        style={{ height: '38px', marginBottom: '5px' }}
                      />
                      <br />
                      <span style={{ fontSize: '10pt' }}>
                        NOMOR PENDAFTARAN
                      </span>
                      <br />
                      <span style={{ fontSize: '14pt', fontWeight: 'bold' }}>
                        {pInfo.noDaftar}
                      </span>
                    </div>
                  </div>

                  <table
                    style={{
                      width: '100%',
                      fontSize: '11pt',
                      border: 'none',
                      lineHeight: 1.25,
                    }}
                  >
                    <tbody>
                      <tr>
                        <td
                          style={{
                            width: '190px',
                            border: 'none',
                            padding: '1px',
                          }}
                        >
                          Nama Calon Peserta Didik
                        </td>
                        <td
                          style={{
                            width: '10px',
                            border: 'none',
                            padding: '1px',
                          }}
                        >
                          :
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.nama}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          Tempat / Tanggal Lahir
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.ttl}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          Jenis Kelamin
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.jk}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>Agama</td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.agama}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          Sekolah Asal / NISN
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.sekolahNisn}
                        </td>
                      </tr>
                      <tr>
                        <td
                          style={{
                            verticalAlign: 'top',
                            border: 'none',
                            padding: '1px',
                          }}
                        >
                          Alamat Rumah
                        </td>
                        <td
                          style={{
                            verticalAlign: 'top',
                            border: 'none',
                            padding: '1px',
                          }}
                        >
                          :
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.alamatGabung}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          NO HP / WA
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.hpSiswa}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          Nama Orang Tua
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.ortuGabung}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ border: 'none', padding: '1px' }}>
                          Konsentrasi Keahlian *)
                        </td>
                        <td style={{ border: 'none', padding: '1px' }}>:</td>
                        <td style={{ border: 'none', padding: '1px' }}>
                          {pInfo.jurusan}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <table
                    style={{
                      width: '100%',
                      border: 'none',
                      marginTop: '15px',
                    }}
                  >
                    <tbody>
                      <tr>
                        <td
                          style={{
                            verticalAlign: 'top',
                            border: 'none',
                            padding: 0,
                          }}
                        >
                          <div
                            style={{
                              border: '2px solid black',
                              width: '240px',
                              height: '80px',
                              textAlign: 'center',
                              paddingTop: '5px',
                              fontWeight: 'bold',
                              fontSize: '11pt',
                            }}
                          >
                            <u>Wawancara & ukur Baju</u>
                          </div>
                          <div style={{ marginTop: '10px', fontSize: '10pt' }}>
                            Ket:
                          </div>
                          <div style={{ marginTop: '20px', fontSize: '10pt' }}>
                            INFORMASI PPDB
                            <br />
                            0895 3210 10863
                          </div>
                        </td>
                        <td
                          style={{
                            verticalAlign: 'bottom',
                            textAlign: 'center',
                            border: 'none',
                            padding: 0,
                          }}
                        >
                          <div
                            style={{
                              border: '1px dashed black',
                              width: '2.2cm',
                              height: '3cm',
                              margin: '0 auto',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '10pt',
                            }}
                          >
                            Pas Foto
                            <br />
                            3x4
                          </div>
                        </td>
                        <td
                          style={{
                            verticalAlign: 'top',
                            textAlign: 'right',
                            border: 'none',
                            padding: 0,
                          }}
                        >
                          <div
                            style={{
                              textAlign: 'left',
                              display: 'inline-block',
                              width: '190px',
                              fontSize: '11pt',
                            }}
                          >
                            Kutoarjo, <span>{pInfo.tanggalText}</span>
                            <br />
                            Panitia SPMB 2027
                            <br />
                            <div style={{ marginTop: '2.2cm' }}>
                              ................................................
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
