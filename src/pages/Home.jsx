import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Home() {
  const [stats, setStats] = useState({
    totalPendaftar: 0,
    terverifikasi: 0,
    menunggu: 0,
    loading: true,
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchStats() {
      try {
        const { data, error } = await supabase
          .from('pendaftar')
          .select('id, status_verifikasi');

        if (error) throw error;

        if (isMounted && data) {
          const total = data.length;
          const verified = data.filter(
            (item) =>
              item.status_verifikasi &&
              item.status_verifikasi.toLowerCase() === 'terverifikasi'
          ).length;

          setStats({
            totalPendaftar: total,
            terverifikasi: verified,
            menunggu: total - verified,
            loading: false,
          });
        }
      } catch (err) {
        console.error('Gagal memuat statistik:', err.message);
        if (isMounted) {
          setStats((prev) => ({ ...prev, loading: false }));
        }
      }
    }

    fetchStats();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header / Hero */}
      <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-30 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-white shadow-lg shadow-blue-600/30">
              P1
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white leading-tight">
                SPMB SMK Pancasila 1 Kutoarjo
              </h1>
              <p className="text-xs text-slate-400">
                Sistem Penerimaan Murid Baru Terpadu
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Portal Aktif
          </span>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Ringkasan Statistik */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Total Pendaftar
            </p>
            <p className="text-3xl font-extrabold text-white mt-1">
              {stats.loading ? '...' : stats.totalPendaftar}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Terverifikasi
            </p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-1">
              {stats.loading ? '...' : stats.terverifikasi}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Menunggu Verifikasi
            </p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">
              {stats.loading ? '...' : stats.menunggu}
            </p>
          </div>
        </section>

        {/* Menu Navigasi Utama (Tanpa Tombol Pendaftaran Mandiri & Panel Admin) */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🧭</span> Menu Navigasi Utama
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/pos1"
              className="flex items-center justify-center gap-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-5 rounded-xl transition shadow-lg shadow-indigo-600/20 text-sm sm:text-base"
            >
              <span>📝</span>
              <span>Pendaftaran Siswa Baru (Pos 1)</span>
            </Link>

            <Link
              to="/pos2"
              className="flex items-center justify-center gap-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-4 px-5 rounded-xl transition shadow-lg shadow-emerald-700/20 text-sm sm:text-base"
            >
              <span>🩺</span>
              <span>Minat Bakat (Pos 2)</span>
            </Link>

            <Link
              to="/pos3"
              className="flex items-center justify-center gap-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-5 rounded-xl transition shadow-lg text-sm sm:text-base"
            >
              <span>🔍</span>
              <span>Cek Data Online (Pos 3)</span>
            </Link>

            <Link
              to="/pos4"
              className="flex items-center justify-center gap-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-5 rounded-xl transition shadow-lg text-sm sm:text-base"
            >
              <span>✅</span>
              <span>Verifikasi &amp; Seleksi (Pos 4)</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Panitia SPMB SMK Pancasila 1 Kutoarjo
      </footer>
    </div>
  );
}