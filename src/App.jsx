import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import PendaftaranMandiri from './pages/PendaftaranMandiri';
import Pos1Pendaftaran from './pages/Pos1Pendaftaran';
import Pos2MinatBakat from './pages/Pos2MinatBakat';
import Pos3DataOnline from './pages/Pos3DataOnline';
import Pos4Verifikasi from './pages/Pos4Verifikasi';
import AdminDashboard from './pages/AdminDashboard';
import RekapPrivasi from './pages/RekapPrivasi';
import PresensiMpls from './pages/PresensiMpls';
import AdminMpls from './pages/AdminMpls';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pendaftaran-mandiri" element={<PendaftaranMandiri />} />
      <Route path="/pos1" element={<Pos1Pendaftaran />} />
      <Route path="/pos2" element={<Pos2MinatBakat />} />
      <Route path="/pos3" element={<Pos3DataOnline />} />
      <Route path="/pos4" element={<Pos4Verifikasi />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/rekap" element={<RekapPrivasi />} />
      <Route path="/admin/presensi-mpls" element={<PresensiMpls />} />
      <Route path="/admin/mpls" element={<AdminMpls />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
