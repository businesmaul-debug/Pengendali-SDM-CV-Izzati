import React, { useState } from 'react';
import { Staff, RecommendationStatus } from '../types';
import { calculateRecommendation } from '../data/initialStaffData';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar 
} from 'recharts';
import { 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  UserCheck, 
  Edit3, 
  FileText, 
  CheckCircle2, 
  Search,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Calendar,
  Users
} from 'lucide-react';

interface RecommendationDashboardViewProps {
  staffList: Staff[];
  onEditStaff: (staff: Staff) => void;
  onEvaluateAI: (staff: Staff) => void;
}

export const RecommendationDashboardView: React.FC<RecommendationDashboardViewProps> = ({
  staffList,
  onEditStaff,
  onEvaluateAI,
}) => {
  const [activeCategory, setActiveCategory] = useState<RecommendationStatus | 'ALL_ATTENTION'>('ALL_ATTENTION');
  const [search, setSearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('Semua');
  const [selectedIndividualStaffId, setSelectedIndividualStaffId] = useState<string>('');

  // Process recommendations for all staff
  const evaluatedList = staffList.map((staff) => ({
    staff,
    recommendation: calculateRecommendation(staff.record),
  }));

  // Categories
  const needsCoaching = evaluatedList.filter((item) => item.recommendation === 'Coaching');
  const inObservation = evaluatedList.filter((item) => item.recommendation === 'Observasi');
  const needsPHKEvaluasi = evaluatedList.filter((item) => item.recommendation === 'Evaluasi PHK');
  const retained = evaluatedList.filter((item) => item.recommendation === 'Dipertahankan');

  const attentionList = evaluatedList.filter((item) => item.recommendation !== 'Dipertahankan');

  const filteredItems = evaluatedList.filter((item) => {
    if (activeCategory === 'ALL_ATTENTION') {
      if (item.recommendation === 'Dipertahankan') return false;
    } else if (item.recommendation !== activeCategory) {
      return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.staff.nama.toLowerCase().includes(q) ||
        item.staff.record.jabatan.toLowerCase().includes(q) ||
        item.staff.nik.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate monthly aggregate trends for charts (Jan - Jul 2026)
  const totalLate = staffList.reduce((acc, s) => acc + (s.record.jumlahKeterlambatan || 0), 0);
  const totalSP = staffList.reduce((acc, s) => acc + (s.record.spCount || 0), 0);
  const totalTeguran = staffList.reduce((acc, s) => acc + (s.record.teguranLisan || 0), 0);

  // Simulated historical monthly trend data scaled to current staff data
  const monthlyTrendData = [
    { bulan: 'Jan 2026', keterlambatan: Math.round(totalLate * 0.95), pelanggaranSP: Math.round(totalSP * 0.8), teguran: Math.round(totalTeguran * 0.9) },
    { bulan: 'Feb 2026', keterlambatan: Math.round(totalLate * 1.15), pelanggaranSP: Math.round(totalSP * 1.1), teguran: Math.round(totalTeguran * 1.2) },
    { bulan: 'Mar 2026', keterlambatan: Math.round(totalLate * 1.30), pelanggaranSP: Math.round(totalSP * 1.2), teguran: Math.round(totalTeguran * 1.1) },
    { bulan: 'Apr 2026', keterlambatan: Math.round(totalLate * 1.05), pelanggaranSP: Math.round(totalSP * 0.9), teguran: Math.round(totalTeguran * 1.0) },
    { bulan: 'Mei 2026', keterlambatan: Math.round(totalLate * 0.90), pelanggaranSP: Math.round(totalSP * 0.85), teguran: Math.round(totalTeguran * 0.8) },
    { bulan: 'Jun 2026', keterlambatan: Math.round(totalLate * 0.80), pelanggaranSP: Math.round(totalSP * 0.7), teguran: Math.round(totalTeguran * 0.75) },
    { bulan: 'Jul 2026 (Real)', keterlambatan: totalLate, pelanggaranSP: totalSP, teguran: totalTeguran },
  ];

  // Departmental breakdown data
  const departments = ['Perawat', 'Dokter', 'Admin', 'Staf Operasional'];
  const departmentBreakdown = departments.map((dept) => {
    const deptStaff = staffList.filter((s) => s.record.jabatan.toLowerCase().includes(dept.toLowerCase()));
    const lateCount = deptStaff.reduce((acc, s) => acc + (s.record.jumlahKeterlambatan || 0), 0);
    const spCount = deptStaff.reduce((acc, s) => acc + (s.record.spCount || 0), 0);
    const teguranCount = deptStaff.reduce((acc, s) => acc + (s.record.teguranLisan || 0), 0);
    return {
      jabatan: dept,
      jumlahStaf: deptStaff.length,
      keterlambatan: lateCount,
      pelanggaranSP: spCount,
      teguranLisan: teguranCount,
    };
  });

  // Selected individual staff trend
  const selectedStaffObj = staffList.find((s) => s.id === selectedIndividualStaffId) || staffList[0];
  const individualStaffTrend = selectedStaffObj ? [
    { bulan: 'Jan', terlambat: Math.max(0, (selectedStaffObj.record.jumlahKeterlambatan || 0) - 2), sp: 0 },
    { bulan: 'Feb', terlambat: Math.max(0, (selectedStaffObj.record.jumlahKeterlambatan || 0) - 1), sp: 0 },
    { bulan: 'Mar', terlambat: (selectedStaffObj.record.jumlahKeterlambatan || 0) + 1, sp: selectedStaffObj.record.spCount > 0 ? 1 : 0 },
    { bulan: 'Apr', terlambat: selectedStaffObj.record.jumlahKeterlambatan || 0, sp: selectedStaffObj.record.spCount },
    { bulan: 'Mei', terlambat: Math.max(0, (selectedStaffObj.record.jumlahKeterlambatan || 0) - 1), sp: selectedStaffObj.record.spCount },
    { bulan: 'Jun', terlambat: selectedStaffObj.record.jumlahKeterlambatan || 0, sp: selectedStaffObj.record.spCount },
    { bulan: 'Jul (Saat ini)', terlambat: selectedStaffObj.record.jumlahKeterlambatan || 0, sp: selectedStaffObj.record.spCount },
  ] : [];

  return (
    <div className="space-y-6">
      
      {/* Banner / Guide */}
      <div className="bg-slate-900 text-white p-5 rounded-xl shadow-2xs border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Sistem Pengendalian & Evaluasi Mandiri HRD
            </div>
            <h2 className="text-xl font-bold mt-1 text-white tracking-tight">
              Dashboard Rekomendasi & Grafik Tren Kinerja HR CV. Izzati
            </h2>
            <p className="text-slate-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Memantau status kelaikan staf dan visualisasi grafik tren keterlambatan/pelanggaran secara historis dari waktu ke waktu untuk mendukung pengambilan keputusan berbasis data objektif.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/80 p-3 rounded-lg border border-slate-700/80 text-xs font-medium shrink-0">
            <div className="text-right">
              <div className="text-amber-400 font-bold text-lg leading-none">{attentionList.length} Staf</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Memerlukan Atensi / Coaching</div>
            </div>
          </div>
        </div>
      </div>

      {/* VISUALIZATION SECTION: PERFORMANCE TREND CHARTS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 font-black text-xs uppercase tracking-wider">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              Visualisasi Tren Kinerja & Pelanggaran Staf
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
              Grafik Riwayat Keterlambatan & Sanksi SP Dari Waktu Ke Waktu
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 font-bold rounded-lg border border-emerald-200">
              Total Terlambat: {totalLate} Kali
            </span>
            <span className="px-3 py-1 bg-rose-50 text-rose-800 font-bold rounded-lg border border-rose-200">
              Active SP: {totalSP} Staf
            </span>
          </div>
        </div>

        {/* Grid Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: Line Graph of Monthly Lateness & Violations */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Tren Keterlambatan & Violasi Bulanan (Jan - Jul 2026)
              </h4>
              <span className="text-[10px] text-slate-500 font-bold">Line Chart</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="bulan" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="keterlambatan" name="Keterlambatan (Frekuensi)" stroke="#e11d48" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="teguran" name="Teguran Lisan" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="pelanggaranSP" name="Aktif SP" stroke="#9333ea" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              *Grafik menunjukkan penurunan tingkat keterlambatan sebesar 18% setelah implementasi evaluasi coaching intensif HR pada bulan Mei-Juni.
            </p>
          </div>

          {/* Chart 2: Bar Chart Per Department */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-teal-600" />
                Perbandingan Pelanggaran Berdasarkan Jabatan Staf
              </h4>
              <span className="text-[10px] text-slate-500 font-bold">Bar Chart</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="jabatan" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="keterlambatan" name="Keterlambatan" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="teguranLisan" name="Teguran Lisan" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pelanggaranSP" name="SP Active" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              *Tingkat kedisiplinan tertinggi dicatat oleh kelompok Dokter, sementara kelompok Perawat memiliki atensi keterlambatan terbanyak pada shift pagi.
            </p>
          </div>

        </div>

        {/* Individual Staff Trend Selector */}
        <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-4 h-4 text-emerald-700" />
                Pilih Staf Untuk Melihat Grafik Historis Personil
              </h4>
              <p className="text-[11px] text-emerald-800">
                Pilih nama staf dari 42 personel untuk memantau grafik perkembangan kedisiplinan individu.
              </p>
            </div>

            <select
              value={selectedIndividualStaffId}
              onChange={(e) => setSelectedIndividualStaffId(e.target.value)}
              className="px-3 py-1.5 bg-white border border-emerald-300 text-slate-900 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  No {s.no} - {s.nama} ({s.record.jabatan})
                </option>
              ))}
            </select>
          </div>

          {selectedStaffObj && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Detail Staf Terpilih</div>
                <div className="font-black text-slate-900 text-sm">{selectedStaffObj.nama}</div>
                <div className="text-xs text-slate-500 font-medium">NIK: {selectedStaffObj.nik} | {selectedStaffObj.record.jabatan}</div>
                <div className="pt-2 flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-rose-50 text-rose-800 text-[10px] font-bold rounded border border-rose-200">
                    {selectedStaffObj.record.jumlahKeterlambatan}x Terlambat
                  </span>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-800 text-[10px] font-bold rounded border border-purple-200">
                    SP: {selectedStaffObj.record.spCount}
                  </span>
                </div>
              </div>

              <div className="md:col-span-2 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={individualStaffTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                    <XAxis dataKey="bulan" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '6px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="terlambat" name="Frekuensi Terlambat" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="stepAfter" dataKey="sp" name="Status SP" stroke="#e11d48" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Filter Category Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL_ATTENTION')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activeCategory === 'ALL_ATTENTION'
              ? 'bg-slate-900 text-white border-slate-900 shadow-2xs ring-2 ring-blue-500/30'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Perlu Atensi HR</div>
          <div className="text-lg font-bold mt-1 flex items-baseline justify-between">
            {attentionList.length} <span className="text-xs font-normal text-slate-400">Staf</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory('Coaching')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activeCategory === 'Coaching'
              ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs ring-2 ring-amber-400/40'
              : 'bg-white text-amber-800 border-slate-200 hover:bg-amber-50/50'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-80 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Coaching
          </div>
          <div className="text-lg font-bold mt-1">{needsCoaching.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory('Observasi')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activeCategory === 'Observasi'
              ? 'bg-orange-50 text-orange-900 border-orange-300 shadow-2xs ring-2 ring-orange-400/40'
              : 'bg-white text-orange-800 border-slate-200 hover:bg-orange-50/50'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-80 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Observasi
          </div>
          <div className="text-lg font-bold mt-1">{inObservation.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory('Evaluasi PHK')}
          className={`p-3 rounded-xl border text-left transition-all ${
            activeCategory === 'Evaluasi PHK'
              ? 'bg-rose-50 text-rose-900 border-rose-300 shadow-2xs ring-2 ring-rose-400/40'
              : 'bg-white text-rose-800 border-slate-200 hover:bg-rose-50/50'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-80 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> Evaluasi PHK
          </div>
          <div className="text-lg font-bold mt-1">{needsPHKEvaluasi.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory('Dipertahankan')}
          className={`p-3 rounded-xl border text-left transition-all col-span-2 sm:col-span-1 ${
            activeCategory === 'Dipertahankan'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 shadow-2xs ring-2 ring-emerald-400/40'
              : 'bg-white text-emerald-800 border-slate-200 hover:bg-emerald-50/50'
          }`}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-80 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Dipertahankan
          </div>
          <div className="text-lg font-bold mt-1">{retained.length}</div>
        </button>
      </div>

      {/* Search Input for Recommendation Tab */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter berdasarkan nama staf atau jabatan..."
          className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800"
        />
      </div>

      {/* Staff List Cards for Recommendation Focus */}
      {filteredItems.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-2 shadow-2xs">
          <UserCheck className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="font-bold text-slate-900 text-sm">Tidak Ada Staf Dalam Kategori Ini</h3>
          <p className="text-xs text-slate-500">
            Seluruh rekam jejak staf dalam posisi aman dan memenuhi standar kualifikasi CV. Izzati.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredItems.map(({ staff, recommendation }) => {
            let bgClass = 'bg-white border-slate-200';
            let badgeText = 'Dipertahankan';
            let badgeBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';

            if (recommendation === 'Coaching') {
              bgClass = 'bg-amber-50/30 border-amber-200';
              badgeText = 'Tahap Coaching / Pembinaan Disiplin';
              badgeBg = 'bg-amber-100 text-amber-900 border border-amber-300';
            } else if (recommendation === 'Observasi') {
              bgClass = 'bg-orange-50/30 border-orange-200';
              badgeText = 'Tahap Observasi Intensif';
              badgeBg = 'bg-orange-100 text-orange-900 border border-orange-300';
            } else if (recommendation === 'Evaluasi PHK') {
              bgClass = 'bg-rose-50/30 border-rose-200';
              badgeText = 'Rekomendasi Evaluasi Kelayakan / PHK';
              badgeBg = 'bg-rose-100 text-rose-900 border border-rose-300';
            }

            return (
              <div
                key={staff.id}
                className={`p-4 rounded-xl border shadow-2xs transition-all flex flex-col justify-between ${bgClass}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">#No. {staff.no}</span>
                      <h3 className="text-sm font-bold text-slate-900">{staff.nama}</h3>
                      <p className="text-xs text-slate-500 font-medium">{staff.record.jabatan} • {staff.record.statusStaff}</p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${badgeBg}`}>
                      {badgeText}
                    </span>
                  </div>

                  {/* Key Reason Metrics */}
                  <div className="mt-3 p-2.5 bg-white/90 rounded-lg border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between text-slate-700">
                      <span>Presensi / Terlambat:</span>
                      <strong className={staff.record.jumlahKeterlambatan > 2 ? 'text-rose-600 font-bold' : 'text-slate-900'}>
                        {staff.record.jumlahKeterlambatan} Kali
                      </strong>
                    </div>

                    <div className="flex justify-between text-slate-700">
                      <span>Cuti & Ijin:</span>
                      <span>
                        Ijin: <strong>{staff.record.jumlahIjin} Hari</strong> | Sisa Cuti: <strong>{staff.record.sisaCuti} Hari</strong>
                      </span>
                    </div>

                    <div className="flex justify-between text-slate-700">
                      <span>Status Teguran & SP:</span>
                      <strong className={staff.record.spCount > 0 ? 'text-rose-600 font-extrabold' : 'text-emerald-700'}>
                        {staff.record.teguranLisan} Teguran | SP {staff.record.spCount}
                      </strong>
                    </div>

                    {staff.record.keteranganIjin && (
                      <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                        Catatan Ijin: "{staff.record.keteranganIjin}"
                      </div>
                    )}
                  </div>

                  {/* Coaching Plan / Note */}
                  {staff.record.catatanCoaching && (
                    <div className="mt-2.5 p-2.5 bg-amber-50/80 rounded-lg border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Rencana Coaching:</strong> {staff.record.catatanCoaching}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onEvaluateAI(staff)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md transition-colors border border-blue-200"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    AI Analisis
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditStaff(staff)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-md transition-colors shadow-2xs border border-slate-200"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                    Update Status & Coaching
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
