import React, { useState } from 'react';
import { Staff } from '../types';
import { getContractAlertStatus, getLeaveAlertStatus } from '../utils/dateUtils';
import { calculateRecommendation } from '../data/initialStaffData';
import { 
  Bell, 
  X, 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight, 
  Info,
  User,
  Filter
} from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'danger' | 'warning' | 'info' | 'success';
  timestamp: string;
  staffId?: string;
  staffName?: string;
}

interface HRNotificationCenterProps {
  staffList: Staff[];
  toasts: ToastMessage[];
  onDismissToast: (id: string) => void;
  onSelectStaff: (staff: Staff) => void;
  onEvaluateAI: (staff: Staff) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const HRNotificationCenter: React.FC<HRNotificationCenterProps> = ({
  staffList,
  toasts,
  onDismissToast,
  onSelectStaff,
  onEvaluateAI,
  isOpen,
  onClose,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'sp' | 'kontrak' | 'cuti' | 'terlambat'>('all');

  // Compute critical alert lists
  const spStaffList = staffList.filter((s) => s.record.spCount > 0);
  
  const contractAlertStaffList = staffList.filter((s) => {
    const alert = getContractAlertStatus(s.record.statusStaff, s.record.tanggalBergabung, s.record.tanggalAkhirKontrak, s.no);
    return alert.isAlert;
  });

  const criticalLeaveStaffList = staffList.filter((s) => {
    const alert = getLeaveAlertStatus(s.record.sisaCuti);
    return alert.isAlert;
  });

  const highTardinessStaffList = staffList.filter((s) => s.record.jumlahKeterlambatan >= 3);

  const totalAlertCount = 
    spStaffList.length + 
    contractAlertStaffList.length + 
    criticalLeaveStaffList.length + 
    highTardinessStaffList.length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex justify-end transition-all">
      <div 
        className="bg-white w-full max-w-lg min-h-full shadow-2xl flex flex-col justify-between border-l border-slate-200 animate-in slide-in-from-right duration-250"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Drawer */}
        <div>
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-white p-5 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-400/30 text-amber-300 relative">
                <Bell className="w-5 h-5 animate-pulse" />
                {totalAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[9px] font-black flex items-center justify-center border border-white">
                    {totalAlertCount}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-black text-base text-white tracking-tight flex items-center gap-2">
                  Pusat Notifikasi Real-Time HR
                </h3>
                <p className="text-emerald-100 text-xs font-medium">
                  Atensi Cepat & Ambang Batas Pelanggaran SDM
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Counter Summary */}
          <div className="bg-slate-50 border-b border-slate-200 p-3 grid grid-cols-4 gap-1.5 text-center">
            <button
              type="button"
              onClick={() => setActiveCategory('sp')}
              className={`p-2 rounded-xl border transition-all text-left ${
                activeCategory === 'sp' ? 'bg-rose-600 text-white border-rose-700 shadow-2xs font-bold' : 'bg-white border-slate-200 text-slate-700 hover:bg-rose-50'
              }`}
            >
              <div className="text-[10px] font-black uppercase opacity-80">Surat Peringatan</div>
              <div className="text-base font-black mt-0.5">{spStaffList.length} Staf</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory('kontrak')}
              className={`p-2 rounded-xl border transition-all text-left ${
                activeCategory === 'kontrak' ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-2xs font-bold' : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              <div className="text-[10px] font-black uppercase opacity-80">Kontrak Berakhir</div>
              <div className="text-base font-black mt-0.5">{contractAlertStaffList.length} Staf</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory('cuti')}
              className={`p-2 rounded-xl border transition-all text-left ${
                activeCategory === 'cuti' ? 'bg-purple-600 text-white border-purple-700 shadow-2xs font-bold' : 'bg-white border-slate-200 text-slate-700 hover:bg-purple-50'
              }`}
            >
              <div className="text-[10px] font-black uppercase opacity-80">Cuti Kritis</div>
              <div className="text-base font-black mt-0.5">{criticalLeaveStaffList.length} Staf</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory('terlambat')}
              className={`p-2 rounded-xl border transition-all text-left ${
                activeCategory === 'terlambat' ? 'bg-teal-600 text-white border-teal-700 shadow-2xs font-bold' : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50'
              }`}
            >
              <div className="text-[10px] font-black uppercase opacity-80">Terlambat &ge;3x</div>
              <div className="text-base font-black mt-0.5">{highTardinessStaffList.length} Staf</div>
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="p-3 border-b border-slate-100 flex items-center justify-between gap-2 overflow-x-auto">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 shrink-0">
              <Filter className="w-3 h-3" /> Filter Alert:
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeCategory === 'all' ? 'bg-emerald-700 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Semua ({totalAlertCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('sp')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeCategory === 'sp' ? 'bg-rose-600 text-white shadow-2xs' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                SP ({spStaffList.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('kontrak')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeCategory === 'kontrak' ? 'bg-amber-500 text-slate-950 shadow-2xs' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                Kontrak ({contractAlertStaffList.length})
              </button>
            </div>
          </div>
        </div>

        {/* List of Alerts Content */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1 max-h-[65vh]">
          {totalAlertCount === 0 ? (
            <div className="text-center py-12 px-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
              <h4 className="font-extrabold text-slate-800 text-sm">Tidak Ada Alert Kritis Real-Time</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Seluruh staf dalam kondisi performa normal. Tidak ada pelanggaran SP aktif atau kontrak berakhir &le;30 hari.
              </p>
            </div>
          ) : (
            <>
              {/* Category 1: SP Violations */}
              {(activeCategory === 'all' || activeCategory === 'sp') && spStaffList.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-rose-800 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200/80 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                      Pelanggaran Surat Peringatan (SP) Active
                    </span>
                    <span className="font-bold">{spStaffList.length} Staf</span>
                  </div>

                  {spStaffList.map((staff) => (
                    <div 
                      key={'sp-' + staff.id}
                      className="p-3 bg-white border border-rose-200 rounded-xl shadow-2xs hover:border-rose-400 transition-all flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-md bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                              {staff.no}
                            </span>
                            <span className="font-extrabold text-xs text-slate-900">{staff.nama}</span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-600 text-white uppercase">
                              SP {staff.record.spCount}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-medium mt-1">
                            {staff.record.jabatan} • NIK: {staff.nik}
                          </p>
                          {staff.record.spDetail && (
                            <p className="text-[10px] text-rose-700 bg-rose-50 p-1.5 rounded-md mt-1 border border-rose-100 italic">
                              "{staff.record.spDetail}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectStaff(staff);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-2xs"
                        >
                          Lihat Detail Staf
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onEvaluateAI(staff);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                          Evaluasi AI Gemini
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Category 2: Contract Ending Alert */}
              {(activeCategory === 'all' || activeCategory === 'kontrak') && contractAlertStaffList.length > 0 && (
                <div className="space-y-2 mt-3">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/80 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      Alert Masa Kontrak Berakhir (&le; 30 Hari)
                    </span>
                    <span className="font-bold">{contractAlertStaffList.length} Staf</span>
                  </div>

                  {contractAlertStaffList.map((staff) => {
                    const alert = getContractAlertStatus(staff.record.statusStaff, staff.record.tanggalBergabung, staff.record.tanggalAkhirKontrak, staff.no);
                    return (
                      <div 
                        key={'kontrak-' + staff.id}
                        className="p-3 bg-white border border-amber-200 rounded-xl shadow-2xs hover:border-amber-400 transition-all flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0">
                                {staff.no}
                              </span>
                              <span className="font-extrabold text-xs text-slate-900">{staff.nama}</span>
                              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-amber-500 text-slate-950 uppercase">
                                Kontrak
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 font-medium mt-1">
                              {staff.record.jabatan} • NIK: {staff.nik}
                            </p>
                            <p className="text-[10px] font-bold text-rose-700 mt-1">
                              {alert.badgeText}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectStaff(staff);
                              onClose();
                            }}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold transition-all shadow-2xs"
                          >
                            Perpanjang / Edit Status
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Category 3: Critical Leave Alert */}
              {(activeCategory === 'all' || activeCategory === 'cuti') && criticalLeaveStaffList.length > 0 && (
                <div className="space-y-2 mt-3">
                  <div className="text-[10px] font-black uppercase tracking-wider text-purple-900 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200/80 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-purple-600" />
                      Alert Ambang Batas Sisa Cuti Kritis (&lt; 2 Hari)
                    </span>
                    <span className="font-bold">{criticalLeaveStaffList.length} Staf</span>
                  </div>

                  {criticalLeaveStaffList.map((staff) => {
                    const alert = getLeaveAlertStatus(staff.record.sisaCuti);
                    return (
                      <div 
                        key={'cuti-' + staff.id}
                        className="p-3 bg-white border border-purple-200 rounded-xl shadow-2xs hover:border-purple-400 transition-all flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-md bg-purple-700 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                                {staff.no}
                              </span>
                              <span className="font-extrabold text-xs text-slate-900">{staff.nama}</span>
                              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-purple-100 text-purple-900 border border-purple-200">
                                {staff.record.sisaCuti} Hari Sisa
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 font-medium mt-1">
                              {staff.record.jabatan} • Jatah: {staff.record.jatahCuti} Hari
                            </p>
                            <p className="text-[10px] font-bold text-rose-700 mt-1">
                              {alert.badgeText}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectStaff(staff);
                              onClose();
                            }}
                            className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold transition-all shadow-2xs"
                          >
                            Atur Jatah / Detail Staf
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Category 4: High Tardiness Alert */}
              {(activeCategory === 'all' || activeCategory === 'terlambat') && highTardinessStaffList.length > 0 && (
                <div className="space-y-2 mt-3">
                  <div className="text-[10px] font-black uppercase tracking-wider text-teal-900 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/80 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-600" />
                      Alert Ambang Batas Keterlambatan Tinggi (&ge; 3x)
                    </span>
                    <span className="font-bold">{highTardinessStaffList.length} Staf</span>
                  </div>

                  {highTardinessStaffList.map((staff) => (
                    <div 
                      key={'terlambat-' + staff.id}
                      className="p-3 bg-white border border-teal-200 rounded-xl shadow-2xs hover:border-teal-400 transition-all flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-md bg-teal-700 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                              {staff.no}
                            </span>
                            <span className="font-extrabold text-xs text-slate-900">{staff.nama}</span>
                            <span className="px-2 py-0.5 rounded text-[9px] font-black bg-rose-100 text-rose-800 border border-rose-200">
                              {staff.record.jumlahKeterlambatan}x Terlambat
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-medium mt-1">
                            {staff.record.jabatan} • NIK: {staff.nik}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectStaff(staff);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition-all shadow-2xs"
                        >
                          Tinjau Presensi / Detail
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Drawer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            Atensi Real-Time HR CV. Izzati
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-2xs"
          >
            Tutup Panel Notifikasi
          </button>
        </div>
      </div>
    </div>
  );
};

interface FloatingToastsProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  onSelectStaffById?: (staffId: string) => void;
}

export const FloatingToasts: React.FC<FloatingToastsProps> = ({
  toasts,
  onDismiss,
  onSelectStaffById,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isDanger = toast.type === 'danger';
        const isWarning = toast.type === 'warning';
        const isSuccess = toast.type === 'success';

        let borderBg = 'border-emerald-500 bg-white text-slate-900';
        let iconElem = <Info className="w-5 h-5 text-emerald-600 shrink-0" />;

        if (isDanger) {
          borderBg = 'border-rose-500 bg-rose-950 text-white shadow-rose-950/20';
          iconElem = <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 animate-bounce" />;
        } else if (isWarning) {
          borderBg = 'border-amber-500 bg-slate-950 text-white shadow-amber-950/20';
          iconElem = <Clock className="w-5 h-5 text-amber-400 shrink-0 animate-pulse" />;
        } else if (isSuccess) {
          borderBg = 'border-emerald-500 bg-emerald-950 text-white shadow-emerald-950/20';
          iconElem = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-2xl border-2 shadow-2xl transition-all duration-300 flex items-start justify-between gap-3 ${borderBg} animate-in slide-in-from-bottom duration-300`}
          >
            <div className="flex items-start gap-2.5">
              {iconElem}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-xs uppercase tracking-wider">{toast.title}</h4>
                  <span className="text-[9px] opacity-70 font-mono">{toast.timestamp}</span>
                </div>
                <p className="text-xs font-semibold mt-1 leading-relaxed opacity-90">{toast.message}</p>

                {toast.staffId && onSelectStaffById && (
                  <button
                    type="button"
                    onClick={() => onSelectStaffById(toast.staffId!)}
                    className="mt-2 text-[10px] font-black underline hover:text-amber-300 flex items-center gap-1 transition-colors"
                  >
                    Buka Staf {toast.staffName} <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
