import React, { useState } from 'react';
import { ActivityLog, ActivityActionType } from '../types';
import { 
  History, 
  Search, 
  Filter, 
  User, 
  Clock, 
  FileText, 
  Plus, 
  Download, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ChevronRight,
  ShieldCheck,
  UserCheck,
  Layers,
  ArrowRight
} from 'lucide-react';

interface ActivityLogViewProps {
  logs: ActivityLog[];
  onAddManualLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
  onClearLogs?: () => void;
  currentOperatorName: string;
  onChangeOperatorName: (name: string) => void;
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({
  logs,
  onAddManualLog,
  onClearLogs,
  currentOperatorName,
  onChangeOperatorName,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedActionType, setSelectedActionType] = useState<string>('all');
  const [isAddingLogModalOpen, setIsAddingLogModalOpen] = useState(false);
  const [selectedLogDetail, setSelectedLogDetail] = useState<ActivityLog | null>(null);

  // New Manual Log Form State
  const [newStaffName, setNewStaffName] = useState('');
  const [newActionType, setNewActionType] = useState<ActivityActionType>('Update Data Staf');
  const [newDescription, setNewDescription] = useState('');

  // Filtering
  const filteredLogs = logs.filter((log) => {
    // Search
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchOperator = log.operatorName.toLowerCase().includes(q);
      const matchStaff = log.staffName?.toLowerCase().includes(q);
      const matchDesc = log.description.toLowerCase().includes(q);
      const matchAction = log.actionType.toLowerCase().includes(q);
      if (!matchOperator && !matchStaff && !matchDesc && !matchAction) return false;
    }

    // Action Type
    if (selectedActionType !== 'all' && log.actionType !== selectedActionType) {
      return false;
    }

    return true;
  });

