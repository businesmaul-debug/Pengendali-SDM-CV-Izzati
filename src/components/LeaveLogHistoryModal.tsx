import React from 'react';
import { Staff, LeaveLog } from '../types';
import { X, Trash2, Calendar, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface LeaveLogHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  staff: Staff | null;
  onDeleteLog: (staffId: string, logId: string) => void;
}

export const LeaveLogHistoryModal: React.FC<LeaveLogHistoryModalProps> = ({
  isOpen,
  onClose,
  staff,
  onDeleteLog,
}) => {
  if (!isOpen || !staff) return null;

  const logs = staff.record.leaveLogs || [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-600 font-bold text-white flex items-center justify-center text-xs">
              {staff.no}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                Riwayat Cuti & Ijin: {staff.nama}
              </h2>
              <p className="text-[11px] text-slate-400">
                NIK: {staff.nik} • {staff.record.jabatan}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Log List Body */}
        <div className="p-5 overflow-y-auto space-y-3 text-xs">
          {logs.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-bold text-slate-700">Belum Ada Riwayat Log Cuti / Ijin</p>
              <p className="text-slate-500 text-[11px]">
                Seluruh pengajuan cuti dan ijin yang diinput akan tercatat secara runut di sini.
              </p>
            </div>
          ) : (
            logs.map((log) => {
              let badgeBg = 'bg-blue-50 text-blue-800 border-blue-200';
              if (log.jenis === 'Ijin Sakit') badgeBg = 'bg-amber-50 text-amber-800 border-amber-200';
              if (log.jenis === 'Tanpa Keterangan') badgeBg = 'bg-rose-50 text-rose-800 border-rose-200';

              let approvalBadge = 'bg-emerald-100 text-emerald-800';
              if (log.statusApproval === 'Pending') approvalBadge = 'bg-amber-100 text-amber-800';
              if (log.statusApproval === 'Ditolak') approvalBadge = 'bg-rose-100 text-rose-800';

              return (
                <div
                  key={log.id}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${badgeBg}`}>
                        {log.jenis}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${approvalBadge}`}>
                        {log.statusApproval}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {log.tanggal}
                      </span>
                    </div>

                    <div className="font-bold text-slate-900 text-xs mt-1">
                      Durasi: {log.durasiHari} Hari
                    </div>

                    {log.keterangan && (
                      <p className="text-slate-600 text-[11px] bg-white p-2 rounded border border-slate-200/80 mt-1 italic">
                        "{log.keterangan}"
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteLog(staff.id, log.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                    title="Hapus entri log ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
