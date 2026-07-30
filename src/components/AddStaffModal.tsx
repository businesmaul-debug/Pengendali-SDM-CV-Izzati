import React, { useState } from 'react';
import { Staff, StaffStatus } from '../types';
import { parseJabatan } from '../data/initialStaffData';
import { X, UserPlus } from 'lucide-react';

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newStaff: Staff) => void;
  nextNo: number;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({ isOpen, onClose, onAdd, nextNo }) => {
  if (!isOpen) return null;

  const [nama, setNama] = useState('');
  const [nik, setNik] = useState(`IZZ-2025-${String(nextNo).padStart(3, '0')}`);
  const [jabatan, setJabatan] = useState('Staf Operasional');
  const [statusStaff, setStatusStaff] = useState<StaffStatus>('Tetap');
  const [jagaMingguan, setJagaMingguan] = useState(5);
  const [jagaBulanan, setJagaBulanan] = useState(20);
  const [jatahCuti, setJatahCuti] = useState(12);

  const handleNamaChange = (val: string) => {
    setNama(val);
    const guessedJabatan = parseJabatan(val);
    if (guessedJabatan) {
      setJabatan(guessedJabatan);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;

    const newStaff: Staff = {
      id: `izz-${Date.now()}`,
      no: nextNo,
      nama: nama.trim(),
      nik: nik.trim() || `IZZ-2025-${String(nextNo).padStart(3, '0')}`,
      record: {
        statusStaff,
        jabatan,
        jagaMingguan,
        jagaBulanan,
        jatahCuti,
        sisaCuti: jatahCuti,
        jumlahIjin: 0,
        keteranganIjin: '',
        jumlahKeterlambatan: 0,
        pelanggaranLain: 0,
        teguranLisan: 0,
        spCount: 0,
        spDetail: [],
        prestasi: [],
        catatanCoaching: '',
        catatanHRD: 'Staf baru ditambahkan.',
        tanggalBergabung: new Date().toISOString().split('T')[0],
      },
    };

    onAdd(newStaff);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        <div className="px-6 py-4 bg-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-200" />
            <h2 className="text-lg font-bold">Tambah Staf Baru CV. Izzati</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap & Gelar (Misal: "Ahmad Rizky, drg")
            </label>
            <input
              type="text"
              value={nama}
              onChange={(e) => handleNamaChange(e.target.value)}
              placeholder="Ketik nama lengkap staf..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NIK Staf
              </label>
              <input
                type="text"
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Kepegawaian
              </label>
              <select
                value={statusStaff}
                onChange={(e) => setStatusStaff(e.target.value as StaffStatus)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold text-emerald-800"
              >
                <option value="Tetap">Tetap</option>
                <option value="Kontrak">Kontrak</option>
                <option value="Pengganti">Pengganti</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jabatan / Posisi
            </label>
            <input
              type="text"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
              placeholder="Contoh: Dokter Gigi, Perawat, Staf Operasional..."
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jaga Mingguan
              </label>
              <input
                type="number"
                min="0"
                value={jagaMingguan}
                onChange={(e) => setJagaMingguan(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jaga Bulanan
              </label>
              <input
                type="number"
                min="0"
                value={jagaBulanan}
                onChange={(e) => setJagaBulanan(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jatah Cuti (Hari)
              </label>
              <input
                type="number"
                min="0"
                value={jatahCuti}
                onChange={(e) => setJatahCuti(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm"
            >
              Simpan Staf Baru
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
