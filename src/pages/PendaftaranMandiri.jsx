import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function PendaftaranMandiri() {
  const [formData, setFormData] = useState({
    nama: '',
    tempat_lahir: '',
    tgl_lahir: '',
    jk: '',
    jurusan: '',
    hp_siswa: '',
  });
  const [ketUmur, setKetUmur] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [modalSukses, setModalSukses] = useState(null);
  const [modalSudahTerdaftar, setModalSudahTerdaftar] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nama = formData.nama.trim().toUpperCase();
    const tempatLahir = formData.tempat_lahir.trim().toUpperCase();
    const tglLahir = formData.tgl_lahir;
    const jk = formData.jk;
    const jurusan = formData.jurusan;
    const hpSiswa = formData.hp_siswa.trim();

    if (!nama || !tempatLahir || !tglLahir || !jk || !jurusan || !hpSiswa) {
      alert('Semua kolom bertanda bintang (*) wajib diisi!');
      return;
    }

    setSubmitting(true);

    const { data: existingData, error: checkError } = await supabase
      .from('pendaftar')
      .select('*')
      .eq('nama', nama)
      .eq('tgl_lahir', tglLahir)
      .maybeSingle();

    if (checkError) {
      console.error('Gagal memeriksa duplikasi data:', checkError);
    }

    if (existingData) {
      setModalSudahTerdaftar({
        no_pendaftaran: existingData.no_pendaftaran || '-',
        nama: existingData.nama || nama,
        jurusan: existingData.jurusan || jurusan,
      });
      setSubmitting(false);
      return;
    }

    const tglClean = tglLahir.replace(/-/g, '');
    const nisnOtomatis = `MANDIRI_${nama.replace(/\s+/g, '')}_${tglClean}`;
    const noDaftar = await generateNomorPendaftaranBaru();

    const payload = {
      no_pendaftaran: noDaftar,
      nisn: nisnOtomatis,
      nama: nama,
      tempat_lahir: tempatLahir,
      tgl_lahir: tglLahir,
      jk: jk,
      jurusan: jurusan,
      hp_siswa: hpSiswa,
      jenis_pendaftar: 'Siswa Baru',
    };

    const { error } = await supabase.from('pendaftar').insert(payload);

    setSubmitting(false);

    if (error) {
      alert('Gagal mengirim pendaftaran: ' + error.message);
      console.error(error);
      return;
    }

    setModalSukses({
      no_pendaftaran: noDaftar,
      nama: nama,
    });
  };

  const handleTutupModalSukses = () => {
    setModalSukses(null);
    setFormData({
      nama: '',
      tempat_lahir: '',
      tgl_lahir: '',
      jk: '',
      jurusan: '',
      hp_siswa: '',
    });
    setKetUmur(null);
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-800 font-sans p-4 md:p-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="bg-blue-700 text-white p-6 text-center relative">
          <Link
            to="/"
            className="absolute left-4 top-4 text-xs bg-blue-800/70 hover:bg-blue-800 px-2.5 py-1 rounded text-blue-100 transition"
          >
            ← Beranda
          </Link>
          <h1 className="text-2xl font-bold mt-2">Pendaftaran Mandiri SPMB</h1>
          <p className="text-blue-100 text-sm mt-1">
            SMK Pancasila 1 Kutoarjo Tahun Ajaran 2027/2028
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.nama}
              onChange={(e) =>
                setFormData({ ...formData, nama: e.target.value.toUpperCase() })
              }
              className="w-full border border-gray-300 p-3 rounded-lg uppercase-input focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="Masukkan nama lengkap Anda..."
              required
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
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
                className="w-full border border-gray-300 p-3 rounded-lg uppercase-input focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                placeholder="Contoh: KUTOARJO"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Tanggal Lahir <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.tgl_lahir}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({ ...formData, tgl_lahir: val });
                  hitungDanValidasiUmur(val);
                }}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Jenis Kelamin <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.jk}
                onChange={(e) => setFormData({ ...formData, jk: e.target.value })}
                className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                required
              >
                <option value="">-- Pilih Jenis Kelamin --</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Jurusan Pilihan <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.jurusan}
                onChange={(e) =>
                  setFormData({ ...formData, jurusan: e.target.value })
                }
                className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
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

          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">
              No. HP / WhatsApp (Aktif) <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.hp_siswa}
              onChange={(e) =>
                setFormData({ ...formData, hp_siswa: e.target.value })
              }
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="Contoh: 081234567890"
              required
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg shadow-md transition text-base disabled:opacity-60"
            >
              {submitting ? 'Mengirim Data...' : 'Kirim Pendaftaran Mandiri'}
            </button>
          </div>
        </form>
      </div>

      {/* MODAL NOTIFIKASI SUKSES */}
      {modalSukses && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white p-8 md:p-10 rounded-2xl shadow-2xl max-w-lg w-full text-left animate-scale-in">
            <div className="text-center mb-5">
              <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-green-100 mb-2">
                <span className="text-green-600 text-3xl font-bold">✓</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Pendaftaran Berhasil!
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Silakan simpan nomor pendaftaran Anda.
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-4 text-base space-y-2">
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase">
                  Nomor Pendaftaran:
                </span>
                <br />
                <strong className="text-blue-700 text-xl font-mono tracking-wide">
                  {modalSukses.no_pendaftaran}
                </strong>
              </div>
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase">
                  Nama Lengkap:
                </span>
                <br />
                <strong className="text-gray-800 text-base">
                  {modalSukses.nama}
                </strong>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4 text-sm text-gray-700 space-y-2">
              <p className="font-bold text-gray-900">
                📌 Berkas yang Perlu Dibawa:
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>Akta Kelahiran (Asli / Fotokopi Legalisir)</li>
                <li>Kartu Keluarga (KK)</li>
                <li>PIP / KIP (Jika ada)</li>
                <li>Pas Foto 3x4 (2 lembar)</li>
              </ol>
            </div>

            <div className="bg-blue-600 text-white p-3 rounded-xl text-center font-bold text-xs md:text-sm mb-5 tracking-wider uppercase leading-relaxed">
              SCREENSHOT HALAMAN INI
              <br />
              DAN DATANG KE SMK PANCASILA 1 KUTOARJO
            </div>

            <button
              type="button"
              onClick={handleTutupModalSukses}
              className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-xl transition text-base shadow"
            >
              Selesai / Tutup
            </button>
          </div>
        </div>
      )}

      {/* MODAL PERINGATAN: SUDAH TERDAFTAR SEBELUMNYA */}
      {modalSudahTerdaftar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white p-8 md:p-10 rounded-2xl shadow-2xl max-w-lg w-full text-left animate-scale-in">
            <div className="text-center mb-5">
              <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-orange-100 mb-2">
                <span className="text-orange-600 text-3xl font-bold">!</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Anda Sudah Terdaftar!
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Sistem mendeteksi data Anda sudah terdaftar sebelumnya.
              </p>
            </div>

            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 mb-4 text-base space-y-2">
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase">
                  Nomor Pendaftaran Anda:
                </span>
                <br />
                <strong className="text-orange-700 text-xl font-mono tracking-wide">
                  {modalSudahTerdaftar.no_pendaftaran}
                </strong>
              </div>
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase">
                  Nama Lengkap:
                </span>
                <br />
                <strong className="text-gray-800 text-base">
                  {modalSudahTerdaftar.nama}
                </strong>
              </div>
              <div>
                <span className="text-gray-500 text-xs font-semibold uppercase">
                  Jurusan Pilihan:
                </span>
                <br />
                <strong className="text-gray-800 text-base">
                  {modalSudahTerdaftar.jurusan}
                </strong>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-5 text-sm text-gray-700 space-y-2">
              <p className="font-bold text-gray-900">📌 Catatan:</p>
              <p>
                Anda tidak perlu melakukan pendaftaran ulang. Silakan bawa berkas
                persyaratan ke sekolah dengan menunjukkan Nomor Pendaftaran di atas.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalSudahTerdaftar(null)}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition text-base shadow"
            >
              Mengerti / Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
