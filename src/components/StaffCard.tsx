import React from 'react';
import { Staff, RecommendationStatus } from '../types';
import { calculateRecommendation } from '../data/initialStaffData';
import { calculateTenure, formatIndonesianDate, getDefaultMultiClinicSchedule, getContractAlertStatus, getLeaveAlertStatus } from '../utils/dateUtils';
import { 
  Clock, 
  Calendar, 
  AlertTriangle, 
  Award, 
  Edit3, 
  CheckCircle2, 
  Sparkles, 
  ShieldAlert, 
  Briefcase,
  FileText,
  Building2,
  History,
  Bell
} from 'lucide-react';


interface StaffCardProps {
  staff: Staff;
  onEdit: (staff: Staff) => void;
  onEvaluateAI: (staff: Staff) => void;
}

export const getRecommendationBadge = (rec: RecommendationStatus) => {
  switch (rec) {
    case 'Dipertahankan':
      return {
        label: 'Dipertahankan',
        bgColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
      };
    case 'Coaching':
      return {
        label: 'Pembinaan / Coaching',
        bgColor: 'bg-amber-50 text-amber-800 border-amber-200',
        icon: <Sparkles className="w-3.5 h-3.5 text-amber-600" />,
      };
    case 'Observasi':
      return {
        label: 'Tahap Observasi',
        bgColor: 'bg-orange-50 text-orange-800 border-orange-200',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />,
      };
    case 'Evaluasi PHK':
      return {
        label: 'Evaluasi Khusus / PHK',
        bgColor: 'bg-rose-50 text-rose-800 border-rose-200',
        icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />,
      };
  }
};

