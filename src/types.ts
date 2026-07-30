export type StaffStatus = 'Tetap' | 'Kontrak' | 'Pengganti';

export type RecommendationStatus = 
  | 'Dipertahankan'
  | 'Coaching'
  | 'Observasi'
  | 'Evaluasi PHK';

export type LeaveType = 
  | 'Cuti Tahunan'
  | 'Ijin Sakit'
  | 'Ijin Pribadi'
  | 'Ijin Khusus / Dispen'
  | 'Tanpa Keterangan';

export interface LeaveLog {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jenis: LeaveType;
  durasiHari: number;
  keterangan: string;
  statusApproval: 'Disetujui' | 'Pending' | 'Ditolak';
  createdDate?: string;
}

export interface YearlyStatus {
  tahun: number; // e.g. 2024, 2025, 2026
  status: StaffStatus;
  catatan?: string;
}

export interface ClinicShiftDetail {
  frekuensiMingguan: number; // Berapa kali per minggu
  jadwalHari: string; // Kapan (e.g. "Senin, Rabu, Jumat (08:00 - 15:00)")
  catatan?: string;
}

export interface MultiClinicSchedule {
  klinikIzzati: ClinicShiftDetail;
  dentalcareSolution: ClinicShiftDetail;
  dentisthetic: ClinicShiftDetail;
}

export interface TrackRecord {
  statusStaff: StaffStatus;
  jabatan: string;
  
  // Tanggal Bergabung & Masa Kerja
  tanggalBergabung?: string; // YYYY-MM-DD
  tanggalAkhirKontrak?: string; // YYYY-MM-DD (Khusus Staf Kontrak)
  
  // Riwayat Status Staf per Tahun (Tahun Berjalan & Tahun-Tahun Sebelumnya)
  statusHistory?: YearlyStatus[];
  
  // Detail Jadwal 3 Klinik (Klinik Izzati, Dentalcare Solution, Dentisthetic)
  multiClinicSchedule?: MultiClinicSchedule;

  // Shift Jaga
  jagaMingguan: number;
  jagaBulanan: number;
  
  // Cuti
  jatahCuti: number;
  cutiDiambil?: number;
  sisaCuti: number;
  
  // Ijin
  jumlahIjin: number;
  keteranganIjin: string;
  
  // Riwayat Log Cuti & Ijin
  leaveLogs?: LeaveLog[];
  
  // Pelanggaran & Sp
  jumlahKeterlambatan: number;
  pelanggaranLain: number;
  teguranLisan: number;
  spCount: number; // 0, 1, 2, 3
  spDetail: string[];
  
  // Prestasi
  prestasi: string[];
  
  // Recommendations & Notes
  rekomendasiOverride?: RecommendationStatus;
  catatanCoaching?: string;
  catatanHRD?: string;
  
  // Contact
  telepon?: string;
  email?: string;
}

export interface Staff {
  id: string;
  no: number;
  nama: string;
  nik: string;
  record: TrackRecord;
}

export type ActivityActionType = 
  | 'Update Data Staf'
  | 'Tambah Staf Baru'
  | 'Hapus Staf'
  | 'Pengajuan Cuti / Ijin'
  | 'Persetujuan Cuti'
  | 'Penyesuaian Shift'
  | 'Reset Data SDM'
  | 'Import Data Staf'
  | 'Evaluasi AI HR';

export interface ActivityLog {
  id: string;
  timestamp: string; // Format: "YYYY-MM-DD HH:mm:ss"
  operatorName: string;
  operatorRole: string;
  staffId?: string;
  staffName?: string;
  actionType: ActivityActionType;
  description: string;
  details?: {
    fieldChanged?: string;
    oldValue?: string;
    newValue?: string;
  }[];
}



