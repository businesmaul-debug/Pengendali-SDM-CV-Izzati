import React, { useState } from 'react';
import { Staff } from '../types';
import { calculateRecommendation } from '../data/initialStaffData';
import { getRecommendationBadge, getStatusBadgeClass } from './StaffCard';
import { calculateTenure, formatIndonesianDate, getDefaultMultiClinicSchedule, getContractAlertStatus, getLeaveAlertStatus } from '../utils/dateUtils';
import { calculateIncentivePenalty, formatRupiah } from '../utils/calculatorUtils';
import { Edit3, Sparkles, Calendar, Building2, Clock, AlertTriangle, Calculator, ShieldAlert, CheckCircle2, Info } from 'lucide-react';

interface StaffTableViewProps {
  staffList: Staff[];
  onEdit: (staff: Staff) => void;
  onEvaluateAI: (staff: Staff) => void;
}

export const StaffTableView: React.FC<StaffTableViewProps> = ({ staffList, onEdit, onEvaluateAI }) => {
  const [showIncentiveColumn, setShowIncentiveColumn] = useState<boolean>(true);

  // Operational Quota Validation Logic
  // Clinic Operational Limits:
  // - Klinik Izzati: Max 180 jam/minggu (25 shift)
  // - Dentalcare Solution: Max 150 jam/minggu (21 shift)
  // - Dentisthetic: Max 150 jam/minggu (21 shift)
  // - Max per Staff: 6 shift/minggu (42 jam/minggu)

  const CLINIC_QUOTAS = {
    klinikIzzati: { name: 'Klinik Izzati', maxShifts: 26, maxHours: 182 },
    dentalcareSolution: { name: 'Dentalcare Solution', maxShifts: 22, maxHours: 154 },
    dentisthetic: { name: 'Dentisthetic', maxShifts: 22, maxHours: 154 },
  };

  const clinicTotals = staffList.reduce((acc, s) => {
    const multi = s.record.multiClinicSchedule || getDefaultMultiClinicSchedule(s.record.jagaMingguan, s.record.jabatan, s.no);
    acc.izzShifts += multi.klinikIzzati?.frekuensiMingguan || 0;
    acc.dcShifts += multi.dentalcareSolution?.frekuensiMingguan || 0;
    acc.dtShifts += multi.dentisthetic?.frekuensiMingguan || 0;
    return acc;
  }, { izzShifts: 0, dcShifts: 0, dtShifts: 0 });

  const izzHours = clinicTotals.izzShifts * 7;
  const dcHours = clinicTotals.dcShifts * 7;
  const dtHours = clinicTotals.dtShifts * 7;

  const izzExceeded = clinicTotals.izzShifts > CLINIC_QUOTAS.klinikIzzati.maxShifts;
  const dcExceeded = clinicTotals.dcShifts > CLINIC_QUOTAS.dentalcareSolution.maxShifts;
  const dtExceeded = clinicTotals.dtShifts > CLINIC_QUOTAS.dentisthetic.maxShifts;

  const totalExceededClinics = (izzExceeded ? 1 : 0) + (dcExceeded ? 1 : 0) + (dtExceeded ? 1 : 0);

  return (
    <div className="space-y-4">

      {/* Operational Quota Validation & Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              <Building2 className="w-4 h-4 text-emerald-600" />
              Validasi Otomatis Kuota Jam Kerja Operational 3 Klinik
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Sistem mengecek beban jam dinas staf vs kuota operasional klinik. Area disorot <strong className="text-rose-600">Merah</strong> jika beban staf/klinik melebihi batas (Overload).
            </p>
          </div>

          {/* Toggle Incentive Calculator Column Button */}
          <button
            type="button"
            onClick={() => setShowIncentiveColumn(!showIncentiveColumn)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all border shadow-2xs active:scale-95 shrink-0 ${
              showIncentiveColumn
                ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
            }`}
          >
            <Calculator className="w-4 h-4" />
            {showIncentiveColumn ? 'Kolom Kalkulator Insentif: Aktif' : 'Aktifkan Kolom Kalkulator Insentif/Sanksi'}
          </button>
        </div>

        {/* Clinic Workload Status Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Klinik Izzati */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            izzExceeded ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            <div>
              <div className="font-extrabold text-xs">Klinik Izzati</div>
              <div className="text-[11px] text-slate-500">
                {clinicTotals.izzShifts} shift ({izzHours} jam / mgg)
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
              izzExceeded ? 'bg-rose-600 text-white animate-pulse' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}>
              {izzExceeded ? 'Kuota Melebihi Limit!' : 'Sesuai Kapasitas'}
            </span>
          </div>

          {/* Dentalcare Solution */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            dcExceeded ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            <div>
              <div className="font-extrabold text-xs">Dentalcare Solution</div>
              <div className="text-[11px] text-slate-500">
                {clinicTotals.dcShifts} shift ({dcHours} jam / mgg)
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
              dcExceeded ? 'bg-rose-600 text-white animate-pulse' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}>
              {dcExceeded ? 'Kuota Melebihi Limit!' : 'Sesuai Kapasitas'}
            </span>
          </div>

          {/* Dentisthetic */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            dtExceeded ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            <div>
              <div className="font-extrabold text-xs">Dentisthetic</div>
              <div className="text-[11px] text-slate-500">
                {clinicTotals.dtShifts} shift ({dtHours} jam / mgg)
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
              dtExceeded ? 'bg-rose-600 text-white animate-pulse' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}>
              {dtExceeded ? 'Kuota Melebihi Limit!' : 'Sesuai Kapasitas'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Staff Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-slate-100 font-black uppercase tracking-wider text-[10px] antialiased">
              <tr>
                <th className="py-3 px-4">No & Nama Staf</th>
                <th className="py-3 px-3">Bergabung & Masa Kerja</th>
                <th className="py-3 px-3">Jabatan & Status</th>
                <th className="py-3 px-3">Jadwal 3 Klinik</th>
                <th className="py-3 px-3 text-center">Jaga Mgg / Bln & Jam</th>
                <th className="py-3 px-3 text-center">Sisa Cuti</th>
                <th className="py-3 px-3 text-center">Ijin & Terlambat</th>
                <th className="py-3 px-3">Status Disiplin</th>
                {showIncentiveColumn && (
                  <th className="py-3 px-3 bg-amber-950/80 text-amber-200 font-black">
                    Insentif / Potongan
                  </th>
                )}
                <th className="py-3 px-3">Rekomendasi HR</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {staffList.map((staff) => {
                const rec = calculateRecommendation(staff.record);
                const recBadge = getRecommendationBadge(rec);
                const tenure = calculateTenure(staff.record.tanggalBergabung);
                const multiSched = staff.record.multiClinicSchedule || getDefaultMultiClinicSchedule(staff.record.jagaMingguan, staff.record.jabatan, staff.no);
                const contractAlert = getContractAlertStatus(staff.record.statusStaff, staff.record.tanggalBergabung, staff.record.tanggalAkhirKontrak, staff.no);
                const leaveAlert = getLeaveAlertStatus(staff.record.sisaCuti);
                const incCalc = calculateIncentivePenalty(staff.record);

                // Staff Workload Validation (Overload if > 6 shifts/week or > 42 hrs/week)
                const isOverloaded = staff.record.jagaMingguan > 6;
                const weeklyHours = staff.record.jagaMingguan * 7;

                return (
                  <tr key={staff.id} className="hover:bg-slate-50/90 transition-all duration-150">
                    
                    {/* No & Nama */}
                    <td className="py-3 px-4 font-extrabold text-slate-900 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-emerald-700 text-white text-[10px] font-black flex items-center justify-center shrink-0 shadow-2xs">
                          {staff.no}
                        </span>
                        <div>
                          <div className="font-extrabold text-slate-900 text-xs">{staff.nama}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{staff.nik}</div>
                        </div>
                      </div>
                    </td>

                    {/* Bergabung & Masa Kerja */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        {formatIndonesianDate(staff.record.tanggalBergabung)}
                      </div>
                      <div className="text-[10px] font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md inline-block border border-teal-200 mt-1 shadow-2xs">
                        {tenure.shortText}
                      </div>
                    </td>

                    {/* Jabatan & Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="text-xs font-bold text-slate-900">{staff.record.jabatan}</div>
                      <div className="flex flex-col gap-1 items-start mt-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${getStatusBadgeClass(
                            staff.record.statusStaff
                          )}`}
                        >
                          {staff.record.statusStaff}
                        </span>
                        {contractAlert.isAlert && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-black shadow-2xs ${
                              contractAlert.alertType === 'danger'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-500 text-slate-950'
                            }`}
                          >
                            <Clock className="w-2.5 h-2.5" />
                            {contractAlert.badgeText}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Jadwal 3 Klinik */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md border border-emerald-200" title={`Izzati: ${multiSched.klinikIzzati?.jadwalHari}`}>
                          Iz: {multiSched.klinikIzzati?.frekuensiMingguan || 0}x
                        </span>
                        <span className="px-2 py-0.5 bg-fuchsia-50 text-fuchsia-800 rounded-md border border-fuchsia-200" title={`Dentalcare: ${multiSched.dentalcareSolution?.jadwalHari}`}>
                          Dc: {multiSched.dentalcareSolution?.frekuensiMingguan || 0}x
                        </span>
                        <span className="px-2 py-0.5 bg-teal-50 text-teal-800 rounded-md border border-teal-200" title={`Dentisthetic: ${multiSched.dentisthetic?.jadwalHari}`}>
                          Dt: {multiSched.dentisthetic?.frekuensiMingguan || 0}x
                        </span>
                      </div>
                    </td>

                    {/* Shift Jaga & Workload Quota Validation */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className={`p-1 rounded-lg ${
                        isOverloaded ? 'bg-rose-100 text-rose-900 border border-rose-300 font-extrabold' : ''
                      }`}>
                        <span className="font-black text-xs">{staff.record.jagaMingguan}x shift</span>
                        <span className="text-[10px] opacity-80"> ({weeklyHours} jam)</span>
                        {isOverloaded && (
                          <div className="text-[9px] text-rose-700 font-extrabold flex items-center justify-center gap-0.5 mt-0.5">
                            <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                            Beban Melebihi Kuota!
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Sisa Cuti */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div>
                        <span
                          className={`font-black text-xs ${
                            staff.record.sisaCuti < 0 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {staff.record.sisaCuti}
                        </span>
                        <span className="text-slate-400 text-[10px]"> / {staff.record.jatahCuti} Hari</span>
                      </div>
                      {leaveAlert.isAlert && (
                        <div className="mt-1">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-black shadow-2xs ${
                              leaveAlert.alertType === 'danger'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-500 text-slate-950'
                            }`}
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            {leaveAlert.badgeText}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Ijin & Terlambat */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="text-xs">
                        <strong className="text-slate-900 font-bold">{staff.record.jumlahIjin} Hari Ijin</strong>
                        {staff.record.keteranganIjin && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[120px]">
                            ({staff.record.keteranganIjin})
                          </div>
                        )}
                        {staff.record.jumlahKeterlambatan > 0 && (
                          <div className="text-[10px] text-fuchsia-700 font-extrabold mt-0.5">
                            {staff.record.jumlahKeterlambatan}x Terlambat
                          </div>
                        )}
                      </div>
                    </td>

                    {/* SP Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {staff.record.spCount > 0 ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200">
                          SP {staff.record.spCount}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Bebas SP
                        </span>
                      )}
                      {staff.record.teguranLisan > 0 && (
                        <div className="text-[9px] text-amber-800 mt-0.5 font-bold">
                          {staff.record.teguranLisan} Teguran
                        </div>
                      )}
                    </td>

                    {/* Incentive / Penalty Calculator Column */}
                    {showIncentiveColumn && (
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="space-y-1">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-black border inline-block ${
                            incCalc.netAmount >= 250000 
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300' 
                              : incCalc.netAmount > 0 
                              ? 'bg-amber-50 text-amber-900 border-amber-300' 
                              : 'bg-rose-50 text-rose-900 border-rose-300'
                          }`}>
                            {formatRupiah(incCalc.netAmount)}
                          </span>
                          <div className="text-[9px] text-slate-500 font-medium cursor-help" title={incCalc.breakdown.join(' | ')}>
                            {incCalc.breakdown.length > 0 ? incCalc.breakdown[0] : 'Normal'}
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Recommendation Badge */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold border ${recBadge.bgColor}`}
                      >
                        {recBadge.icon}
                        <span>{recBadge.label}</span>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEvaluateAI(staff)}
                          className="p-1.5 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all shadow-2xs active:scale-95"
                          title="Analisis AI Gemini"
                        >
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(staff)}
                          className="p-1.5 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all shadow-2xs active:scale-95"
                          title="Kelola Track Record"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
