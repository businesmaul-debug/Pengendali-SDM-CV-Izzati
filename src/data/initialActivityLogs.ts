import { ActivityLog } from '../types';

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log-101',
    timestamp: '2026-07-29 09:15:00',
    operatorName: 'drg. Izzati',
    operatorRole: 'Direktur Utama / Super Admin',
    staffId: '1',
    staffName: 'Sinta Nur',
    actionType: 'Update Data Staf',
    description: 'Pembaruan catatan coaching tahunan dan penyesuaian jam kerja poli.',
    details: [
      { fieldChanged: 'Catatan HRD', oldValue: 'Coaching rutin', newValue: 'Dipertahankan sebagai Perawat Senior Klinik Izzati Utama' }
    ]
  },
  {
    id: 'log-102',
    timestamp: '2026-07-28 14:30:00',
    operatorName: 'Admin HR (businesmaul@gmail.com)',
    operatorRole: 'Manajer HRD',
    staffId: '5',
    staffName: 'Nuraini',
    actionType: 'Pengajuan Cuti / Ijin',
    description: 'Pengajuan cuti tahunan selama 2 hari untuk keperluan keluarga.',
    details: [
      { fieldChanged: 'Cuti Diambil', oldValue: '3 Hari', newValue: '5 Hari' },
      { fieldChanged: 'Sisa Cuti', oldValue: '9 Hari', newValue: '7 Hari' }
    ]
  },
  {
    id: 'log-103',
    timestamp: '2026-07-27 11:20:00',
    operatorName: 'Admin HR (businesmaul@gmail.com)',
    operatorRole: 'Manajer HRD',
    staffId: '3',
    staffName: 'drg. Maya Indah',
    actionType: 'Penyesuaian Shift',
    description: 'Penambahan jadwal jaga poli sore di Dentisthetic (Cabang Estetika).',
    details: [
      { fieldChanged: 'Shift Dentishetic', oldValue: '1x per minggu', newValue: '2x per minggu' }
    ]
  },
  {
    id: 'log-104',
    timestamp: '2026-07-26 16:45:00',
    operatorName: 'Tim Manajemen SDM',
    operatorRole: 'System Auto Log',
    staffId: '2',
    staffName: 'Budi Santoso',
    actionType: 'Evaluasi AI HR',
    description: 'Menjalankan evaluasi AI Gemini Pro untuk rekomendasi performa kedisiplinan.',
  },
  {
    id: 'log-105',
    timestamp: '2026-07-25 08:00:00',
    operatorName: 'drg. Izzati',
    operatorRole: 'Direktur Utama',
    staffId: 'ALL',
    staffName: 'Seluruh Staf (40 Orang)',
    actionType: 'Import Data Staf',
    description: 'Inisialisasi & sinkronisasi data 40 personil SDM CV. Izzati.',
  }
];
