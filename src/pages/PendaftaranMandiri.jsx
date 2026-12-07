import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const INITIAL_FORM = {
  nama_lengkap: '',
  nisn: '',
  nik: '',
  jenis_kelamin: 'Laki-laki',
  tempat_lahir: '',
  tanggal_lahir: '',
  agama: 'Islam',
  alamat: '',
  no_hp: '',
  asal_sekolah: '',
  nama_ayah: '',
  nama_ibu: '',
  no_hp_ortu: '',
  jurusan_pilihan_1: '',
  jurusan_pilihan_2: '',
};

const DAFTAR_JURUSAN = [
  'Teknik Kendaraan Ringan (TKR)',
  'Teknik Sepeda Motor (TSM)',
  'Teknik Pemesinan (TP)',
  'Teknik Komputer dan Jaringan (TKJ)',
  'Teknik Instalasi Tenaga Listrik (TITL)',
];

function hitungUsia(tanggalLahir) {
  if (!tanggalLahir) return 0;
  const today = new Date();
  const birthDate = new Date(tanggalLahir);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
}

export default function PendaftaranMandiri() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const generateNomorPendaftaran = async () => {
    const { data, error } = await supabase
      .from('pendaftar')
      .select('no_pendaftaran')
      .like('no_pendaftaran', '27%')
      .order('no_pendaftaran', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0 || !data[0].no_pendaftaran) {
      return '27001';
    }

    const lastNumber = parseInt(data[0].no_pendaftaran, 10);
    if (Number.isNaN(lastNumber)) {
      return '27001';
    }

    return String(lastNumber + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const namaClean = formData.nama_lengkap.trim();
    if (!namaClean) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }

    // Validasi rentang usia 14 - 21 tahun
    const usia = hitungUsia(formData.tanggal_lahir);
    if (usia < 14 || usia > 21) {
      setErrorMsg(
        `Usia pendaftar (${usia} tahun) harus berada dalam rentang 14 sampai 21 tahun.`
      );
      return;
    }

    if (!formData.jurusan_pilihan_1) {
      setErrorMsg('Silakan pilih Kompetensi Keahlian Pilihan 1.');
      return;
    }

    setLoading(true);
    try {
      // Cek duplikasi berdasarkan Nama Lengkap & Tanggal Lahir
      const { data: existing, error: dupError } = await supabase
        .from('pendaftar')
        .select('id, no_pendaftaran, nama_lengkap')
        .ilike('nama_lengkap', namaClean)
        .eq('tanggal_lahir', formData.tanggal_lahir);

      if (dupError) throw dupError;

      if (existing && existing.length > 0) {
        setErrorMsg(
          `Data atas nama "${existing[0].nama_lengkap}" dengan tanggal lahir tersebut sudah terdaftar (No. Pendaftaran: ${existing[0].no_pendaftaran}).`
        );
        setLoading(false);
        return;
      }

      const noPendaftaranBaru = await generateNomorPendaftaran();

      const payload = {
        ...formData,
        nama_lengkap: namaClean.toUpperCase(),
        tempat_lahir: formData.tempat_lahir.trim().toUpperCase(),
        asal_sekolah: formData.asal_sekolah.trim().toUpperCase(),
        no_pendaftaran: noPendaftaranBaru,
        jalur_pendaftaran: 'Mandiri Online',
        status_verifikasi: 'Menunggu Verifikasi',
      };

      const { data: inserted, error: insertError } = await supabase
        .from('pendaftar')
        .insert([payload])
        .select()
        .single();

      if (insertError) throw insertError;

      setSuccessData(inserted || payload);
      setFormData(INITIAL_FORM);
    } catch (err) {
      console.error('Error pendaftaran mandiri:', err);
      setErrorMsg(
        err.message || 'Terjadi kesalahan saat menyimpan data pendaftaran.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-3xl">
            ✅
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Simpan atau tangkap layar bukti nomor pendaftaran berikut untuk
              tahap daftar ulang di sekolah.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 text-left">
            <div className="text-center pb-3 border-b border-slate-800">
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Nomor Pendaftaran
              </span>
              <p className="text-3xl font-black text-blue-400 tracking-widest mt-1">
                {successData.no_pendaftaran}
              </p>
            </div>
            <div className="text-sm space-y-1.5">
              <p className="flex justify-between">
                <span className="text-slate-400">Nama Lengkap:</span>
                <span className="font-semibold text-white">
                  {successData.nama_lengkap}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-400">Asal Sekolah:</span>
                <span className="font-semibold text-white">
                  {successData.asal_sekolah}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-400">Pilihan 1:</span>
                <span className="font-semibold text-emerald-400">
                  {successData.jurusan_pilihan_1}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl transition text-sm"
            >
              🖨️ Cetak Bukti
            </button>
            <button
              type="button"
              onClick={() => setSuccessData(null)}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-xl transition text-sm"
            >
              + Daftar Siswa Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Form */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-6">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-white/15 text-white px-3 py-1 rounded-full mb-2">
            SPMB SMK Pancasila 1 Kutoarjo
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Formulir Pendaftaran Mandiri
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            Isi biodata calon murid baru dengan lengkap dan benar sesuai ijazah /
            Kartu Keluarga.
          </p>
        </div>

        {/* Form Input */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 px-4 py-3 rounded-xl text-sm">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Bagian 1: Data Pribadi */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-blue-400 border-b border-slate-800 pb-2">
              1. Data Pribadi Calon Murid
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Nama Lengkap *
              </label>
              <input
                type="text"
                name="nama_lengkap"
                value={formData.nama_lengkap}
                onChange={handleChange}
                required
                placeholder="Contoh: AHMAD FAUZI"
                className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  NISN
                </label>
                <input
                  type="text"
                  name="nisn"
                  value={formData.nisn}
                  onChange={handleChange}
                  maxLength={10}
                  placeholder="10 digit NISN"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  NIK (Sesuai KK)
                </label>
                <input
                  type="text"
                  name="nik"
                  value={formData.nik}
                  onChange={handleChange}
                  maxLength={16}
                  placeholder="16 digit NIK"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Jenis Kelamin *
                </label>
                <select
                  name="jenis_kelamin"
                  value={formData.jenis_kelamin}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tempat Lahir *
                </label>
                <input
                  type="text"
                  name="tempat_lahir"
                  value={formData.tempat_lahir}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: PURWOREJO"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tanggal Lahir * (Usia 14–21 th)
                </label>
                <input
                  type="date"
                  name="tanggal_lahir"
                  value={formData.tanggal_lahir}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Agama *
                </label>
                <select
                  name="agama"
                  value={formData.agama}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Islam">Islam</option>
                  <option value="Kristen">Kristen</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Buddha">Buddha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nomor HP / WhatsApp Siswa *
                </label>
                <input
                  type="tel"
                  name="no_hp"
                  value={formData.no_hp}
                  onChange={handleChange}
                  required
                  placeholder="08xxxxxxxxxx"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Alamat Lengkap *
              </label>
              <textarea
                name="alamat"
                value={formData.alamat}
                onChange={handleChange}
                required
                rows={2}
                placeholder="Dusun/Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten"
                className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
          </div>

          {/* Bagian 2: Asal Sekolah & Orang Tua */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-blue-400 border-b border-slate-800 pb-2">
              2. Asal Sekolah &amp; Data Orang Tua
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Asal Sekolah (SMP/MTs) *
              </label>
              <input
                type="text"
                name="asal_sekolah"
                value={formData.asal_sekolah}
                onChange={handleChange}
                required
                placeholder="Contoh: SMP NEGERI 3 PURWOREJO"
                className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Ayah *
                </label>
                <input
                  type="text"
                  name="nama_ayah"
                  value={formData.nama_ayah}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Ibu *
                </label>
                <input
                  type="text"
                  name="nama_ibu"
                  value={formData.nama_ibu}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  No. HP Orang Tua / Wali *
                </label>
                <input
                  type="tel"
                  name="no_hp_ortu"
                  value={formData.no_hp_ortu}
                  onChange={handleChange}
                  required
                  placeholder="08xxxxxxxxxx"
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Bagian 3: Pilihan Jurusan */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-blue-400 border-b border-slate-800 pb-2">
              3. Pilihan Kompetensi Keahlian
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Pilihan Jurusan 1 *
                </label>
                <select
                  name="jurusan_pilihan_1"
                  value={formData.jurusan_pilihan_1}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="">-- Pilih Jurusan 1 --</option>
                  {DAFTAR_JURUSAN.map((jurusan) => (
                    <option key={jurusan} value={jurusan}>
                      {jurusan}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Pilihan Jurusan 2 (Opsional)
                </label>
                <select
                  name="jurusan_pilihan_2"
                  value={formData.jurusan_pilihan_2}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="">-- Pilih Jurusan 2 --</option>
                  {DAFTAR_JURUSAN.map((jurusan) => (
                    <option key={jurusan} value={jurusan}>
                      {jurusan}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold py-3.5 px-6 rounded-xl transition shadow-lg shadow-blue-600/25 text-sm sm:text-base"
            >
              {loading ? 'Menyimpan Data Pendaftaran...' : 'Kirim Pendaftaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}