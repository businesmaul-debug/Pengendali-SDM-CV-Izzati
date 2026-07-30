import React from 'react';
import { Staff, RecommendationStatus } from '../types';
import { calculateRecommendation } from '../data/initialStaffData';
import { getContractAlertStatus, getLeaveAlertStatus } from '../utils/dateUtils';
import { Users, UserCheck, Clock, Calendar, AlertTriangle, ShieldAlert, Award, Sparkles, Building2, Bell } from 'lucide-react';

interface SummaryDashboardProps {
  staffList: Staff[];
  onFilterRekomendasi?: (rec: RecommendationStatus | 'all') => void;
  selectedRekomendasiFilter?: string;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({
  staffList,
  onFilterRekomendasi,
  selectedRekomendasiFilter,
}) => {
  const totalStaff = staffList.length;

  // Status Staff Breakdown
  const stafTetap = staffList.filter((s) => s.record.statusStaff === 'Tetap').length;
  const stafKontrak = staffList.filter((s) => s.record.statusStaff === 'Kontrak').length;
  const stafPengganti = staffList.filter((s) => s.record.statusStaff === 'Pengganti').length;

  // Recommendations Breakdown
  const recommendationCounts = staffList.reduce(
    (acc, s) => {
      const rec = calculateRecommendation(s.record);
      acc[rec] = (acc[rec] || 0) + 1;
      return acc;
    },
    { Dipertahankan: 0, Coaching: 0, Observasi: 0, 'Evaluasi PHK': 0 } as Record<
      RecommendationStatus,
      number
    >
  );

  // Totals for shifts, leave, violations
  const totalJagaBulanan = staffList.reduce((sum, s) => sum + (s.record.jagaBulanan || 0), 0);
  const totalIjin = staffList.reduce((sum, s) => sum + (s.record.jumlahIjin || 0), 0);
  const totalKeterlambatan = staffList.reduce((sum, s) => sum + (s.record.jumlahKeterlambatan || 0), 0);
  const totalSP = staffList.reduce((sum, s) => sum + (s.record.spCount || 0), 0);
  const totalPrestasi = staffList.reduce((sum, s) => sum + (s.record.prestasi?.length || 0), 0);

  // Automated Alerts Counters
  const contractAlertCount = staffList.filter((s) => {
    const alert = getContractAlertStatus(s.record.statusStaff, s.record.tanggalBergabung, s.record.tanggalAkhirKontrak, s.no);
    return alert.isAlert;
  }).length;

  const criticalLeaveCount = staffList.filter((s) => {
    const alert = getLeaveAlertStatus(s.record.sisaCuti);
    return alert.isAlert;
  }).length;

  return (
    <div className="space-y-3.5 my-5">

      {/* Automated System Notification Alerts Banner */}
      {(contractAlertCount > 0 || criticalLeaveCount > 0) && (
        <div className="bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-200/90 p-3.5 rounded-2xl shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-600 text-white rounded-xl shadow-xs shrink-0 animate-bounce">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-rose-950 text-xs uppercase tracking-wider">
                  Sistem Notifikasi Peringatan Otomatis SDM
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-widest shadow-2xs">
                  Live Alert
                </span>
              </div>
              <p className="text-xs text-slate-700 font-semibold mt-0.5">
                Terdeteksi <strong className="text-rose-700 font-black">{contractAlertCount} staf</strong> kontrak berakhir &le;30 hari & <strong className="text-amber-800 font-black">{criticalLeaveCount} staf</strong> dengan sisa cuti kritis (&lt;2 hari / defisit).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {contractAlertCount > 0 && (
              <span className="px-2.5 py-1 rounded-xl text-[10px] font-black bg-rose-600 text-white border border-rose-700 shadow-2xs">
                🚨 {contractAlertCount} Kontrak &le; 30 Hari
              </span>
            )}
            {criticalLeaveCount > 0 && (
              <span className="px-2.5 py-1 rounded-xl text-[10px] font-black bg-amber-500 text-slate-950 border border-amber-600 shadow-2xs">
                ⚠️ {criticalLeaveCount} Sisa Cuti &lt; 2 Hari
              </span>
            )}
          </div>
        </div>
      )}

      {/* Top Main Stat Row - Soothing Cards with Color Accent Borders & Smooth Fill */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        
        {/* Total Staff - Tosca / Emerald Theme */}
        <div className="bg-white p-4 rounded-2xl border border-teal-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/10 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-800">
              Total SDM Klinik
            </span>
            <div className="p-2 bg-teal-50 text-teal-700 rounded-xl border border-teal-200 shadow-2xs">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {totalStaff} <span className="text-xs font-bold text-slate-400">Personil</span>
            </div>
            <div className="mt-2 text-[10px] text-slate-600 font-extrabold flex items-center gap-1 flex-wrap">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                {stafTetap} Tetap
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                {stafKontrak} Kontrak
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200">
                {stafPengganti} Pengganti
              </span>
            </div>
          </div>
        </div>

        {/* Status Dipertahankan - Emerald Green Theme */}
        <div 
          onClick={() => onFilterRekomendasi?.('Dipertahankan')}
          className={`p-4 rounded-2xl border shadow-2xs flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] active:scale-95 ${
            selectedRekomendasiFilter === 'Dipertahankan' 
              ? 'bg-emerald-700 text-white border-emerald-800 ring-2 ring-emerald-500/30' 
              : 'bg-white text-slate-900 border-emerald-200/90 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-black uppercase tracking-widest ${selectedRekomendasiFilter === 'Dipertahankan' ? 'text-emerald-100' : 'text-emerald-800'}`}>
              Dipertahankan
            </span>
            <div className={`p-2 rounded-xl ${selectedRekomendasiFilter === 'Dipertahankan' ? 'bg-emerald-800 text-emerald-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-700">
              {recommendationCounts['Dipertahankan']}
            </div>
            <p className={`mt-1 text-[10px] font-extrabold ${selectedRekomendasiFilter === 'Dipertahankan' ? 'text-emerald-200' : 'text-emerald-800'}`}>
              Perform Kinerja Terbaik
            </p>
          </div>
        </div>

        {/* Coaching - Kuning / Gold Theme */}
        <div 
          onClick={() => onFilterRekomendasi?.('Coaching')}
          className={`p-4 rounded-2xl border shadow-2xs flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] active:scale-95 ${
            selectedRekomendasiFilter === 'Coaching' 
              ? 'bg-amber-600 text-slate-950 border-amber-700 ring-2 ring-amber-500/30' 
              : 'bg-white text-slate-900 border-amber-200/90 hover:border-amber-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-black uppercase tracking-widest ${selectedRekomendasiFilter === 'Coaching' ? 'text-slate-950' : 'text-amber-800'}`}>
              Coaching / Mentoring
            </span>
            <div className={`p-2 rounded-xl ${selectedRekomendasiFilter === 'Coaching' ? 'bg-amber-700 text-amber-100' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-amber-700">
              {recommendationCounts['Coaching']}
            </div>
            <p className={`mt-1 text-[10px] font-extrabold ${selectedRekomendasiFilter === 'Coaching' ? 'text-slate-900' : 'text-amber-800'}`}>
              Perlu Pembinaan Disiplin
            </p>
          </div>
        </div>

        {/* Tahap Observasi - Pink Magenta Theme */}
        <div 
          onClick={() => onFilterRekomendasi?.('Observasi')}
          className={`p-4 rounded-2xl border shadow-2xs flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] active:scale-95 ${
            selectedRekomendasiFilter === 'Observasi' 
              ? 'bg-fuchsia-700 text-white border-fuchsia-800 ring-2 ring-fuchsia-500/30' 
              : 'bg-white text-slate-900 border-fuchsia-200/90 hover:border-fuchsia-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-black uppercase tracking-widest ${selectedRekomendasiFilter === 'Observasi' ? 'text-fuchsia-100' : 'text-fuchsia-800'}`}>
              Tahap Observasi
            </span>
            <div className={`p-2 rounded-xl ${selectedRekomendasiFilter === 'Observasi' ? 'bg-fuchsia-800 text-fuchsia-200' : 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-fuchsia-700">
              {recommendationCounts['Observasi']}
            </div>
            <p className={`mt-1 text-[10px] font-extrabold ${selectedRekomendasiFilter === 'Observasi' ? 'text-fuchsia-200' : 'text-fuchsia-800'}`}>
              Monitoring Telat / Absen
            </p>
          </div>
        </div>

        {/* Evaluasi PHK - Velvet Ungu Theme */}
        <div 
          onClick={() => onFilterRekomendasi?.('Evaluasi PHK')}
          className={`p-4 rounded-2xl border shadow-2xs flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] active:scale-95 ${
            selectedRekomendasiFilter === 'Evaluasi PHK' 
              ? 'bg-purple-800 text-white border-purple-900 ring-2 ring-purple-500/30' 
              : 'bg-white text-slate-900 border-purple-200/90 hover:border-purple-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-black uppercase tracking-widest ${selectedRekomendasiFilter === 'Evaluasi PHK' ? 'text-purple-100' : 'text-purple-800'}`}>
              Evaluasi PHK
            </span>
            <div className={`p-2 rounded-xl ${selectedRekomendasiFilter === 'Evaluasi PHK' ? 'bg-purple-900 text-purple-200' : 'bg-purple-50 text-purple-700 border border-purple-200'}`}>
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-purple-800">
              {recommendationCounts['Evaluasi PHK']}
            </div>
            <p className={`mt-1 text-[10px] font-extrabold ${selectedRekomendasiFilter === 'Evaluasi PHK' ? 'text-purple-200' : 'text-purple-800'}`}>
              SP3 / Pelanggaran Berat
            </p>
          </div>
        </div>

      </div>

      {/* Secondary Metrics Bar - Soothing Deep Emerald-Teal Soft Panel */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 border border-emerald-800 text-white p-3.5 sm:p-4 rounded-2xl shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs antialiased">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-emerald-200 font-extrabold uppercase tracking-wider block">Shift Jaga Bulanan</span>
            <strong className="text-sm font-black text-white">{totalJagaBulanan} Shift Total</strong>
          </div>
        </div>

        <div className="w-px h-8 bg-emerald-800/80 hidden sm:block"></div>

        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-400/30">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-amber-200 font-extrabold uppercase tracking-wider block">Total Absen / Ijin</span>
            <strong className="text-sm font-black text-white">{totalIjin} Hari</strong>
          </div>
        </div>

        <div className="w-px h-8 bg-emerald-800/80 hidden sm:block"></div>

        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-fuchsia-500/20 text-fuchsia-300 rounded-xl border border-fuchsia-400/30">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-fuchsia-200 font-extrabold uppercase tracking-wider block">Keterlambatan</span>
            <strong className="text-sm font-black text-white">{totalKeterlambatan} Kali</strong>
          </div>
        </div>

        <div className="w-px h-8 bg-emerald-800/80 hidden sm:block"></div>

        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-purple-500/20 text-purple-300 rounded-xl border border-purple-400/30">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-purple-200 font-extrabold uppercase tracking-wider block">Surat Peringatan</span>
            <strong className="text-sm font-black text-white">{totalSP} SP Aktif</strong>
          </div>
        </div>

        <div className="w-px h-8 bg-emerald-800/80 hidden sm:block"></div>

        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-teal-500/20 text-teal-300 rounded-xl border border-teal-400/30">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-teal-200 font-extrabold uppercase tracking-wider block">Penghargaan Staf</span>
            <strong className="text-sm font-black text-white">{totalPrestasi} Prestasi</strong>
          </div>
        </div>
      </div>
    </div>
  );
};


