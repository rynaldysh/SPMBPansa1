import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Pos2MinatBakat() {
  const [cekNisn, setCekNisn] = useState('');
  const [currentNisn, setCurrentNisn] = useState('');
  const [formData, setFormData] = useState({
    tinggi: '',
    berat: '',
    lingkar_kepala: '',
    buta_warna: 'Tidak',
  });
  const [saving, setSaving] = useState(false);

  const handleSetNisn = async () => {
    const inputNisn = cekNisn.trim();
    if (!inputNisn) {
      alert('Masukkan NISN pendaftar!');
      return;
    }
    setCurrentNisn(inputNisn);

    // Cek apakah sudah ada data sebelumnya di Supabase
    const { data } = await supabase
      .from('pendaftar')
      .select('tinggi_badan, berat_badan, lingkar_kepala, buta_warna')
      .eq('nisn', inputNisn)
      .maybeSingle();

    if (data) {
      setFormData({
        tinggi: data.tinggi_badan || '',
        berat: data.berat_badan || '',
        lingkar_kepala: data.lingkar_kepala || '',
        buta_warna: data.buta_warna || 'Tidak',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      nisn: currentNisn,
      tinggi_badan: formData.tinggi,
      berat_badan: formData.berat,
      lingkar_kepala: formData.lingkar_kepala,
      buta_warna: formData.buta_warna,
    };

    const { error } = await supabase
      .from('pendaftar')
      .update(payload)
      .eq('nisn', currentNisn);

    if (error) {
      // Fallback ke localStorage jika NISN belum ada di Supabase
      const dbLokal = JSON.parse(localStorage.getItem('db_spmb_v2')) || {};
      dbLokal[currentNisn] = { ...dbLokal[currentNisn], ...payload };
      localStorage.setItem('db_spmb_v2', JSON.stringify(dbLokal));
    }

    setSaving(false);
    alert('Input data Minat Bakat (Pos 2) selesai disimpan!');
    setFormData({
      tinggi: '',
      berat: '',
      lingkar_kepala: '',
      buta_warna: 'Tidak',
    });
    setCekNisn('');
    setCurrentNisn('');
  };

  return (
    <div className="bg-gray-100 min-h-screen text-gray-800 font-sans p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <header className="bg-green-700 text-white p-4 rounded-t-lg shadow-md flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold">Pos 2: Minat Bakat</h1>
          <Link
            to="/"
            className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded text-sm font-semibold transition"
          >
            Menu Utama
          </Link>
        </header>

        <section className="bg-white p-6 rounded-b-lg shadow-md">
          <div className="bg-green-50 p-4 border border-green-200 rounded-md mb-6">
            <label className="block text-sm font-bold text-green-900 mb-2">
              Cari Pendaftar (NISN)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cekNisn}
                onChange={(e) => setCekNisn(e.target.value)}
                className="border border-gray-300 p-2 rounded w-full focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="Masukkan NISN pendaftar..."
              />
              <button
                type="button"
                onClick={handleSetNisn}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 font-semibold shadow transition whitespace-nowrap"
              >
                Pilih
              </button>
            </div>
          </div>

          {currentNisn && (
            <div>
              <div className="bg-yellow-50 text-yellow-800 p-3 rounded mb-6 text-sm font-semibold border border-yellow-200">
                Mengisi untuk Pendaftar (NISN):{' '}
                <span className="font-bold text-black bg-yellow-200 px-2 py-1 rounded">
                  {currentNisn}
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Tinggi Badan (cm) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.tinggi}
                    onChange={(e) =>
                      setFormData({ ...formData, tinggi: e.target.value })
                    }
                    className="w-full border border-gray-300 p-3 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Berat Badan (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.berat}
                    onChange={(e) =>
                      setFormData({ ...formData, berat: e.target.value })
                    }
                    className="w-full border border-gray-300 p-3 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Lingkar Kepala (cm) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.lingkar_kepala}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        lingkar_kepala: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 p-3 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Tes Buta Warna <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.buta_warna}
                    onChange={(e) =>
                      setFormData({ ...formData, buta_warna: e.target.value })
                    }
                    className="w-full border border-gray-300 p-3 rounded bg-white"
                  >
                    <option value="Tidak">Tidak Buta Warna</option>
                    <option value="Ya">Ya (Buta Warna)</option>
                  </select>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-green-600 text-white font-bold py-3 rounded hover:bg-green-700 shadow-md text-lg disabled:opacity-60"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Data Minat Bakat'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
