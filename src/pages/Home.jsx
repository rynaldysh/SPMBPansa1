import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { supabase } from '../lib/supabaseClient';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DAFTAR_JURUSAN = [
  'Teknik Otomotif (Kendaraan Ringan)',
  'Teknik Otomotif (Sepeda Motor)',
  'Teknik Pengelasan dan Fabrikasi Logam (TPFL)',
  'Teknik Jaringan Komputer dan Telekomunikasi (TJKT)',
  'Teknik Mesin (TM)',
  'Layanan Kesehatan (Lkes)',
];

export default function Home() {
  const [dataLaki, setDataLaki] = useState([0, 0, 0, 0, 0, 0]);
  const [dataPerempuan, setDataPerempuan] = useState([0, 0, 0, 0, 0, 0]);
  const [totalL, setTotalL] = useState(0);
  const [totalP, setTotalP] = useState(0);
  const [loading, setLoading] = useState(false);

  const muatGrafikSPMB = useCallback(async () => {
    setLoading(true);
    const lCounts = [0, 0, 0, 0, 0, 0];
    const pCounts = [0, 0, 0, 0, 0, 0];
    let countL = 0;
    let countP = 0;

    const { data, error } = await supabase
      .from('pendaftar')
      .select('*')
      .eq('aksi', 'DITERIMA');

    if (!error && data && data.length > 0) {
      data.forEach((p) => {
        const jurusanSiswa = p.jurusan;
        const jk = (p.jenis_kelamin || p.jk || '').toUpperCase();
        const isLaki = jk.startsWith('L');

        const indexJurusan = DAFTAR_JURUSAN.indexOf(jurusanSiswa);
        if (indexJurusan !== -1) {
          if (isLaki) {
            lCounts[indexJurusan]++;
            countL++;
          } else {
            pCounts[indexJurusan]++;
            countP++;
          }
        }
      });
    }

    setDataLaki(lCounts);
    setDataPerempuan(pCounts);
    setTotalL(countL);
    setTotalP(countP);
    setLoading(false);
  }, []);

  useEffect(() => {
    muatGrafikSPMB();
  }, [muatGrafikSPMB]);

  const chartData = {
    labels: DAFTAR_JURUSAN,
    datasets: [
      {
        label: 'Laki-laki',
        data: dataLaki,
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Perempuan',
        data: dataPerempuan,
        backgroundColor: 'rgba(236, 72, 153, 0.8)',
        borderColor: 'rgba(236, 72, 153, 1)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: {
          color: '#9ca3af',
          font: { size: 10 },
          maxRotation: 0,
          minRotation: 0,
          autoSkip: false,
          callback: function (value) {
            const label = this.getLabelForValue(value);
            if (label && label.length > 22) {
              const words = label.split(' ');
              const lines = [];
              let currentLine = '';
              words.forEach((word) => {
                if ((currentLine + word).length > 22) {
                  lines.push(currentLine.trim());
                  currentLine = word + ' ';
                } else {
                  currentLine += word + ' ';
                }
              });
              lines.push(currentLine.trim());
              return lines;
            }
            return label;
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af', stepSize: 1 },
      },
    },
    plugins: {
      legend: {
        labels: { color: '#e5e7eb', font: { size: 12 } },
      },
    },
  };

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* HEADER UTAMA */}
        <header className="bg-gray-800 border border-gray-700 text-white p-6 rounded-2xl shadow-xl text-center space-y-2">
          <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Tahun Ajaran 2026/2027
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-2">
            Sistem Penerimaan Murid Baru (SPMB)
          </h1>
          <p className="text-gray-400 text-sm">
            Selamat datang di portal pendaftaran dan informasi resmi SMK Pancasila 1 Kutoarjo.
          </p>
        </header>

        {/* TOMBOL / MENU NAVIGASI UTAMA */}
        <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex flex-wrap justify-between items-center border-b border-gray-700 pb-3 gap-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>🧭</span> Menu Navigasi Utama
            </h2>
            <div className="flex gap-2">
              <Link
                to="/pendaftaran-mandiri"
                className="text-xs bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/40 px-3 py-1.5 rounded-lg font-semibold transition"
              >
                🌐 Form Pendaftaran Mandiri
              </Link>
              <Link
                to="/admin"
                className="text-xs bg-red-600/20 hover:bg-red-600/40 text-red-300 border border-red-500/40 px-3 py-1.5 rounded-lg font-semibold transition"
              >
                🔐 Panel Admin
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/pos1"
              className="block bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-4 rounded-xl text-center transition shadow-lg text-sm"
            >
              📝 Pendaftaran Siswa Baru (Pos 1)
            </Link>
            <Link
              to="/pos2"
              className="block bg-emerald-700 hover:bg-emerald-600 text-white font-bold p-4 rounded-xl text-center transition shadow-lg text-sm border border-emerald-600"
            >
              🩺 Minat Bakat (Pos 2)
            </Link>
            <Link
              to="/pos3"
              className="block bg-gray-700 hover:bg-gray-600 text-white font-bold p-4 rounded-xl text-center transition shadow-lg text-sm border border-gray-600"
            >
              🔍 Cek Data Online (Pos 3)
            </Link>
            <Link
              to="/pos4"
              className="block bg-gray-700 hover:bg-gray-600 text-white font-bold p-4 rounded-xl text-center transition shadow-lg text-sm border border-gray-600"
            >
              ✅ Verifikasi & Seleksi (Pos 4)
            </Link>
          </div>
        </div>

        {/* BAGIAN VISUALISASI DATA (GRAFIK BATANG & TOTAL) */}
        <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl shadow-xl space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-gray-700 pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>📊</span> Statistik Pendaftar Diterima (Per Jurusan & Gender)
            </h2>
            <button
              onClick={muatGrafikSPMB}
              disabled={loading}
              className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition border border-gray-600 shadow disabled:opacity-50"
            >
              {loading ? '⏳ Memuat...' : '🔄 Refresh Grafik'}
            </button>
          </div>

          {/* Canvas Chart.js */}
          <div className="relative w-full h-80 md:h-96">
            <Bar data={chartData} options={chartOptions} />
          </div>

          {/* Kotak Total Pendaftar di Bawah Chart */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700 text-center">
            <div className="bg-gray-900/60 border border-gray-700 p-4 rounded-xl">
              <div className="text-xs text-gray-400 uppercase tracking-wider">
                Total Laki-laki Diterima
              </div>
              <div className="text-2xl font-bold text-indigo-400 mt-1">{totalL}</div>
            </div>
            <div className="bg-gray-900/60 border border-gray-700 p-4 rounded-xl">
              <div className="text-xs text-gray-400 uppercase tracking-wider">
                Total Perempuan Diterima
              </div>
              <div className="text-2xl font-bold text-pink-400 mt-1">{totalP}</div>
            </div>
            <div className="bg-gray-900/60 border border-gray-700 p-4 rounded-xl">
              <div className="text-xs text-gray-400 uppercase tracking-wider">
                Keseluruhan Diterima
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">
                {totalL + totalP}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
