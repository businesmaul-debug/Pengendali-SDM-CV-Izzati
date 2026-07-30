import React, { useState } from 'react';
import { Staff, StaffStatus, LeaveLog } from '../types';
import { calculateRecommendation, getRecommendationBadge } from '../data/initialStaffData';
import { BatchQuotaModal } from './BatchQuotaModal';
import { LeaveLogModal } from './LeaveLogModal';
import { LeaveLogHistoryModal } from './LeaveLogHistoryModal';
import { 
  Calendar, 
  Sparkles, 
  Plus, 
  Search, 
  RotateCcw, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  UserCheck, 
  Edit3,
  History,
  TrendingDown,
  ChevronRight
} from 'lucide-react';

interface CutiIjinManagementViewProps {
  staffList: Staff[];
  onUpdateStaffList: (updatedList: Staff[]) => void;
  onEvaluateAI: (staff: Staff) => void;
  onAddActivityLog?: (staffName: string, actionType: any, description: string) => void;
}

export const CutiIjinManagementView: React.FC<CutiIjinManagementViewProps> = ({
  staffList,
  onUpdateStaffList,
  onEvaluateAI,
  onAddActivityLog,
}) => {
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sisaFilter, setSisaFilter] = useState<string>('all');
  const [ijinFilter, setIjinFilter] = useState<string>('all');

  // Modals state
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedStaffForModal, setSelectedStaffForModal] = useState<Staff | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [selectedStaffForHistory, setSelectedStaffForHistory] = useState<Staff | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Overall Statistics
  const totalStaff = staffList.length;
  const totalJatahCuti = staffList.reduce((acc, s) => acc + (s.record.jatahCuti || 0), 0);
  const totalCutiDiambil = staffList.reduce((acc, s) => {
    const taken = s.record.cutiDiambil ?? (s.record.jatahCuti - s.record.sisaCuti);
    return acc + Math.max(0, taken);
  }, 0);
  const totalSisaCuti = staffList.reduce((acc, s) => acc + (s.record.sisaCuti || 0), 0);
  const totalHariIjin = staffList.reduce((acc, s) => acc + (s.record.jumlahIjin || 0), 0);

  // Alert Counts
  const defisitCutiCount = staffList.filter((s) => s.record.sisaCuti < 0).length;
  const highIjinCount = staffList.filter((s) => s.record.jumlahIjin > 3).length;

  // Handler: Apply Batch Quota
  const handleApplyBatchQuota = (presets: Record<StaffStatus, number>, recalculateSisa: boolean) => {
    const updated = staffList.map((staff) => {
      const status = staff.record.statusStaff;
      const newJatah = presets[status] ?? staff.record.jatahCuti;
      const taken = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
      const newSisa = recalculateSisa ? newJatah - taken : staff.record.sisaCuti;

      return {
        ...staff,
        record: {
          ...staff.record,
          jatahCuti: newJatah,
          sisaCuti: newSisa,
        },
      };
    });

    onUpdateStaffList(updated);
  };

  // Handler: Save Single Staff
  const handleSaveStaffRecord = (updatedStaff: Staff) => {
    const updated = staffList.map((s) => (s.id === updatedStaff.id ? updatedStaff : s));
    onUpdateStaffList(updated);
    if (onAddActivityLog) {
      onAddActivityLog(
        updatedStaff.nama,
        'Pengajuan Cuti / Ijin',
        `Pembaruan rekap cuti/ijin untuk ${updatedStaff.nama}: Sisa Cuti = ${updatedStaff.record.sisaCuti} Hari, Total Ijin = ${updatedStaff.record.jumlahIjin} Hari.`
      );
    }
  };

  // Handler: Inline Quota Adjust (+ / - 1 day)
  const handleInlineQuotaAdjust = (staff: Staff, delta: number) => {
    const newJatah = Math.max(0, staff.record.jatahCuti + delta);
    const taken = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
    const newSisa = newJatah - taken;

    const updatedStaff: Staff = {
      ...staff,
      record: {
        ...staff.record,
        jatahCuti: newJatah,
        sisaCuti: newSisa,
      },
    };

    handleSaveStaffRecord(updatedStaff);
  };

  // Handler: Delete Log History item
  const handleDeleteLogItem = (staffId: string, logId: string) => {
    const staff = staffList.find((s) => s.id === staffId);
    if (!staff) return;

    const logs = staff.record.leaveLogs || [];
    const targetLog = logs.find((l) => l.id === logId);
    const filteredLogs = logs.filter((l) => l.id !== logId);

    let updatedDiambil = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
    let updatedIjin = staff.record.jumlahIjin;

    if (targetLog && targetLog.statusApproval === 'Disetujui') {
      if (targetLog.jenis === 'Cuti Tahunan') {
        updatedDiambil = Math.max(0, updatedDiambil - targetLog.durasiHari);
      } else {
        updatedIjin = Math.max(0, updatedIjin - targetLog.durasiHari);
      }
    }

    const updatedStaff: Staff = {
      ...staff,
      record: {
        ...staff.record,
        cutiDiambil: updatedDiambil,
        sisaCuti: staff.record.jatahCuti - updatedDiambil,
        jumlahIjin: updatedIjin,
        leaveLogs: filteredLogs,
      },
    };

    handleSaveStaffRecord(updatedStaff);
    if (selectedStaffForHistory?.id === staffId) {
      setSelectedStaffForHistory(updatedStaff);
    }
  };

  // Filter staff list
  const filteredList = staffList.filter((staff) => {
    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = staff.nama.toLowerCase().includes(q);
      const matchNik = staff.nik.toLowerCase().includes(q);
      const matchIjin = staff.record.keteranganIjin?.toLowerCase().includes(q);
      if (!matchName && !matchNik && !matchIjin) return false;
    }

    // Status Staff
    if (statusFilter !== 'all' && staff.record.statusStaff !== statusFilter) return false;

    // Sisa Cuti Filter
    if (sisaFilter === 'normal' && staff.record.sisaCuti < 4) return false;
    if (sisaFilter === 'warning' && (staff.record.sisaCuti < 1 || staff.record.sisaCuti > 3)) return false;
    if (sisaFilter === 'defisit' && staff.record.sisaCuti > 0) return false;

    // Ijin Filter
    if (ijinFilter === 'has_ijin' && staff.record.jumlahIjin <= 0) return false;
    if (ijinFilter === 'high_ijin' && staff.record.jumlahIjin <= 3) return false;

    return true;
  });

  return (
    <div className="space-y-5">
      
      {/* Top Banner Guide - Soothing Deep Emerald-Teal Gradient */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-white p-5.5 rounded-2xl shadow-2xs border border-emerald-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              Modul Manajemen Hak Cuti & Rekap Presensi Ijin
            </div>
            <h2 className="text-xl font-black mt-1 text-white tracking-tight">
              Rekap Cuti & Ijin Staf CV. Izzati
            </h2>
            <p className="text-emerald-100 text-xs mt-1 max-w-2xl leading-relaxed">
              Atur jatah cuti tahunan per kategori, input riwayat ijin sakit/pribadi, dan pantau saldo sisa cuti real-time yang terintegrasi langsung dengan kalkulasi Rekomendasi HR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsBatchModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-black text-slate-950 bg-emerald-300 hover:bg-emerald-200 rounded-xl shadow-xs transition-all active:scale-95"
            >
              <Layers className="w-4 h-4 text-slate-900" />
              Atur Jatah Massal per Kategori
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Total Jatah Cuti */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Total Jatah Cuti
          </div>
          <div className="text-xl font-black text-slate-900 mt-1">
            {totalJatahCuti} <span className="text-xs font-semibold text-slate-400">Hari</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Seluruh Staf Aktif</p>
        </div>

        {/* Total Cuti Diambil */}
        <div className="bg-white p-3.5 rounded-2xl border border-fuchsia-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-fuchsia-800">
            Total Cuti Terpakai
          </div>
          <div className="text-xl font-black text-fuchsia-800 mt-1">
            {totalCutiDiambil} <span className="text-xs font-semibold text-slate-400">Hari</span>
          </div>
          <p className="text-[10px] text-fuchsia-700 mt-0.5 font-medium">Cuti Tahunan Diambil</p>
        </div>

        {/* Total Sisa Cuti */}
        <div className="bg-white p-3.5 rounded-2xl border border-emerald-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
            Sisa Cuti Aktif
          </div>
          <div className="text-xl font-black text-emerald-800 mt-1">
            {totalSisaCuti} <span className="text-xs font-semibold text-slate-400">Hari</span>
          </div>
          <p className="text-[10px] text-emerald-700 mt-0.5 font-medium">Saldo Hak Cuti Staf</p>
        </div>

        {/* Total Hari Ijin */}
        <div className="bg-white p-3.5 rounded-2xl border border-amber-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-amber-800">
            Total Presensi Ijin
          </div>
          <div className="text-xl font-black text-amber-800 mt-1">
            {totalHariIjin} <span className="text-xs font-semibold text-slate-400">Hari</span>
          </div>
          <p className="text-[10px] text-amber-700 mt-0.5 font-medium">Sakit, Dispen, & Personal</p>
        </div>

        {/* Over-leave / Defisit Alert */}
        <div className="bg-white p-3.5 rounded-2xl border border-rose-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-rose-800">
            Defisit Cuti (Over)
          </div>
          <div className="text-xl font-black text-rose-700 mt-1">
            {defisitCutiCount} <span className="text-xs font-semibold text-slate-400">Staf</span>
          </div>
          <p className="text-[10px] text-rose-700 font-extrabold mt-0.5">Sisa Cuti &lt; 0 Hari</p>
        </div>

        {/* High Absence Alert */}
        <div className="bg-white p-3.5 rounded-2xl border border-amber-200/90 shadow-2xs">
          <div className="text-[10px] font-black uppercase tracking-wider text-amber-900">
            Ijin Tinggi (&gt;3 Hari)
          </div>
          <div className="text-xl font-black text-amber-800 mt-1">
            {highIjinCount} <span className="text-xs font-semibold text-slate-400">Staf</span>
          </div>
          <p className="text-[10px] text-amber-800 font-extrabold mt-0.5">Perlu Atensi HR</p>
        </div>

      </div>

      {/* Interactive Controls & Filters */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
          
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama staf, NIK, atau keterangan ijin..."
              className="w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800"
            />
          </div>

          {/* Status Staff Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-700"
          >
            <option value="all">Semua Kategori (Tetap/Kontrak/Pengganti)</option>
            <option value="Tetap">Kategori: Staf Tetap</option>
            <option value="Kontrak">Kategori: Staf Kontrak</option>
            <option value="Pengganti">Kategori: Staf Pengganti</option>
          </select>

          {/* Sisa Cuti Status Filter */}
          <select
            value={sisaFilter}
            onChange={(e) => setSisaFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-700"
          >
            <option value="all">Semua Status Sisa Cuti</option>
            <option value="normal">Sisa Aman (&ge; 4 Hari)</option>
            <option value="warning">Sisa Hampir Habis (1-3 Hari)</option>
            <option value="defisit">Habis / Over-leave (&le; 0 Hari)</option>
          </select>

          {/* Ijin Status Filter */}
          <select
            value={ijinFilter}
            onChange={(e) => setIjinFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-700"
          >
            <option value="all">Semua Record Ijin</option>
            <option value="has_ijin">Memiliki Record Ijin (&gt; 0 Hari)</option>
            <option value="high_ijin">Ijin Tinggi (&gt; 3 Hari)</option>
          </select>

          {/* Reset Filters */}
          {(searchQuery || statusFilter !== 'all' || sisaFilter !== 'all' || ijinFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSisaFilter('all');
                setIjinFilter('all');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}

        </div>
      </div>

      {/* Main Leave & Absence Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">No & Nama Staf</th>
                <th className="py-3 px-3">Status Staf</th>
                <th className="py-3 px-3 text-center">Jatah Cuti (Thn)</th>
                <th className="py-3 px-3 text-center">Cuti Diambil</th>
                <th className="py-3 px-3 text-center">Sisa Cuti Aktif</th>
                <th className="py-3 px-3">Total Presensi Ijin</th>
                <th className="py-3 px-3">Rekomendasi HR</th>
                <th className="py-3 px-3 text-right">Aksi Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    <p className="font-semibold text-xs">Tidak ada data staf yang sesuai dengan filter.</p>
                  </td>
                </tr>
              ) : (
                filteredList.map((staff) => {
                  const cutiDiambil = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
                  const safeDiambil = Math.max(0, cutiDiambil);
                  const percentUsed = staff.record.jatahCuti > 0 
                    ? Math.min(100, Math.round((safeDiambil / staff.record.jatahCuti) * 100))
                    : 0;

                  const recStatus = calculateRecommendation(staff.record);
                  const recBadge = getRecommendationBadge(recStatus);

                  let sisaBadgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                  if (staff.record.sisaCuti <= 0) {
                    sisaBadgeClass = 'bg-rose-50 text-rose-800 border-rose-300 font-extrabold';
                  } else if (staff.record.sisaCuti <= 3) {
                    sisaBadgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
                  }

                  return (
                    <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* No & Nama */}
                      <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0 border border-slate-200">
                            {staff.no}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{staff.nama}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{staff.nik} • {staff.record.jabatan}</div>
                          </div>
                        </div>
                      </td>

                      {/* Status Staff */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                          {staff.record.statusStaff}
                        </span>
                      </td>

                      {/* Jatah Cuti (Interactive +/- inline edit) */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 p-0.5 rounded-lg">
                          <button
                            type="button"
                            onClick={() => handleInlineQuotaAdjust(staff, -1)}
                            className="w-5 h-5 text-[11px] font-bold text-slate-600 hover:bg-slate-200 rounded flex items-center justify-center transition-colors"
                            title="Kurangi Jatah Cuti 1 Hari"
                          >
                            -
                          </button>
                          <span className="font-bold text-slate-900 w-8 text-center text-xs">
                            {staff.record.jatahCuti}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleInlineQuotaAdjust(staff, 1)}
                            className="w-5 h-5 text-[11px] font-bold text-slate-600 hover:bg-slate-200 rounded flex items-center justify-center transition-colors"
                            title="Tambah Jatah Cuti 1 Hari"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Hari / Tahun</div>
                      </td>

                      {/* Cuti Diambil & Progress */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <div className="font-bold text-blue-700 text-xs">
                          {safeDiambil} Hari
                        </div>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden mx-auto mt-1 border border-slate-200">
                          <div
                            className={`h-full ${percentUsed >= 100 ? 'bg-rose-500' : percentUsed >= 75 ? 'bg-amber-500' : 'bg-blue-600'}`}
                            style={{ width: `${percentUsed}%` }}
                          ></div>
                        </div>
                      </td>

                      {/* Sisa Cuti Aktif */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold border ${sisaBadgeClass}`}>
                          {staff.record.sisaCuti} Hari
                        </span>
                        {staff.record.sisaCuti < 0 && (
                          <div className="text-[9px] text-rose-600 font-bold mt-0.5 uppercase tracking-wider">
                            Over-leave
                          </div>
                        )}
                      </td>

                      {/* Total Presensi Ijin & Note */}
                      <td className="py-2.5 px-3 whitespace-nowrap max-w-[180px]">
                        <div className="font-bold text-amber-800 text-xs">
                          {staff.record.jumlahIjin} Hari Ijin
                        </div>
                        {staff.record.keteranganIjin ? (
                          <div className="text-[10px] text-slate-500 truncate mt-0.5 italic" title={staff.record.keteranganIjin}>
                            "{staff.record.keteranganIjin}"
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 mt-0.5">Nihil Ijin</div>
                        )}
                      </td>

                      {/* Rekomendasi HR */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${recBadge.bgColor}`}>
                          <span>{recBadge.label}</span>
                        </div>
                      </td>

                      {/* Aksi Kelola */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          
                          {/* + Input Cuti/Ijin */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStaffForModal(staff);
                              setIsLogModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors"
                            title="Input / Update Cuti dan Ijin"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Input
                          </button>

                          {/* Riwayat Log */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStaffForHistory(staff);
                              setIsHistoryModalOpen(true);
                            }}
                            className="p-1 rounded text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
                            title="Lihat Riwayat Log Cuti & Ijin"
                          >
                            <History className="w-3.5 h-3.5 text-slate-600" />
                          </button>

                          {/* Gemini AI Analysis */}
                          <button
                            type="button"
                            onClick={() => onEvaluateAI(staff)}
                            className="p-1 rounded text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                            title="Analisis AI Gemini"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <BatchQuotaModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        staffList={staffList}
        onApplyBatchQuota={handleApplyBatchQuota}
      />

      <LeaveLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        staff={selectedStaffForModal}
        onSaveStaff={handleSaveStaffRecord}
      />

      <LeaveLogHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        staff={selectedStaffForHistory}
        onDeleteLog={handleDeleteLogItem}
      />

    </div>
  );
};