  const handleExportCSV = () => {
    if (logs.length === 0) {
      alert('Belum ada log aktivitas untuk diexport.');
      return;
    }

    const headers = ['ID', 'Waktu', 'Operator', 'Peran Operator', 'Nama Staf', 'Jenis Aktivitas', 'Keterangan'];
    const rows = logs.map(l => [
      `"${l.id}"`,
      `"${l.timestamp}"`,
      `"${l.operatorName}"`,
      `"${l.operatorRole}"`,
      `"${l.staffName || '-'}"`,
      `"${l.actionType}"`,
      `"${l.description.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `log_aktivitas_sdm_cv_izzati_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateManualLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDescription.trim()) {
      alert('Harap isi keterangan aktivitas.');
      return;
    }

    onAddManualLog({
      operatorName: currentOperatorName || 'Admin HRD',
      operatorRole: 'Manajer HRD / Pengawas SDM',
      staffName: newStaffName.trim() || 'Umum / Seluruh Staf',
      actionType: newActionType,
      description: newDescription.trim(),
    });

    setNewStaffName('');
    setNewDescription('');
    setIsAddingLogModalOpen(false);
  };

  const getBadgeColor = (action: ActivityActionType) => {
    switch (action) {
      case 'Tambah Staf Baru':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Update Data Staf':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pengajuan Cuti / Ijin':
      case 'Persetujuan Cuti':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Penyesuaian Shift':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Evaluasi AI HR':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Reset Data SDM':
      case 'Hapus Staf':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-white p-6 rounded-2xl shadow-xs border border-emerald-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-full pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-amber-300 text-[10px] font-black uppercase tracking-widest">
              <History className="w-4 h-4" />
              Sistem Audit & Akuntabilitas Manajemen SDM
            </div>
            <h2 className="text-xl sm:text-2xl font-black mt-1 text-white tracking-tight flex items-center gap-2">
              Log Aktivitas & Perubahan Data Staf
            </h2>
            <p className="text-emerald-100 text-xs mt-1 max-w-2xl leading-relaxed">
              Mencatat secara otomatis setiap perubahan data staf, penyesuaian shift jaga, rekap cuti, hingga evaluasi AI demi transparansi dan akuntabilitas kepemimpinan CV. Izzati.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Operator Identifier Input */}
            <div className="bg-emerald-950/70 border border-emerald-700/80 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 backdrop-blur-xs">
              <User className="w-3.5 h-3.5 text-amber-300" />
              <div className="text-left">
                <span className="text-[9px] text-emerald-200 uppercase font-black block">Operator Aktif</span>
                <input
                  type="text"
                  value={currentOperatorName}
                  onChange={(e) => onChangeOperatorName(e.target.value)}
                  className="bg-transparent font-bold text-white focus:outline-none focus:border-amber-300 text-xs w-36 sm:w-44"
                  placeholder="Nama Operator..."
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAddingLogModalOpen(true)}
              className="px-3.5 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Catat Log Manual
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900 text-slate-100 border border-emerald-700/80 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all active:scale-95"
              title="Unduh log dalam format CSV"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              Export Log
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Log Tercatat</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{logs.length} <span className="text-xs font-semibold text-slate-400">Entri</span></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Update Data Staf</span>
          <div className="text-2xl font-black text-blue-700 mt-1">
            {logs.filter(l => l.actionType === 'Update Data Staf').length} <span className="text-xs font-semibold text-slate-400">Kali</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-black uppercase tracking-widest text-purple-600">Cuti & Ijin</span>
          <div className="text-2xl font-black text-purple-700 mt-1">
            {logs.filter(l => l.actionType.includes('Cuti')).length} <span className="text-xs font-semibold text-slate-400">Transaksi</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Petugas Operator</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {Array.from(new Set(logs.map(l => l.operatorName))).length} <span className="text-xs font-semibold text-slate-400">Orang</span>
          </div>
        </div>
      </div>

      {/* Filter Controls & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari operator, nama staf, keterangan..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
          />
        </div>

        {/* Action Type Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedActionType}
            onChange={(e) => setSelectedActionType(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="all">Semua Jenis Aktivitas</option>
            <option value="Update Data Staf">Update Data Staf</option>
            <option value="Tambah Staf Baru">Tambah Staf Baru</option>
            <option value="Pengajuan Cuti / Ijin">Pengajuan Cuti / Ijin</option>
            <option value="Penyesuaian Shift">Penyesuaian Shift</option>
            <option value="Evaluasi AI HR">Evaluasi AI HR</option>
            <option value="Reset Data SDM">Reset / Import Data</option>
          </select>

          {onClearLogs && logs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Apakah Anda yakin ingin menghapus semua riwayat log aktivitas? Action ini tidak dapat dibatalkan.')) {
                  onClearLogs();
                }
              }}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-all shrink-0"
              title="Bersihkan Log"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Activity Timeline / Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <History className="w-12 h-12 mx-auto text-slate-300" />
            <p className="font-bold text-sm text-slate-600">Tidak ada log aktivitas ditemukan</p>
            <p className="text-xs">Coba sesuaikan kata kunci pencarian atau filter jenis aktivitas Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-slate-100 font-black uppercase tracking-wider text-[10px] antialiased">
                <tr>
                  <th className="py-3 px-4">Waktu Log</th>
                  <th className="py-3 px-4">Operator (Pengubah)</th>
                  <th className="py-3 px-4">Target Staf</th>
                  <th className="py-3 px-4">Aktivitas</th>
                  <th className="py-3 px-4">Detail Perubahan</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/90 transition-all duration-150">
                    
                    {/* Timestamp */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        {log.timestamp}
                      </div>
                    </td>

                    {/* Operator */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-slate-900">{log.operatorName}</div>
                      <div className="text-[10px] text-slate-400 font-semibold">{log.operatorRole}</div>
                    </td>

                    {/* Staff Name */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                        {log.staffName || 'Seluruh Staf'}
                      </span>
                    </td>

                    {/* Action Type Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${getBadgeColor(log.actionType)}`}>
                        {log.actionType}
                      </span>
                    </td>

                    {/* Description & Value Changes */}
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800 font-medium text-xs leading-relaxed max-w-md">
                        {log.description}
                      </p>
                      {log.details && log.details.length > 0 && (
                        <div className="mt-1.5 space-y-1">
                          {log.details.map((d, idx) => (
                            <div key={idx} className="text-[10px] bg-slate-50 p-1.5 rounded-md border border-slate-200/80 flex items-center gap-1.5 font-mono text-slate-600">
                              <span className="font-bold text-slate-800">{d.fieldChanged}:</span>
                              <span className="text-rose-600 line-through">{d.oldValue}</span>
                              <ArrowRight className="w-3 h-3 text-slate-400" />
                              <span className="text-emerald-700 font-bold">{d.newValue}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>

                    {/* Action Button */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedLogDetail(log)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] border border-slate-200 transition-all shadow-2xs"
                      >
                        Detail
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Add Log Modal */}
      {isAddingLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-500" />
                Tambah Catatan Audit / Log Manual
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingLogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateManualLogSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Nama Operator / Petugas
                </label>
                <input
                  type="text"
                  value={currentOperatorName}
                  onChange={(e) => onChangeOperatorName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Target Staf / Bagian (Opsional)
                </label>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="Contoh: Sinta Nur / Tim Poli Gigi"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Kategori Aktivitas
                </label>
                <select
                  value={newActionType}
                  onChange={(e) => setNewActionType(e.target.value as ActivityActionType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value="Update Data Staf">Update Data Staf</option>
                  <option value="Pengajuan Cuti / Ijin">Pengajuan Cuti / Ijin</option>
                  <option value="Penyesuaian Shift">Penyesuaian Shift</option>
                  <option value="Evaluasi AI HR">Evaluasi AI HR / Mentoring</option>
                  <option value="Tambah Staf Baru">Tambah Staf Baru</option>
                  <option value="Reset Data SDM">Lain-lain / Kebijakan Internal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Keterangan Perubahan / Catatan Management
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                  required
                  placeholder="Tuliskan alasan perubahan, hasil rapat kepemimpinan, atau instruksi tertulis..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingLogModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200 transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs transition-all shadow-xs"
                >
                  Simpan Ke Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Detail Modal */}
      {selectedLogDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                <h3 className="font-black text-slate-900 text-base">Detail Log Akuntabilitas</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLogDetail(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">ID Log</span>
                  <strong className="text-slate-900 font-mono">{selectedLogDetail.id}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Waktu Transaksi</span>
                  <strong className="text-slate-900">{selectedLogDetail.timestamp}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Petugas Operator</span>
                  <strong className="text-slate-900">{selectedLogDetail.operatorName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Peran / Jabatan</span>
                  <strong className="text-slate-900">{selectedLogDetail.operatorRole}</strong>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Target Staf</span>
                <div className="p-2.5 bg-blue-50/50 rounded-xl border border-blue-100 font-bold text-blue-900">
                  {selectedLogDetail.staffName || 'Seluruh Staf'}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Keterangan Aktivitas</span>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed font-medium">
                  {selectedLogDetail.description}
                </div>
              </div>

              {selectedLogDetail.details && selectedLogDetail.details.length > 0 && (
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Riwayat Perubahan Nilai</span>
                  <div className="space-y-1.5">
                    {selectedLogDetail.details.map((d, i) => (
                      <div key={i} className="p-2.5 bg-slate-900 text-white rounded-xl text-[11px] font-mono space-y-1">
                        <div className="font-bold text-amber-400">{d.fieldChanged}</div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-rose-400 line-through">Semula: {d.oldValue}</span>
                          <span className="text-emerald-400 font-bold">Menjadi: {d.newValue}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 text-right">
              <button
                type="button"
                onClick={() => setSelectedLogDetail(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