export const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'Tetap':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Kontrak':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'Pengganti':
      return 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const StaffCard: React.FC<StaffCardProps> = ({ staff, onEdit, onEvaluateAI }) => {
  const { record } = staff;
  const recommendation = calculateRecommendation(record);
  const recBadge = getRecommendationBadge(recommendation);
  const tenure = calculateTenure(record.tanggalBergabung);
  const multiSched = record.multiClinicSchedule || getDefaultMultiClinicSchedule(record.jagaMingguan, record.jabatan, staff.no);
  const contractAlert = getContractAlertStatus(record.statusStaff, record.tanggalBergabung, record.tanggalAkhirKontrak, staff.no);
  const leaveAlert = getLeaveAlertStatus(record.sisaCuti);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group hover:border-emerald-300">
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        {/* Top Row: No, Name & Badges */}
        <div className="flex items-start justify-between gap-2.5 mb-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-950 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-200 shadow-2xs">
              {staff.no}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm leading-snug line-clamp-1">
                {staff.nama}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-slate-400" />
                  {record.jabatan}
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] text-slate-400">{staff.nik}</span>
              </div>
            </div>
          </div>

          <span
            className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${getStatusBadgeClass(
              record.statusStaff
            )}`}
          >
            {record.statusStaff}
          </span>
        </div>

        {/* Automated Alert Badges Bar (Contract Expiration & Critical Leave) */}
        {(contractAlert.isAlert || leaveAlert.isAlert) && (
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-200/90 text-xs shadow-2xs space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-rose-900 border-b border-rose-200/60 pb-1">
              <span className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                Peringatan Otomatis SDM
              </span>
              <span className="bg-rose-600 text-white font-black px-1.5 py-0.2 rounded-md text-[9px] uppercase tracking-widest shadow-2xs">
                Live Alert
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {contractAlert.isAlert && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-black text-[11px] shadow-2xs ${
                    contractAlert.alertType === 'danger'
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                  title={`Kontrak berakhir pada ${contractAlert.formattedEndDate}`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  {contractAlert.badgeText}
                </span>
              )}
              {leaveAlert.isAlert && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-black text-[11px] shadow-2xs ${
                    leaveAlert.alertType === 'danger'
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                  title={`Sisa cuti saat ini: ${record.sisaCuti} Hari`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {leaveAlert.badgeText}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Tanggal Bergabung & Masa Kerja Banner */}
        <div className="mb-2.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1 text-slate-500 font-medium">
            <Calendar className="w-3 h-3 text-teal-600 shrink-0" />
            <span>Mulai: <strong className="text-slate-800 font-extrabold">{formatIndonesianDate(record.tanggalBergabung)}</strong></span>
          </div>
          <span className="font-extrabold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md text-[10px] border border-teal-200">
            {tenure.shortText}
          </span>
        </div>

        {/* Dashboard Recommendation Pill */}
        <div className={`p-2.5 rounded-xl border flex items-start gap-2 text-xs font-medium ${recBadge.bgColor}`}>
          {recBadge.icon}
          <div className="flex-1">
            <span className="font-black text-[10px] uppercase tracking-wider">{recBadge.label}</span>
            {record.catatanCoaching && (
              <p className="mt-0.5 text-[11px] font-medium opacity-90 line-clamp-2 leading-tight">
                Coaching: {record.catatanCoaching}
              </p>
            )}
          </div>
        </div>

        {/* Multi-Clinic Practice Schedule Summary Pill - Soothing Soft White Panel with 3 Brand Color Badges */}
        <div className="mt-2 p-2.5 bg-gradient-to-r from-emerald-50 via-fuchsia-50 to-amber-50 rounded-xl border border-emerald-100 text-[11px] space-y-1.5">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-1 text-[10px] text-slate-600 font-extrabold uppercase tracking-wider">
            <span className="flex items-center gap-1 text-emerald-900">
              <Building2 className="w-3 h-3 text-emerald-600" />
              Jadwal 3 Klinik
            </span>
            <span className="text-amber-800 font-black">{record.jagaMingguan}x / Mgg</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-800 font-medium pt-0.5">
            <div className="bg-white p-1.5 rounded-lg text-center border border-emerald-200 shadow-2xs" title={`Izzati: ${multiSched.klinikIzzati?.jadwalHari}`}>
              <div className="text-[9px] text-emerald-800 font-black">Izzati (Hijau)</div>
              <div className="font-black text-emerald-700 text-xs">{multiSched.klinikIzzati?.frekuensiMingguan || 0}x</div>
            </div>
            <div className="bg-white p-1.5 rounded-lg text-center border border-fuchsia-200 shadow-2xs" title={`Dentalcare: ${multiSched.dentalcareSolution?.jadwalHari}`}>
              <div className="text-[9px] text-fuchsia-800 font-black">Dental Care</div>
              <div className="font-black text-fuchsia-700 text-xs">{multiSched.dentalcareSolution?.frekuensiMingguan || 0}x</div>
            </div>
            <div className="bg-white p-1.5 rounded-lg text-center border border-amber-200 shadow-2xs" title={`Dentisthetic: ${multiSched.dentisthetic?.jadwalHari}`}>
              <div className="text-[9px] text-teal-800 font-black">Dentisthetic</div>
              <div className="font-black text-teal-700 text-xs">{multiSched.dentisthetic?.frekuensiMingguan || 0}x</div>
            </div>
          </div>
        </div>


        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-700">
          
          {/* Shift Jaga */}
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90">
            <div className="flex items-center gap-1 text-slate-500 text-[10px] font-black uppercase tracking-wider mb-0.5">
              <Clock className="w-3 h-3 text-emerald-600" />
              <span>Shift Jaga</span>
            </div>
            <p className="font-black text-slate-900 text-xs">
              {record.jagaMingguan}x <span className="font-normal text-slate-400 text-[10px]">/mg</span> | {record.jagaBulanan}x <span className="font-normal text-slate-400 text-[10px]">/bln</span>
            </p>
          </div>

          {/* Sisa Cuti */}
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90">
            <div className="flex items-center gap-1 text-slate-500 text-[10px] font-black uppercase tracking-wider mb-0.5">
              <Calendar className="w-3 h-3 text-amber-600" />
              <span>Sisa Cuti</span>
            </div>
            <p className="font-black text-slate-900 text-xs">
              {record.sisaCuti} <span className="font-normal text-slate-400 text-[10px]">/ {record.jatahCuti} Hri</span>
            </p>
          </div>

          {/* Absen & Ijin */}
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/90 col-span-2">
            <div className="flex items-center justify-between text-slate-600 text-xs mb-0.5">
              <span className="flex items-center gap-1 text-[11px] font-semibold">
                <FileText className="w-3 h-3 text-teal-600" />
                Ijin: <strong className="text-slate-900 font-extrabold">{record.jumlahIjin} Hari</strong>
              </span>
              {record.jumlahKeterlambatan > 0 && (
                <span className="text-fuchsia-700 font-black text-[11px]">
                  Telat: {record.jumlahKeterlambatan}x
                </span>
              )}
            </div>
            {record.keteranganIjin && (
              <p className="text-[11px] text-slate-600 italic bg-white p-1 rounded-md border border-slate-200 mt-1 line-clamp-1">
                "{record.keteranganIjin}"
              </p>
            )}
          </div>

        </div>

        {/* SP & Prestasi Badges */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
          {record.spCount > 0 ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-800 font-black text-[10px] uppercase border border-rose-200">
              <AlertTriangle className="w-3 h-3 text-rose-600" />
              SP {record.spCount}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200">
              Bebas SP
            </span>
          )}

          {record.teguranLisan > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 font-extrabold text-[10px] border border-amber-200">
              {record.teguranLisan} Teguran
            </span>
          )}

          {record.prestasi && record.prestasi.length > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-teal-50 text-teal-800 font-extrabold text-[10px] border border-teal-200">
              <Award className="w-3 h-3 text-teal-600" />
              {record.prestasi.length} Prestasi
            </span>
          )}
        </div>

      </div>

      {/* Action Footer */}
      <div className="px-3.5 py-2 bg-slate-50/90 border-t border-slate-200/80 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onEvaluateAI(staff)}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors border border-emerald-200 shadow-2xs"
        >
          <Sparkles className="w-3 h-3 text-emerald-600" />
          AI Analisis
        </button>

        <button
          type="button"
          onClick={() => onEdit(staff)}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors shadow-2xs"
        >
          <Edit3 className="w-3 h-3 text-slate-500" />
          Edit Record
        </button>
      </div>
    </div>
  );
};
