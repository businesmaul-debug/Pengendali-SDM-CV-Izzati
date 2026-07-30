import React, { useState } from 'react';
import { Staff, MultiClinicSchedule } from '../types';
import { getDefaultMultiClinicSchedule } from '../utils/dateUtils';
import { 
  Building2, 
  Search, 
  Edit3, 
  Save, 
  X, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  Printer,
  Table as TableIcon,
  Users,
  Grid
} from 'lucide-react';

interface MultiClinicScheduleViewProps {
  staffList: Staff[];
  onUpdateStaffList: (updatedList: Staff[]) => void;
  onEditStaff?: (staff: Staff) => void;
  onOpenDetailModal?: (staff: Staff) => void;
}

export const MultiClinicScheduleView: React.FC<MultiClinicScheduleViewProps> = ({
  staffList,
  onUpdateStaffList,
  onEditStaff,
  onOpenDetailModal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'official-matrix' | 'staff-breakdown'>('official-matrix');
  const [searchTerm, setSearchTerm] = useState('');
  const [clinicFilter, setClinicFilter] = useState<'all' | 'izz' | 'dent' | 'aesthetic'>('all');
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Edit Schedule Form State
  const [editIzzatiFreq, setEditIzzatiFreq] = useState<number>(0);
  const [editIzzatiJadwal, setEditIzzatiJadwal] = useState<string>('');
  
  const [editDentalcareFreq, setEditDentalcareFreq] = useState<number>(0);
  const [editDentalcareJadwal, setEditDentalcareJadwal] = useState<string>('');
  
  const [editDentistheticFreq, setEditDentistheticFreq] = useState<number>(0);
  const [editDentistheticJadwal, setEditDentistheticJadwal] = useState<string>('');

  const openEditSchedule = (staff: Staff) => {
    const sched = staff.record.multiClinicSchedule || getDefaultMultiClinicSchedule(staff.record.jagaMingguan, staff.record.jabatan, staff.no);
    setEditingStaff(staff);
    
    setEditIzzatiFreq(sched.klinikIzzati.frekuensiMingguan);
    setEditIzzatiJadwal(sched.klinikIzzati.jadwalHari);
    
    setEditDentalcareFreq(sched.dentalcareSolution.frekuensiMingguan);
    setEditDentalcareJadwal(sched.dentalcareSolution.jadwalHari);
    
    setEditDentistheticFreq(sched.dentisthetic.frekuensiMingguan);
    setEditDentistheticJadwal(sched.dentisthetic.jadwalHari);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;

    const newSchedule: MultiClinicSchedule = {
      klinikIzzati: {
        frekuensiMingguan: editIzzatiFreq,
        jadwalHari: editIzzatiJadwal.trim() || 'Tidak Ada Jadwal',
      },
      dentalcareSolution: {
        frekuensiMingguan: editDentalcareFreq,
        jadwalHari: editDentalcareJadwal.trim() || 'Tidak Ada Jadwal',
      },
      dentisthetic: {
        frekuensiMingguan: editDentistheticFreq,
        jadwalHari: editDentistheticJadwal.trim() || 'Tidak Ada Jadwal',
      },
    };

    const totalWeekly = editIzzatiFreq + editDentalcareFreq + editDentistheticFreq;

    const updated = staffList.map((s) => {
      if (s.id === editingStaff.id) {
        return {
          ...s,
          record: {
            ...s.record,
            multiClinicSchedule: newSchedule,
            jagaMingguan: totalWeekly,
            jagaBulanan: totalWeekly * 4,
          },
        };
      }
      return s;
    });

    onUpdateStaffList(updated);
    setEditingStaff(null);
  };

  // Stats Counters across clinics
  const totalIzzatiShifts = staffList.reduce((acc, s) => {
    const sched = s.record.multiClinicSchedule || getDefaultMultiClinicSchedule(s.record.jagaMingguan, s.record.jabatan, s.no);
    return acc + (sched.klinikIzzati?.frekuensiMingguan || 0);
  }, 0);

  const totalDentalcareShifts = staffList.reduce((acc, s) => {
    const sched = s.record.multiClinicSchedule || getDefaultMultiClinicSchedule(s.record.jagaMingguan, s.record.jabatan, s.no);
    return acc + (sched.dentalcareSolution?.frekuensiMingguan || 0);
  }, 0);

  const totalDentistheticShifts = staffList.reduce((acc, s) => {
    const sched = s.record.multiClinicSchedule || getDefaultMultiClinicSchedule(s.record.jagaMingguan, s.record.jabatan, s.no);
    return acc + (sched.dentisthetic?.frekuensiMingguan || 0);
  }, 0);

  // Filter staff
  const filteredStaff = staffList.filter((s) => {
    const matchQuery = s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       s.nik.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       s.record.jabatan.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchQuery) return false;

    const sched = s.record.multiClinicSchedule || getDefaultMultiClinicSchedule(s.record.jagaMingguan, s.record.jabatan, s.no);
    if (clinicFilter === 'izz' && (sched.klinikIzzati?.frekuensiMingguan || 0) <= 0) return false;
    if (clinicFilter === 'dent' && (sched.dentalcareSolution?.frekuensiMingguan || 0) <= 0) return false;
    if (clinicFilter === 'aesthetic' && (sched.dentisthetic?.frekuensiMingguan || 0) <= 0) return false;

    return true;
  });

  return (
    <div className="space-y-5">
      
      {/* Header Banner - Eye Soothing Deep Emerald-Teal-Violet Panel */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-purple-900 text-white p-6 rounded-2xl shadow-xs border border-emerald-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-bl-full pointer-events-none"></div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-[10px] font-black uppercase tracking-widest">
              <Building2 className="w-4 h-4" />
              Jadwal Resmi Admin & Perawat CV. Izzati
            </div>
            <h2 className="text-xl sm:text-2xl font-black mt-1 text-white tracking-tight">
              Matriks Penjadwalan DCS & Dentisthetic
            </h2>
            <p className="text-emerald-100 text-xs mt-1 max-w-2xl leading-relaxed">
              Jadwal shift menyeluruh perawat dan admin sesuai matriks resmi operasional klinik. Dilengkapi pembagian shift pagi, siang, dan rotasi piket hari Minggu/Tanggal Merah.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 shadow-2xs"
            >
              <Printer className="w-4 h-4" />
              Cetak Jadwal
            </button>
          </div>
        </div>
      </div>

      {/* Main Sub-Tab Selector Buttons */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('official-matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
            activeSubTab === 'official-matrix'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Grid className="w-4 h-4 text-amber-400" />
          Matriks Gambar Jadwal Resmi (DCS & Dentisthetic)
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('staff-breakdown')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
            activeSubTab === 'staff-breakdown'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-400" />
          Rekap Shift Per-Personil Staf & Update
        </button>
      </div>

      {/* SUB-TAB 1: OFFICIAL MATRIX VIEW MATCHING IMAGE */}
      {activeSubTab === 'official-matrix' && (
        <div className="space-y-6">
          
          {/* MATRIX 1: JADWAL ADMIN & PERAWAT DCS */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-fuchsia-500/20 text-fuchsia-300 rounded-lg font-black border border-fuchsia-400/30">
                  DCS
                </span>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider text-white">
                    Jadwal Admin & Perawat DCS (Dentalcare Solution)
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Pembagian Shift Pagi, Siang, dan Rotasi Hari Minggu / Tanggal Merah
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-fuchsia-600 text-white text-[10px] font-black rounded-lg shadow-2xs uppercase tracking-wider">
                Resmi Operasional
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 font-black uppercase text-[11px] border-b border-slate-300">
                    <th className="py-2.5 px-3 border-r border-slate-300 w-20">SHIFT</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 w-28">KATEGORI</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">SENIN</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">SELASA</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">RABU</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">KAMIS</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">JUMAT</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-blue-50 text-blue-900">SABTU</th>
                    <th className="py-2.5 px-3 bg-rose-600 text-white font-black">MINGGU / TGL MERAH</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800 font-bold">
                  
                  {/* SHIFT PAGI - ADMIN */}
                  <tr className="bg-amber-50/40 hover:bg-amber-50 transition-colors">
                    <td rowSpan={3} className="py-4 px-3 font-black text-slate-900 bg-amber-100/70 border-r border-b border-slate-300 uppercase tracking-wide">
                      PAGI
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-indigo-900 bg-indigo-50/50 border-r border-slate-300 text-left">
                      ADMIN
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 bg-rose-50 border-slate-300 font-black text-rose-900">
                      WIBIE / RATIH
                    </td>
                  </tr>

                  {/* SHIFT PAGI - PERAWAT ROW 1 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td rowSpan={2} className="py-4 px-3 font-extrabold text-teal-900 bg-teal-50/50 border-r border-slate-300 text-left">
                      PERAWAT
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">IRNA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-indigo-900 bg-indigo-50/40">IRNA / YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">IRNA</td>
                    <td className="py-2.5 px-3 bg-rose-50 text-left font-bold text-[11px] space-y-0.5 text-slate-900">
                      <div><strong className="text-rose-800">MINGGU KE 1 :</strong> YATI</div>
                      <div><strong className="text-rose-800">MINGGU KE 2 :</strong> NURUL</div>
                      <div><strong className="text-rose-800">MINGGU KE 3 :</strong> IRNA</div>
                      <div><strong className="text-rose-800">MINGGU KE 4 :</strong> PUNGKI</div>
                      <div><strong className="text-rose-800">MINGGU KE 5 :</strong> INDRIA</div>
                    </td>
                  </tr>

                  {/* SHIFT PAGI - PERAWAT ROW 2 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors border-b border-slate-300">
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">INDRIA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">INDRIA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">NURUL</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">PUTRI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">INDRIA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">INDRIA</td>
                    <td className="py-2.5 px-3 bg-rose-50 text-slate-400 font-normal">-</td>
                  </tr>

                  {/* SHIFT SIANG - ADMIN */}
                  <tr className="bg-blue-50/30 hover:bg-blue-50/50 transition-colors">
                    <td rowSpan={3} className="py-4 px-3 font-black text-slate-900 bg-blue-100/70 border-r border-slate-300 uppercase tracking-wide">
                      SIANG
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-indigo-900 bg-indigo-50/50 border-r border-slate-300 text-left">
                      ADMIN
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-purple-50/60 text-purple-950 font-black">AI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/60 text-emerald-950 font-black">SELVI</td>
                    <td className="py-2.5 px-3 bg-rose-50/50 text-slate-400 font-normal">-</td>
                  </tr>

                  {/* SHIFT SIANG - PERAWAT ROW 1 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td rowSpan={2} className="py-4 px-3 font-extrabold text-teal-900 bg-teal-50/50 border-r border-slate-300 text-left">
                      PERAWAT
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">IRNA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">IRNA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">NURUL</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-indigo-900 bg-indigo-50/40">IRNA / YATI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">NURUL</td>
                    <td className="py-2.5 px-3 bg-rose-50/50 text-slate-400 font-normal">-</td>
                  </tr>

                  {/* SHIFT SIANG - PERAWAT ROW 2 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">GITA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">PUTRI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">PUNGKI</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">GITA</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">NURUL</td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-black text-slate-900">PUNGKI</td>
                    <td className="py-2.5 px-3 bg-rose-50/50 text-slate-400 font-normal">-</td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* MATRIX 2: JADWAL ADMIN & PERAWAT DENTISTHETIC */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="bg-gradient-to-r from-teal-950 to-slate-900 p-4 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-teal-500/20 text-teal-300 rounded-lg font-black border border-teal-400/30">
                  DENTISTHETIC
                </span>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wider text-white">
                    Jadwal Admin & Perawat Dentisthetic
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Pembagian Tugas Operasional Klinik Dentisthetic (Senin - Sabtu)
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-teal-600 text-white text-[10px] font-black rounded-lg shadow-2xs uppercase tracking-wider">
                Resmi Operasional
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 font-black uppercase text-[11px] border-b border-slate-300">
                    <th className="py-2.5 px-3 border-r border-slate-300 w-36 text-left">KATEGORI</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-teal-50 text-teal-900">SENIN</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-teal-50 text-teal-900">SELASA</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-teal-50 text-teal-900">RABU</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-teal-50 text-teal-900">KAMIS</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 bg-teal-50 text-teal-900">JUMAT</th>
                    <th className="py-2.5 px-3 bg-teal-50 text-teal-900">SABTU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800 font-bold">
                  
                  {/* ADMIN DENTISTHETIC */}
                  <tr className="bg-amber-50/30 hover:bg-amber-50/60 transition-colors">
                    <td className="py-3 px-3 font-extrabold text-indigo-900 bg-indigo-50/50 border-r border-slate-300 text-left">
                      ADMIN
                    </td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                    <td className="py-3 px-3 font-black text-amber-900 bg-amber-100/50">WIBIE</td>
                  </tr>

                  {/* PERAWAT DENTISTHETIC - ROW 1 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td rowSpan={2} className="py-3 px-3 font-extrabold text-teal-900 bg-teal-50/50 border-r border-slate-300 text-left">
                      PERAWAT
                    </td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">SARI</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">NURUL</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">PUTRI</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">IRNA</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">PUTRI</td>
                    <td className="py-3 px-3 font-black text-slate-900">YATI</td>
                  </tr>

                  {/* PERAWAT DENTISTHETIC - ROW 2 */}
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 border-r border-slate-200 text-slate-400 font-normal">-</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">GITA</td>
                    <td className="py-3 px-3 border-r border-slate-200 text-slate-400 font-normal">-</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-black text-slate-900">INDRIA</td>
                    <td className="py-3 px-3 border-r border-slate-200 text-slate-400 font-normal">-</td>
                    <td className="py-3 px-3 font-black text-slate-900">PUTRI</td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Summary Notes Panel */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-start gap-3 shadow-2xs">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 font-medium">
              <strong className="font-extrabold uppercase tracking-wide block mb-0.5">Catatan Penting Operasional Penjadwalan:</strong>
              <ul className="list-disc pl-4 space-y-1">
                <li>Pertukaran shift wajib mendapat konfirmasi H-1 dan disetujui oleh Penanggung Jawab HR.</li>
                <li>Piket hari Minggu / Tanggal Merah di DCS berjalan secara bergilir sesuai siklus Minggu ke-1 hingga Minggu ke-5.</li>
                <li>Admin Wibie bertanggung jawab penuh atas administrasi di Dentisthetic dan piket gabungan hari Minggu.</li>
              </ul>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: INDIVIDUAL STAFF BREAKDOWN & UPDATE */}
      {activeSubTab === 'staff-breakdown' && (
        <div className="space-y-4">
          
          {/* Clinic Summary Cards with Exact Brand Identity Colors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            
            {/* Klinik Izzati - Identik HIJAU */}
            <div className="bg-white p-4.5 rounded-2xl border border-emerald-200/90 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 shadow-2xs"></span>
                  <h3 className="font-extrabold text-slate-900 text-sm">Klinik Izzati (Utama)</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                  Pusat (Hijau)
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-black text-emerald-800 tracking-tight">
                {totalIzzatiShifts} <span className="text-xs font-bold text-slate-400">Shift / Minggu</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Mencakup layanan poli umum, gigi dasar, dan operasional utama.
              </p>
            </div>

            {/* Dentalcare Solution - Identik UNGU / PINK MAGENTA */}
            <div className="bg-white p-4.5 rounded-2xl border border-fuchsia-200/90 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-fuchsia-600 shadow-2xs"></span>
                  <h3 className="font-extrabold text-slate-900 text-sm">Dental Care Solution</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 shadow-2xs">
                  Dental (Magenta)
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-black text-fuchsia-800 tracking-tight">
                {totalDentalcareShifts} <span className="text-xs font-bold text-slate-400">Shift / Minggu</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Layanan estetika gigi spesialis dan perawatan rutin.
              </p>
            </div>

            {/* Dentisthetic - Identik KUNING / GOLD / TOSCA */}
            <div className="bg-white p-4.5 rounded-2xl border border-teal-200/90 shadow-2xs hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-teal-600 shadow-2xs"></span>
                  <h3 className="font-extrabold text-slate-900 text-sm">Dentisthetic</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-teal-800 border border-teal-200 shadow-2xs">
                  Estetika (Tosca/Gold)
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-black text-teal-800 tracking-tight">
                {totalDentistheticShifts} <span className="text-xs font-bold text-slate-400">Shift / Minggu</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Klinik estetika lanjutan dan dental spa.
              </p>
            </div>

          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama staf, jabatan, atau NIK..."
                className="w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setClinicFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                  clinicFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Semua Klinik
              </button>
              <button
                type="button"
                onClick={() => setClinicFilter('izz')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                  clinicFilter === 'izz'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Praktek di Izzati
              </button>
              <button
                type="button"
                onClick={() => setClinicFilter('dent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                  clinicFilter === 'dent'
                    ? 'bg-fuchsia-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Praktek di Dentalcare
              </button>
              <button
                type="button"
                onClick={() => setClinicFilter('aesthetic')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                  clinicFilter === 'aesthetic'
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Praktek di Dentisthetic
              </button>
            </div>
          </div>

          {/* Main Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-3">No & Nama Staf</th>
                    <th className="py-3 px-3">Jabatan</th>
                    <th className="py-3 px-3">Klinik Izzati</th>
                    <th className="py-3 px-3">Dentalcare Solution</th>
                    <th className="py-3 px-3">Dentisthetic</th>
                    <th className="py-3 px-3 text-center">Total Shift / Mgg</th>
                    <th className="py-3 px-3 text-right">Aksi Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        <p className="font-semibold text-xs">Tidak ada data jadwal staf yang sesuai filter.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((staff) => {
                      const sched = staff.record.multiClinicSchedule || getDefaultMultiClinicSchedule(staff.record.jagaMingguan, staff.record.jabatan, staff.no);
                      const totalWeek = (sched.klinikIzzati?.frekuensiMingguan || 0) + 
                                        (sched.dentalcareSolution?.frekuensiMingguan || 0) + 
                                        (sched.dentisthetic?.frekuensiMingguan || 0);

                      return (
                        <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                          
                          {/* Nama & NIK */}
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0 border border-slate-200">
                                {staff.no}
                              </span>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => onOpenDetailModal && onOpenDetailModal(staff)}
                                  className="font-bold text-slate-900 hover:text-blue-600 transition-colors text-xs text-left block"
                                >
                                  {staff.nama}
                                </button>
                                <div className="text-[10px] text-slate-400 font-mono">{staff.nik}</div>
                              </div>
                            </div>
                          </td>

                          {/* Jabatan */}
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {staff.record.jabatan}
                            </span>
                          </td>

                          {/* Klinik Izzati */}
                          <td className="py-2.5 px-3 max-w-[200px]">
                            <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                              {sched.klinikIzzati?.frekuensiMingguan || 0}x / Minggu
                            </div>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5" title={sched.klinikIzzati?.jadwalHari}>
                              {sched.klinikIzzati?.jadwalHari || '-'}
                            </p>
                          </td>

                          {/* Dentalcare Solution */}
                          <td className="py-2.5 px-3 max-w-[200px]">
                            <div className="flex items-center gap-1.5 font-bold text-fuchsia-700">
                              <span className="w-2 h-2 rounded-full bg-fuchsia-500"></span>
                              {sched.dentalcareSolution?.frekuensiMingguan || 0}x / Minggu
                            </div>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5" title={sched.dentalcareSolution?.jadwalHari}>
                              {sched.dentalcareSolution?.jadwalHari || '-'}
                            </p>
                          </td>

                          {/* Dentisthetic */}
                          <td className="py-2.5 px-3 max-w-[200px]">
                            <div className="flex items-center gap-1.5 font-bold text-teal-700">
                              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                              {sched.dentisthetic?.frekuensiMingguan || 0}x / Minggu
                            </div>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5" title={sched.dentisthetic?.jadwalHari}>
                              {sched.dentisthetic?.jadwalHari || '-'}
                            </p>
                          </td>

                          {/* Total Shift */}
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 font-extrabold text-xs border border-amber-200">
                              {totalWeek} Shift
                            </span>
                          </td>

                          {/* Action */}
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditSchedule(staff)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Update Jadwal
                            </button>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Schedule Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  Update Jadwal Praktek 3 Klinik
                </h2>
                <p className="text-xs text-slate-400">
                  {editingStaff.nama} • {editingStaff.record.jabatan}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="p-5 space-y-4 text-xs">
              
              {/* Klinik Izzati Form Section */}
              <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                <div className="font-bold text-emerald-900 text-xs flex items-center justify-between">
                  <span>1. Klinik Izzati (Utama)</span>
                  <span className="text-[10px] font-normal text-emerald-700">Frekuensi & Waktu Jaga</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Berapa Kali / Mgg
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="14"
                      value={editIzzatiFreq}
                      onChange={(e) => setEditIzzatiFreq(parseInt(e.target.value) || 0)}
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-emerald-700"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Hari & Jam Praktek (Kapan)
                    </label>
                    <input
                      type="text"
                      value={editIzzatiJadwal}
                      onChange={(e) => setEditIzzatiJadwal(e.target.value)}
                      placeholder="Contoh: Senin, Rabu, Jumat (08:00 - 15:00)"
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Dentalcare Solution Form Section */}
              <div className="p-3 bg-fuchsia-50/60 border border-fuchsia-200 rounded-xl space-y-2">
                <div className="font-bold text-fuchsia-900 text-xs flex items-center justify-between">
                  <span>2. Dentalcare Solution</span>
                  <span className="text-[10px] font-normal text-fuchsia-700">Frekuensi & Waktu Jaga</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Berapa Kali / Mgg
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="14"
                      value={editDentalcareFreq}
                      onChange={(e) => setEditDentalcareFreq(parseInt(e.target.value) || 0)}
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-fuchsia-700"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Hari & Jam Praktek (Kapan)
                    </label>
                    <input
                      type="text"
                      value={editDentalcareJadwal}
                      onChange={(e) => setEditDentalcareJadwal(e.target.value)}
                      placeholder="Contoh: Selasa & Kamis (15:00 - 21:00)"
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Dentisthetic Form Section */}
              <div className="p-3 bg-teal-50/60 border border-teal-200 rounded-xl space-y-2">
                <div className="font-bold text-teal-900 text-xs flex items-center justify-between">
                  <span>3. Dentisthetic</span>
                  <span className="text-[10px] font-normal text-teal-700">Frekuensi & Waktu Jaga</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Berapa Kali / Mgg
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="14"
                      value={editDentistheticFreq}
                      onChange={(e) => setEditDentistheticFreq(parseInt(e.target.value) || 0)}
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-teal-700"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">
                      Hari & Jam Praktek (Kapan)
                    </label>
                    <input
                      type="text"
                      value={editDentistheticJadwal}
                      onChange={(e) => setEditDentistheticJadwal(e.target.value)}
                      placeholder="Contoh: Sabtu (09:00 - 17:00)"
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Summary Bar */}
              <div className="p-2.5 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Total Shift Mingguan Baru:</span>
                <span className="text-amber-700 text-sm font-extrabold">
                  {editIzzatiFreq + editDentalcareFreq + editDentistheticFreq} Shift / Mgg
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-3.5 py-1.5 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs"
                >
                  <Save className="w-4 h-4" />
                  Simpan Jadwal 3 Klinik
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
