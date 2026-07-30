import React, { useState } from 'react';
import { Staff, StaffStatus } from '../types';
import { X, CheckCircle2, ShieldCheck, Layers } from 'lucide-react';

interface BatchQuotaModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: Staff[];
  onApplyBatchQuota: (presets: Record<StaffStatus, number>, recalculateSisa: boolean) => void;
}

export const BatchQuotaModal: React.FC<BatchQuotaModalProps> = ({
  isOpen,
  onClose,
  staffList,
  onApplyBatchQuota,
}) => {
  if (!isOpen) return null;

  const [presetTetap, setPresetTetap] = useState<number>(12);
  const [presetKontrak, setPresetKontrak] = useState<number>(12);
  const [presetPengganti, setPresetPengganti] = useState<number>(0);
  const [recalculateSisa, setRecalculateSisa] = useState<boolean>(true);

  const countTetap = staffList.filter((s) => s.record.statusStaff === 'Tetap').length;
  const countKontrak = staffList.filter((s) => s.record.statusStaff === 'Kontrak').length;
  const countPengganti = staffList.filter((s) => s.record.statusStaff === 'Pengganti').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyBatchQuota(
      {
        Tetap: presetTetap,
        Kontrak: presetKontrak,
        Pengganti: presetPengganti,
      },
      recalculateSisa
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600/30 border border-blue-500/40 rounded-lg text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Pengaturan Jatah Cuti Massal
              </h2>
              <p className="text-xs text-slate-400">
                Atur kuota cuti tahunan serentak berdasarkan Kategori Staf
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-slate-700">
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-900 leading-relaxed">
            <p className="font-semibold text-[11px] uppercase tracking-wider mb-0.5 text-blue-800">
              Ketentuan Hak Cuti Tahunan CV. Izzati
            </p>
            Perubahan jatah cuti di bawah ini akan secara otomatis memperbarui kuota tahunan seluruh staf aktif sesuai kategori yang dipilih.
          </div>

          {/* Preset Grid */}
          <div className="space-y-3">
            
            {/* Tetap */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Staf Tetap ({countTetap} Staf)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Standar reguler: 12 Hari Cuti / Tahun
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={presetTetap}
                  onChange={(e) => setPresetTetap(parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1 bg-white border border-slate-300 rounded-lg text-center font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-500/20"
                />
                <span className="text-slate-500 font-medium">Hari</span>
              </div>
            </div>

            {/* Kontrak */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  Staf Kontrak ({countKontrak} Staf)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Standar kontrak: 6 - 12 Hari / Tahun
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={presetKontrak}
                  onChange={(e) => setPresetKontrak(parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1 bg-white border border-slate-300 rounded-lg text-center font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-500/20"
                />
                <span className="text-slate-500 font-medium">Hari</span>
              </div>
            </div>

            {/* Pengganti */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                  Staf Pengganti ({countPengganti} Staf)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Dokter / staf pengganti non-cuti (0 Hari)
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={presetPengganti}
                  onChange={(e) => setPresetPengganti(parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1 bg-white border border-slate-300 rounded-lg text-center font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-500/20"
                />
                <span className="text-slate-500 font-medium">Hari</span>
              </div>
            </div>

          </div>

          {/* Option Checkbox */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <label className="flex items-start gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recalculateSisa}
                onChange={(e) => setRecalculateSisa(e.target.checked)}
                className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="font-bold text-slate-800 text-xs">
                  Kalkulasi Ulang Sisa Cuti Otomatis
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sisa cuti akan disesuaikan secara matematis: <code className="bg-slate-200 px-1 rounded text-slate-800">Sisa Cuti = Jatah Baru - Cuti Diambil</code>
                </p>
              </div>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Terapkan Jatah Massal
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
