import React, { useState } from 'react';
import { Staff, StaffStatus, RecommendationStatus, YearlyStatus, MultiClinicSchedule } from '../types';
import { calculateRecommendation } from '../data/initialStaffData';
import { calculateTenure, getDefaultMultiClinicSchedule, getDefaultStatusHistory, formatIndonesianDate } from '../utils/dateUtils';
import { calculateIncentivePenalty, formatRupiah } from '../utils/calculatorUtils';
import { 
  X, 
  Save, 
  Plus, 
  Trash2, 
  Sparkles, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  Award, 
  UserCheck, 
  Briefcase,
  FileText,
  Loader2,
  Building2,
  History,
  Printer
} from 'lucide-react';

interface StaffDetailModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedStaff: Staff) => void;
  onRunAIEvaluation?: (staff: Staff) => Promise<string | null>;
}

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({
  staff,
  isOpen,
  onClose,
  onSave,
  onRunAIEvaluation,
}) => {
  if (!isOpen || !staff) return null;

  const [formData, setFormData] = useState<Staff>(() => {
    const joinDate = staff.record.tanggalBergabung || '2022-01-15';
    const statusHistory = staff.record.statusHistory || getDefaultStatusHistory(staff.record.statusStaff, joinDate, 2026);
    const multiClinicSchedule = staff.record.multiClinicSchedule || getDefaultMultiClinicSchedule(staff.record.jagaMingguan, staff.record.jabatan, staff.no);

    return {
      ...staff,
      record: {
        ...staff.record,
        tanggalBergabung: joinDate,
        statusHistory,
        multiClinicSchedule,
      },
    };
  });

  const [newSpDetailText, setNewSpDetailText] = useState('');
  const [newPrestasiText, setNewPrestasiText] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);

  // New year status form state
  const [newYearNum, setNewYearNum] = useState<number>(2023);
  const [newYearStatus, setNewYearStatus] = useState<StaffStatus>('Kontrak');
  const [newYearCatatan, setNewYearCatatan] = useState<string>('');

  const tenure = calculateTenure(formData.record.tanggalBergabung);
  const calculatedRec = calculateRecommendation(formData.record);


  const handleRecordChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      record: {
        ...prev.record,
        [field]: value,
      },
    }));
  };

  const handleAddYearlyStatus = () => {
    if (!newYearNum) return;
    const currentHist = formData.record.statusHistory || [];
    if (currentHist.some((h) => h.tahun === newYearNum)) {
      alert(`Status untuk tahun ${newYearNum} sudah ada! Silakan edit dari daftar.`);
      return;
    }

    const updatedHist: YearlyStatus[] = [
      ...currentHist,
      {
        tahun: newYearNum,
        status: newYearStatus,
        catatan: newYearCatatan.trim() || `Status Kepegawaian Tahun ${newYearNum}`,
      },
    ].sort((a, b) => b.tahun - a.tahun);

    handleRecordChange('statusHistory', updatedHist);
    setNewYearCatatan('');
  };

  const handleRemoveYearlyStatus = (tahun: number) => {
    const currentHist = formData.record.statusHistory || [];
    const updated = currentHist.filter((h) => h.tahun !== tahun);
    handleRecordChange('statusHistory', updated);
  };

  const handleUpdateClinicSchedule = (clinicKey: 'klinikIzzati' | 'dentalcareSolution' | 'dentisthetic', field: 'frekuensiMingguan' | 'jadwalHari', value: any) => {
    const currentSched = formData.record.multiClinicSchedule || getDefaultMultiClinicSchedule(formData.record.jagaMingguan, formData.record.jabatan, formData.no);
    const updatedClinic = {
      ...currentSched[clinicKey],
      [field]: value,
    };

    const newMultiSched: MultiClinicSchedule = {
      ...currentSched,
      [clinicKey]: updatedClinic,
    };

    const totalWeekly = newMultiSched.klinikIzzati.frekuensiMingguan + newMultiSched.dentalcareSolution.frekuensiMingguan + newMultiSched.dentisthetic.frekuensiMingguan;

    setFormData((prev) => ({
      ...prev,
      record: {
        ...prev.record,
        multiClinicSchedule: newMultiSched,
        jagaMingguan: totalWeekly,
        jagaBulanan: totalWeekly * 4,
      },
    }));
  };


  const handleAddSpDetail = () => {
    if (!newSpDetailText.trim()) return;
    handleRecordChange('spDetail', [...(formData.record.spDetail || []), newSpDetailText.trim()]);
    setNewSpDetailText('');
  };

  const handleRemoveSpDetail = (index: number) => {
    const updated = [...(formData.record.spDetail || [])];
    updated.splice(index, 1);
    handleRecordChange('spDetail', updated);
  };

  const handleAddPrestasi = () => {
    if (!newPrestasiText.trim()) return;
    handleRecordChange('prestasi', [...(formData.record.prestasi || []), newPrestasiText.trim()]);
    setNewPrestasiText('');
  };

  const handleRemovePrestasi = (index: number) => {
    const updated = [...(formData.record.prestasi || [])];
    updated.splice(index, 1);
    handleRecordChange('prestasi', updated);
  };

  const handleAiEvaluationClick = async () => {
    if (!onRunAIEvaluation) return;
    setIsGeneratingAI(true);
    setAiAnalysisResult(null);
    try {
      const res = await onRunAIEvaluation(formData);
      if (res) {
        setAiAnalysisResult(res);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-sm border border-emerald-500">
              {formData.no}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">
                Kelola Track Record: {formData.nama}
              </h2>
              <p className="text-xs text-slate-300">
                NIK: {formData.nik} | {formData.record.jabatan}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-all shadow-2xs active:scale-95"
              title="Cetak atau simpan Laporan Resume Staf dalam format PDF"
            >
              <Printer className="w-4 h-4" />
              Cetak / Export PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 text-sm text-slate-800">
          
          {/* Section 1: Basic Info, Join Date & Tenure */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              1. Status Kepegawaian, Tanggal Bergabung & Masa Kerja
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jabatan / Posisi
                </label>
                <input
                  type="text"
                  value={formData.record.jabatan}
                  onChange={(e) => handleRecordChange('jabatan', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Status Kepegawaian (Saat Ini)
                </label>
                <select
                  value={formData.record.statusStaff}
                  onChange={(e) => {
                    const newStatus = e.target.value as StaffStatus;
                    handleRecordChange('statusStaff', newStatus);
                    const hist = formData.record.statusHistory || [];
                    const updatedHist = hist.map((h) => h.tahun === 2026 ? { ...h, status: newStatus } : h);
                    handleRecordChange('statusHistory', updatedHist);
                  }}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold text-blue-800 text-xs"
                >
                  <option value="Tetap">Tetap</option>
                  <option value="Kontrak">Kontrak</option>
                  <option value="Pengganti">Pengganti</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tanggal Bergabung Staf
                </label>
                <input
                  type="date"
                  value={formData.record.tanggalBergabung || ''}
                  onChange={(e) => handleRecordChange('tanggalBergabung', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 text-xs"
                />
              </div>

              {formData.record.statusStaff === 'Kontrak' && (
                <div>
                  <label className="block text-xs font-bold text-rose-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-rose-600" />
                    Tanggal Akhir Kontrak
                  </label>
                  <input
                    type="date"
                    value={formData.record.tanggalAkhirKontrak || ''}
                    onChange={(e) => handleRecordChange('tanggalAkhirKontrak', e.target.value)}
                    className="w-full px-3 py-1.5 bg-rose-50 border border-rose-300 rounded-lg font-bold text-rose-900 text-xs focus:ring-2 focus:ring-rose-500/20"
                    placeholder="YYYY-MM-DD"
                  />
                </div>
              )}
            </div>

            {/* Masa Kerja Banner */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-blue-900 font-semibold">
                  Masa Kerja Berjalan (Real-time):
                </span>
              </div>
              <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-extrabold shadow-2xs">
                {tenure.formattedText}
              </span>
            </div>

            {/* Riwayat Status Staf per Tahun (Tahun Berjalan & Tahun-Tahun Sebelumnya) */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-amber-600" />
                  Riwayat Status Staf (Tahun Berjalan 2026 & Tahun-Tahun Sebelumnya)
                </label>
                <span className="text-[10px] text-slate-500">Real-time status tracking</span>
              </div>

              {/* Status History Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(formData.record.statusHistory || []).map((item) => (
                  <div
                    key={item.tahun}
                    className={`p-2.5 rounded-lg border flex flex-col justify-between ${
                      item.tahun === 2026
                        ? 'bg-amber-50/80 border-amber-300'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                        Tahun {item.tahun}
                        {item.tahun === 2026 && (
                          <span className="px-1.5 py-0.2 text-[9px] bg-amber-600 text-white rounded font-bold uppercase">
                            Berjalan
                          </span>
                        )}
                      </span>
                      {item.tahun !== 2026 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveYearlyStatus(item.tahun)}
                          className="text-slate-400 hover:text-rose-600"
                          title="Hapus riwayat tahun ini"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="mt-1">
                      <select
                        value={item.status}
                        onChange={(e) => {
                          const val = e.target.value as StaffStatus;
                          const currentHist = formData.record.statusHistory || [];
                          const updatedHist = currentHist.map((h) => h.tahun === item.tahun ? { ...h, status: val } : h);
                          handleRecordChange('statusHistory', updatedHist);
                          if (item.tahun === 2026) {
                            handleRecordChange('statusStaff', val);
                          }
                        }}
                        className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="Tetap">Tetap</option>
                        <option value="Kontrak">Kontrak</option>
                        <option value="Pengganti">Pengganti</option>
                      </select>
                    </div>

                    <div className="text-[10px] text-slate-500 mt-1 truncate" title={item.catatan}>
                      {item.catatan || 'Status Resmi'}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Year Record */}
              <div className="p-2 bg-slate-100 rounded-lg border border-slate-200 flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="number"
                  min="2015"
                  max="2030"
                  value={newYearNum}
                  onChange={(e) => setNewYearNum(parseInt(e.target.value) || 2023)}
                  placeholder="Tahun"
                  className="w-20 px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold"
                />
                <select
                  value={newYearStatus}
                  onChange={(e) => setNewYearStatus(e.target.value as StaffStatus)}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800"
                >
                  <option value="Kontrak">Kontrak</option>
                  <option value="Tetap">Tetap</option>
                  <option value="Pengganti">Pengganti</option>
                </select>
                <input
                  type="text"
                  value={newYearCatatan}
                  onChange={(e) => setNewYearCatatan(e.target.value)}
                  placeholder="Catatan tahunan..."
                  className="flex-1 px-2 py-1 bg-white border border-slate-300 rounded text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddYearlyStatus}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded font-bold text-xs shrink-0 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Tahun
                </button>
              </div>

            </div>

          </div>

          {/* Section 2: Jadwal Detail 3 Klinik (Klinik Izzati, Dentalcare Solution, Dentisthetic) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                2. Jadwal Detail Praktek & Jaga di 3 Klinik
              </h3>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                Multi-Klinik
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* Klinik Izzati */}
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
                <div className="font-bold text-blue-900 text-xs flex items-center justify-between">
                  <span>Klinik Izzati (Utama)</span>
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Frekuensi (Berapa Kali / Mgg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="14"
                    value={formData.record.multiClinicSchedule?.klinikIzzati.frekuensiMingguan || 0}
                    onChange={(e) => handleUpdateClinicSchedule('klinikIzzati', 'frekuensiMingguan', parseInt(e.target.value) || 0)}
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-blue-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Jadwal Hari & Jam (Kapan)
                  </label>
                  <input
                    type="text"
                    value={formData.record.multiClinicSchedule?.klinikIzzati.jadwalHari || ''}
                    onChange={(e) => handleUpdateClinicSchedule('klinikIzzati', 'jadwalHari', e.target.value)}
                    placeholder="e.g. Senin, Rabu, Jumat (08:00 - 15:00)"
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Dentalcare Solution */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <div className="font-bold text-emerald-900 text-xs flex items-center justify-between">
                  <span>Dentalcare Solution</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Frekuensi (Berapa Kali / Mgg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="14"
                    value={formData.record.multiClinicSchedule?.dentalcareSolution.frekuensiMingguan || 0}
                    onChange={(e) => handleUpdateClinicSchedule('dentalcareSolution', 'frekuensiMingguan', parseInt(e.target.value) || 0)}
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-emerald-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Jadwal Hari & Jam (Kapan)
                  </label>
                  <input
                    type="text"
                    value={formData.record.multiClinicSchedule?.dentalcareSolution.jadwalHari || ''}
                    onChange={(e) => handleUpdateClinicSchedule('dentalcareSolution', 'jadwalHari', e.target.value)}
                    placeholder="e.g. Selasa & Kamis (15:00 - 21:00)"
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Dentisthetic */}
              <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
                <div className="font-bold text-purple-900 text-xs flex items-center justify-between">
                  <span>Dentisthetic</span>
                  <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Frekuensi (Berapa Kali / Mgg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="14"
                    value={formData.record.multiClinicSchedule?.dentisthetic.frekuensiMingguan || 0}
                    onChange={(e) => handleUpdateClinicSchedule('dentisthetic', 'frekuensiMingguan', parseInt(e.target.value) || 0)}
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-purple-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                    Jadwal Hari & Jam (Kapan)
                  </label>
                  <input
                    type="text"
                    value={formData.record.multiClinicSchedule?.dentisthetic.jadwalHari || ''}
                    onChange={(e) => handleUpdateClinicSchedule('dentisthetic', 'jadwalHari', e.target.value)}
                    placeholder="e.g. Sabtu (09:00 - 17:00)"
                    className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

            </div>
          </div>


          {/* Section 2: Shift Jaga & Cuti */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              2. Pemantauan Shift Jaga & Hak Cuti
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jaga Mingguan
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleRecordChange('jagaMingguan', Math.max(0, formData.record.jagaMingguan - 1))}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded font-bold"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={formData.record.jagaMingguan}
                    onChange={(e) => handleRecordChange('jagaMingguan', parseInt(e.target.value) || 0)}
                    className="w-full text-center py-1 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleRecordChange('jagaMingguan', formData.record.jagaMingguan + 1)}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jaga Bulanan
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleRecordChange('jagaBulanan', Math.max(0, formData.record.jagaBulanan - 1))}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded font-bold"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={formData.record.jagaBulanan}
                    onChange={(e) => handleRecordChange('jagaBulanan', parseInt(e.target.value) || 0)}
                    className="w-full text-center py-1 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleRecordChange('jagaBulanan', formData.record.jagaBulanan + 1)}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jatah Cuti (Hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.record.jatahCuti}
                  onChange={(e) => {
                    const newJatah = parseInt(e.target.value) || 0;
                    const taken = formData.record.cutiDiambil ?? (formData.record.jatahCuti - formData.record.sisaCuti);
                    setFormData((prev) => ({
                      ...prev,
                      record: {
                        ...prev.record,
                        jatahCuti: newJatah,
                        sisaCuti: newJatah - taken,
                      },
                    }));
                  }}
                  className="w-full px-3 py-1 bg-white border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cuti Diambil (Hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.record.cutiDiambil ?? Math.max(0, formData.record.jatahCuti - formData.record.sisaCuti)}
                  onChange={(e) => {
                    const newDiambil = parseInt(e.target.value) || 0;
                    setFormData((prev) => ({
                      ...prev,
                      record: {
                        ...prev.record,
                        cutiDiambil: newDiambil,
                        sisaCuti: prev.record.jatahCuti - newDiambil,
                      },
                    }));
                  }}
                  className="w-full px-3 py-1 bg-white border border-slate-300 rounded-lg font-bold text-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sisa Cuti (Hari)
                </label>
                <input
                  type="number"
                  value={formData.record.sisaCuti}
                  onChange={(e) => {
                    const newSisa = parseInt(e.target.value) || 0;
                    setFormData((prev) => ({
                      ...prev,
                      record: {
                        ...prev.record,
                        sisaCuti: newSisa,
                        cutiDiambil: prev.record.jatahCuti - newSisa,
                      },
                    }));
                  }}
                  className={`w-full px-3 py-1 bg-white border rounded-lg font-bold ${
                    formData.record.sisaCuti < 0 ? 'border-rose-500 text-rose-600' : 'border-slate-300'
                  }`}
                />
              </div>
            </div>

            {/* Ijin Tidak Masuk */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jumlah Ijin Tidak Masuk (Hari)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.record.jumlahIjin}
                  onChange={(e) => handleRecordChange('jumlahIjin', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-amber-800"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Keterangan Ijin (Misal: "Ijin jaga ibu dirawat", "Ijin praktik")
                </label>
                <input
                  type="text"
                  value={formData.record.keteranganIjin || ''}
                  onChange={(e) => handleRecordChange('keteranganIjin', e.target.value)}
                  placeholder="Ketik keterangan ijin..."
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Violations, Teguran, SP */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              3. Catatan Disiplin, Keterlambatan & Surat Peringatan (SP)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jumlah Keterlambatan
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.record.jumlahKeterlambatan}
                  onChange={(e) => handleRecordChange('jumlahKeterlambatan', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Teguran Lisan
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.record.teguranLisan}
                  onChange={(e) => handleRecordChange('teguranLisan', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-amber-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tingkat Surat Peringatan (SP)
                </label>
                <select
                  value={formData.record.spCount}
                  onChange={(e) => handleRecordChange('spCount', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-1.5 bg-white border rounded-lg font-bold ${
                    formData.record.spCount > 0 ? 'border-rose-400 text-rose-800' : 'border-slate-300 text-slate-800'
                  }`}
                >
                  <option value={0}>Bebas SP (0)</option>
                  <option value={1}>SP 1 (Peringatan Pertama)</option>
                  <option value={2}>SP 2 (Peringatan Kedua)</option>
                  <option value={3}>SP 3 (Peringatan Ketiga / Terakhir)</option>
                </select>
              </div>
            </div>

            {/* SP Detail List */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Detail Catatan SP / Pelanggaran Khusus
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newSpDetailText}
                  onChange={(e) => setNewSpDetailText(e.target.value)}
                  placeholder="Contoh: SP 1 keterlambatan berturut-turut minggu ke-2..."
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSpDetail}
                  className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah SP
                </button>
              </div>

              {formData.record.spDetail && formData.record.spDetail.length > 0 && (
                <div className="space-y-1.5">
                  {formData.record.spDetail.map((detail, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-900"
                    >
                      <span>{detail}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSpDetail(idx)}
                        className="text-rose-600 hover:text-rose-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Section 4: Achievements */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
              <Award className="w-4 h-4 text-cyan-600" />
              4. Prestasi & Penghargaan
            </h3>

            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newPrestasiText}
                onChange={(e) => setNewPrestasiText(e.target.value)}
                placeholder="Contoh: Karyawan Teladan Q1, Jaga Shift Terbanyak..."
                className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
              <button
                type="button"
                onClick={handleAddPrestasi}
                className="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>

            {formData.record.prestasi && formData.record.prestasi.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.record.prestasi.map((p, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-900 text-xs font-medium"
                  >
                    <Award className="w-3 h-3 text-cyan-600" />
                    {p}
                    <button
                      type="button"
                      onClick={() => handleRemovePrestasi(idx)}
                      className="ml-1 text-cyan-700 hover:text-rose-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Dashboard Recommendation & HR Notes */}
          <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <h3 className="font-bold text-emerald-900 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                5. Dashboard Rekomendasi HR & Action Plan
              </h3>

              {onRunAIEvaluation && (
                <button
                  type="button"
                  onClick={handleAiEvaluationClick}
                  disabled={isGeneratingAI}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-emerald-800 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg shadow-2xs transition-colors disabled:opacity-50"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Menganalisis...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Analisis AI Gemini
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rekomendasi Otomatis Sistem
                </label>
                <div className="px-3 py-2 bg-white border border-emerald-200 rounded-lg font-bold text-emerald-900 text-sm">
                  {calculatedRec}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Override Rekomendasi Manual (Opsional)
                </label>
                <select
                  value={formData.record.rekomendasiOverride || ''}
                  onChange={(e) =>
                    handleRecordChange(
                      'rekomendasiOverride',
                      e.target.value === '' ? undefined : (e.target.value as RecommendationStatus)
                    )
                  }
                  className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg font-semibold text-slate-800"
                >
                  <option value="">-- Ikuti Rekomendasi Otomatis ({calculatedRec}) --</option>
                  <option value="Dipertahankan">Dipertahankan / Layak Apresiasi</option>
                  <option value="Coaching">Coaching / Pembinaan Disiplin</option>
                  <option value="Observasi">Tahap Observasi</option>
                  <option value="Evaluasi PHK">Rekomendasi Evaluasi / PHK</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan Rencana Coaching / Pembinaan Disiplin
              </label>
              <textarea
                rows={2}
                value={formData.record.catatanCoaching || ''}
                onChange={(e) => handleRecordChange('catatanCoaching', e.target.value)}
                placeholder="Rencana aksi pembinaan, jam konsultasi, atau komitmen perbaikan..."
                className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan Internal HRD / Pimpinan
              </label>
              <textarea
                rows={2}
                value={formData.record.catatanHRD || ''}
                onChange={(e) => handleRecordChange('catatanHRD', e.target.value)}
                placeholder="Catatan rahasia HRD mengenai staf..."
                className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg text-xs"
              />
            </div>

            {/* AI Generated Result Display */}
            {aiAnalysisResult && (
              <div className="p-4 bg-white border border-emerald-300 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Hasil Rekomendasi AI Gemini:
                </div>
                <div className="whitespace-pre-line text-slate-700 leading-relaxed font-sans bg-emerald-50/40 p-3 rounded-lg border border-emerald-100">
                  {aiAnalysisResult}
                </div>
              </div>
            )}

          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-md transition-colors"
            >
              <Save className="w-4 h-4" />
              Simpan Perubahan
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
