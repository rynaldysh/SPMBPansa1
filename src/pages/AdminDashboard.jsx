import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 border border-gray-700 p-8 rounded-2xl shadow-2xl text-center space-y-6">
        <div>
          <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            🔐 Area Terbatas Admin
          </span>
          <h1 className="text-2xl font-bold mt-3 text-white">Dashboard Kontrol Utama</h1>
          <p className="text-gray-400 text-xs mt-1">
            Pilih panel manajemen rahasia di bawah ini:
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <Link
            to="/admin/rekap"
            className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow transition flex items-center justify-center gap-2 text-sm"
          >
            <span>📊</span> Buka Panel Rekap & Cek Voucher
          </Link>
          <Link
            to="/admin/presensi-mpls"
            className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow transition flex items-center justify-center gap-2 text-sm"
          >
            <span>📋</span> Buka Presensi Kehadiran MPLS
          </Link>
          <Link
            to="/"
            className="block w-full bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold py-2.5 px-4 rounded-xl transition text-xs mt-4 border border-gray-600"
          >
            ← Kembali ke Beranda Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
