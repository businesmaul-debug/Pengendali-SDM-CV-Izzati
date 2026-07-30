import React, { useState } from 'react';
import { Staff, LeaveType, LeaveLog } from '../types';
import { X, Save, Calendar, Plus, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface LeaveLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  staff: Staff | null;
  onSaveStaff: (updatedStaff: Staff) => void;
}

export const LeaveLogModal: React.FC<LeaveLogModalProps> = ({
  isOpen,
  onClose,
  staff,
  onSaveStaff,
}) => {
  if (!isOpen || !staff) return null;

  const [activeMode, setActiveMode] = useState<'NEW_ENTRY' | 'MANUAL_OVERRIDE'>('NEW_ENTRY');

  // New Log Entry State
  const [jenis, setJenis] = useState<LeaveType>('Cuti Tahunan');
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
  const [durasiHari, setDurasiHari] = useState<number>(1);
  const [keterangan, setKeterangan] = useState<string>('');
  const [statusApproval, setStatusApproval] = useState<'Disetujui' | 'Pending' | 'Ditolak'>('Disetujui');

  // Manual Override State
  const initialCutiDiambil = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
  const [jatahCuti, setJatahCuti] = useState<number>(staff.record.jatahCuti);
  const [cutiDiambil, setCutiDiambil] = useState<number>(Math.max(0, initialCutiDiambil));
  const [jumlahIjin, setJumlahIjin] = useState<number>(staff.record.jumlahIjin);
  const [keteranganIjin, setKeteranganIjin] = useState<string>(staff.record.keteranganIjin || '');

  // Computed sisa cuti in manual mode
  const computedSisa = jatahCuti - cutiDiambil;

  const handleAddNewLog = (e: React.FormEvent) => {
    e.preventDefault();

    const newLog: LeaveLog = {
      id: 'log-' + Date.now(),
      tanggal,
      jenis,
      durasiHari,
      keterangan: keterangan.trim() || jenis,
      statusApproval,
      createdDate: new Date().toISOString(),
    };

    let updatedJatah = staff.record.jatahCuti;
    let updatedDiambil = staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti);
    let updatedIjin = staff.record.jumlahIjin;
    let updatedKeteranganIjin = staff.record.keteranganIjin || '';

    // Only deduct / update balances if status is Disetujui
    if (statusApproval === 'Disetujui') {
      if (jenis === 'Cuti Tahunan') {
        updatedDiambil += durasiHari;
      } else {
        updatedIjin += durasiHari;
        if (keterangan.trim()) {
          updatedKeteranganIjin = updatedKeteranganIjin
            ? `${updatedKeteranganIjin}; ${jenis}: ${keterangan.trim()}`
            : `${jenis}: ${keterangan.trim()}`;
        }
      }
    }

    const updatedSisaCuti = updatedJatah - updatedDiambil;

    const updatedStaff: Staff = {
      ...staff,
      record: {
        ...staff.record,
        jatahCuti: updatedJatah,
        cutiDiambil: updatedDiambil,
        sisaCuti: updatedSisaCuti,
        jumlahIjin: updatedIjin,
        keteranganIjin: updatedKeteranganIjin,
        leaveLogs: [newLog, ...(staff.record.leaveLogs || [])],
      },
    };

    onSaveStaff(updatedStaff);
    onClose();
  };

  const handleSaveManualOverride = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedStaff: Staff = {
      ...staff,
      record: {
        ...staff.record,
        jatahCuti,
        cutiDiambil,
        sisaCuti: jatahCuti - cutiDiambil,
        jumlahIjin,
        keteranganIjin: keteranganIjin.trim(),
      },
    };

    onSaveStaff(updatedStaff);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 font-bold text-white flex items-center justify-center text-xs">
              {staff.no}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                Kelola Cuti & Ijin: {staff.nama}
              </h2>
              <p className="text-[11px] text-slate-400">
                {staff.record.jabatan} • Status {staff.record.statusStaff}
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

        {/* Current Balance Summary Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-4 gap-2 text-center text-xs shrink-0">
          <div className="bg-white p-1.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Jatah</div>
            <div className="font-bold text-slate-900 text-sm">{staff.record.jatahCuti} Hri</div>
          </div>
          <div className="bg-white p-1.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Diambil</div>
            <div className="font-bold text-blue-700 text-sm">
              {staff.record.cutiDiambil ?? (staff.record.jatahCuti - staff.record.sisaCuti)} Hri
            </div>
          </div>
          <div className="bg-white p-1.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Sisa Cuti</div>
            <div className={`font-bold text-sm ${staff.record.sisaCuti < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              {staff.record.sisaCuti} Hri
            </div>
          </div>
          <div className="bg-white p-1.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Ijin</div>
            <div className="font-bold text-amber-700 text-sm">{staff.record.jumlahIjin} Hri</div>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-slate-200 text-xs font-bold bg-slate-100/70 p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveMode('NEW_ENTRY')}
            className={`flex-1 py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeMode === 'NEW_ENTRY'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            Input Cuti / Ijin Baru
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('MANUAL_OVERRIDE')}
            className={`flex-1 py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeMode === 'MANUAL_OVERRIDE'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Edit Saldo & Quota Direct
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 overflow-y-auto text-xs text-slate-700">
          {activeMode === 'NEW_ENTRY' ? (
            <form onSubmit={handleAddNewLog} className="space-y-3.5">
              
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Kategori Pengajuan / Transaksi
                </label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as LeaveType)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Cuti Tahunan">Cuti Tahunan (Memotong Saldo Cuti)</option>
                  <option value="Ijin Sakit">Ijin Sakit (Dengan/Tanpa Surat Dokter)</option>
                  <option value="Ijin Pribadi">Ijin Pribadi / Keperluan Keluarga</option>
                  <option value="Ijin Khusus / Dispen">Ijin Khusus / Dispensasi / Pelatihan</option>
                  <option value="Tanpa Keterangan">Tanpa Keterangan / Alpa</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Tanggal Pelaksanaan
                  </label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Durasi (Hari)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={durasiHari}
                    onChange={(e) => setDurasiHari(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-blue-700"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Keterangan / Alasan Lengkap
                </label>
                <textarea
                  rows={2}
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Contoh: Acara pernikahan keluarga di Bandung, Surat sakit terlampir..."
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Status Verifikasi / Persetujuan HRD
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusApproval('Disetujui')}
                    className={`py-1.5 px-2 rounded-lg border font-bold text-center transition-all ${
                      statusApproval === 'Disetujui'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-400/30'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Disetujui
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusApproval('Pending')}
                    className={`py-1.5 px-2 rounded-lg border font-bold text-center transition-all ${
                      statusApproval === 'Pending'
                        ? 'bg-amber-50 text-amber-800 border-amber-300 ring-2 ring-amber-400/30'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Pending
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatusApproval('Ditolak')}
                    className={`py-1.5 px-2 rounded-lg border font-bold text-center transition-all ${
                      statusApproval === 'Ditolak'
                        ? 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-400/30'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Ditolak
                  </button>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Simpan Transaksi Log
                </button>
              </div>

            </form>
          ) : (
            <form onSubmit={handleSaveManualOverride} className="space-y-3.5">
              
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 leading-relaxed text-[11px]">
                <strong className="font-bold">Mode Edit Langsung (Override):</strong> Perubahan angka di sini akan langsung menetapkan saldo akhir cuti dan ijin tanpa harus menambah entri riwayat.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Jatah Cuti Tahunan
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={jatahCuti}
                    onChange={(e) => setJatahCuti(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Total Cuti Diambil
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={cutiDiambil}
                    onChange={(e) => setCutiDiambil(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-blue-700"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <span className="font-bold text-slate-700">Kalkulasi Sisa Cuti Baru:</span>
                <span className={`font-bold text-sm ${computedSisa < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {computedSisa} Hari {computedSisa < 0 && '(Over-leave/Defisit)'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Total Hari Ijin Tidak Masuk
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={jumlahIjin}
                    onChange={(e) => setJumlahIjin(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-amber-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Catatan/Keterangan Ijin Utama
                  </label>
                  <input
                    type="text"
                    value={keteranganIjin}
                    onChange={(e) => setKeteranganIjin(e.target.value)}
                    placeholder="Contoh: Ijin keluarga, sakit flu..."
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Simpan Perubahan Saldo
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
