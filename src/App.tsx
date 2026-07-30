import React, { useState, useEffect } from 'react';
import { Staff, RecommendationStatus, ActivityLog, ActivityActionType } from './types';
import { INITIAL_STAFF_LIST, calculateRecommendation } from './data/initialStaffData';
import { INITIAL_ACTIVITY_LOGS } from './data/initialActivityLogs';
import { Header } from './components/Header';
import { SummaryDashboard } from './components/SummaryDashboard';
import { StaffFilters } from './components/StaffFilters';
import { StaffCard } from './components/StaffCard';
import { StaffTableView } from './components/StaffTableView';
import { StaffDetailModal } from './components/StaffDetailModal';
import { AddStaffModal } from './components/AddStaffModal';
import { RecommendationDashboardView } from './components/RecommendationDashboardView';
import { CutiIjinManagementView } from './components/CutiIjinManagementView';
import { MultiClinicScheduleView } from './components/MultiClinicScheduleView';
import { ExportImportModal } from './components/ExportImportModal';
import { ActivityLogView } from './components/ActivityLogView';
import { HRNotificationCenter, FloatingToasts, ToastMessage } from './components/HRNotificationCenter';
import { getContractAlertStatus, getLeaveAlertStatus } from './utils/dateUtils';

import { 
  Users, 
  Sparkles, 
  Clock, 
  Calendar, 
  Award, 
  FileText, 
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  History
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'cv_izzati_sdm_staff_data_v2';
const LOCAL_STORAGE_LOGO_KEY = 'cv_izzati_sdm_logo_v2';
const LOCAL_STORAGE_ACTIVITY_LOGS_KEY = 'cv_izzati_sdm_activity_logs_v2';
const LOCAL_STORAGE_OPERATOR_KEY = 'cv_izzati_sdm_operator_name_v2';

export default function App() {
  // Load initial staff list from localStorage or fallback to default 40 staff list
  const [staffList, setStaffList] = useState<Staff[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e);
    }
    return INITIAL_STAFF_LIST;
  });

  // Activity Logs State
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ACTIVITY_LOGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load activity logs:', e);
    }
    return INITIAL_ACTIVITY_LOGS;
  });

  // Current Operator Name
  const [currentOperatorName, setCurrentOperatorName] = useState<string>(() => {
    return localStorage.getItem(LOCAL_STORAGE_OPERATOR_KEY) || 'Admin HR (businesmaul@gmail.com)';
  });

  // Custom Logo URL state
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    return localStorage.getItem(LOCAL_STORAGE_LOGO_KEY) || null;
  });

  // Dark Mode State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('cv_izzati_dark_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('cv_izzati_dark_mode', darkMode ? 'true' : 'false');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Navigation & Filtering
  const [activeTab, setActiveTab] = useState<'all' | 'rekomendasi' | 'jaga' | 'cuti' | 'jadwal-klinik' | 'log-aktivitas'>('all');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rekomendasiFilter, setRekomendasiFilter] = useState('all');
  const [jabatanFilter, setJabatanFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals & Real-time Alerts State
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Trigger Toast Alert Helper
  const triggerToast = (
    title: string,
    message: string,
    type: 'danger' | 'warning' | 'info' | 'success',
    staffId?: string,
    staffName?: string
  ) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newToast: ToastMessage = {
      id: 'toast-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title,
      message,
      type,
      timestamp: timeStr,
      staffId,
      staffName,
    };
    setToasts((prev) => [newToast, ...prev].slice(0, 5));
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Automated Mount Toast Alert for Active HR Conditions
  useEffect(() => {
    const spStaff = staffList.find((s) => s.record.spCount > 0);
    const contractStaff = staffList.find((s) => getContractAlertStatus(s.record.statusStaff, s.record.tanggalBergabung, s.record.tanggalAkhirKontrak, s.no).isAlert);
    
    if (spStaff) {
      triggerToast(
        '🚨 ALERT SP AKTIF HR',
        `Staf ${spStaff.nama} (${spStaff.record.jabatan}) memiliki ${spStaff.record.spCount} Surat Peringatan aktif!`,
        'danger',
        spStaff.id,
        spStaff.nama
      );
    } else if (contractStaff) {
      const alert = getContractAlertStatus(contractStaff.record.statusStaff, contractStaff.record.tanggalBergabung, contractStaff.record.tanggalAkhirKontrak, contractStaff.no);
      triggerToast(
        '⏳ ALERT KONTRAK KADALUARSA',
        `Staf ${contractStaff.nama} - ${alert.badgeText}`,
        'warning',
        contractStaff.id,
        contractStaff.nama
      );
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(staffList));
    } catch (e) {
      console.error('Error saving to localStorage:', e);
    }
  }, [staffList]);

  // Save Activity Logs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_ACTIVITY_LOGS_KEY, JSON.stringify(activityLogs));
    } catch (e) {
      console.error('Error saving activity logs:', e);
    }
  }, [activityLogs]);

  // Handle Operator Name Change
  const handleOperatorNameChange = (name: string) => {
    setCurrentOperatorName(name);
    localStorage.setItem(LOCAL_STORAGE_OPERATOR_KEY, name);
  };

  // Helper to append a new activity log
  const addActivityLog = (
    staffName: string,
    actionType: ActivityActionType,
    description: string,
    details?: { fieldChanged?: string; oldValue?: string; newValue?: string }[]
  ) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timestampStr = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    const newLog: ActivityLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: timestampStr,
      operatorName: currentOperatorName || 'Admin HR',
      operatorRole: 'Manajer HRD / Operator SDM',
      staffName: staffName || 'Umum',
      actionType,
      description,
      details,
    };

    setActivityLogs((prev) => [newLog, ...prev]);
  };

  // Handle Logo Update
  const handleLogoUpload = (newLogoUrl: string) => {
    setCustomLogoUrl(newLogoUrl);
    localStorage.setItem(LOCAL_STORAGE_LOGO_KEY, newLogoUrl);
  };

  const handleResetLogo = () => {
    setCustomLogoUrl(null);
    localStorage.removeItem(LOCAL_STORAGE_LOGO_KEY);
  };

  // Reset to initial 40 staff list
  const handleResetData = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan data ke 40 Staf Awal CV. Izzati?')) {
      setStaffList(INITIAL_STAFF_LIST);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_STAFF_LIST));
      addActivityLog(
        'Seluruh Staf (40 Orang)',
        'Reset Data SDM',
        'Pengembalian (reset) basis data SDM ke 40 staf default CV. Izzati.'
      );
    }
  };

  // Staff Editing & Update Handlers
  const handleSaveStaff = (updatedStaff: Staff) => {
    const oldStaff = staffList.find((s) => s.id === updatedStaff.id);
    setStaffList((prev) =>
      prev.map((s) => (s.id === updatedStaff.id ? updatedStaff : s))
    );

    const detailsList: { fieldChanged?: string; oldValue?: string; newValue?: string }[] = [];
    if (oldStaff) {
      if (oldStaff.record.statusStaff !== updatedStaff.record.statusStaff) {
        detailsList.push({ fieldChanged: 'Status Staff', oldValue: oldStaff.record.statusStaff, newValue: updatedStaff.record.statusStaff });
      }
      if (oldStaff.record.jabatan !== updatedStaff.record.jabatan) {
        detailsList.push({ fieldChanged: 'Jabatan', oldValue: oldStaff.record.jabatan, newValue: updatedStaff.record.jabatan });
      }
      if (oldStaff.record.spCount !== updatedStaff.record.spCount) {
        detailsList.push({ fieldChanged: 'Jumlah SP', oldValue: `SP ${oldStaff.record.spCount}`, newValue: `SP ${updatedStaff.record.spCount}` });
      }
      if (oldStaff.record.sisaCuti !== updatedStaff.record.sisaCuti) {
        detailsList.push({ fieldChanged: 'Sisa Cuti', oldValue: `${oldStaff.record.sisaCuti} Hari`, newValue: `${updatedStaff.record.sisaCuti} Hari` });
      }
      if (oldStaff.record.jagaBulanan !== updatedStaff.record.jagaBulanan) {
        detailsList.push({ fieldChanged: 'Jaga Bulanan', oldValue: `${oldStaff.record.jagaBulanan} Shift`, newValue: `${updatedStaff.record.jagaBulanan} Shift` });
      }
    }

    addActivityLog(
      updatedStaff.nama,
      'Update Data Staf',
      `Pembaruan track record staf ${updatedStaff.nama} (${updatedStaff.record.jabatan}).`,
      detailsList.length > 0 ? detailsList : undefined
    );

    // Trigger Real-Time Notification Toast
    if (updatedStaff.record.spCount > (oldStaff?.record.spCount || 0)) {
      triggerToast(
        '🚨 AMBANG BATAS SP TINGKATKAN',
        `Staf ${updatedStaff.nama} telah diterbitkan SP ${updatedStaff.record.spCount}!`,
        'danger',
        updatedStaff.id,
        updatedStaff.nama
      );
    } else if (updatedStaff.record.sisaCuti < 2) {
      triggerToast(
        '⚠️ AMBANG BATAS CUTI KRITIS',
        `Sisa cuti ${updatedStaff.nama} mencapai ambang batas kritis: ${updatedStaff.record.sisaCuti} Hari.`,
        'warning',
        updatedStaff.id,
        updatedStaff.nama
      );
    } else {
      triggerToast(
        '⚡ PEMBARUAN DATA SDM',
        `Data staf ${updatedStaff.nama} berhasil diperbarui oleh HR.`,
        'success',
        updatedStaff.id,
        updatedStaff.nama
      );
    }
  };

  const handleAddStaff = (newStaff: Staff) => {
    setStaffList((prev) => [newStaff, ...prev]);
    addActivityLog(
      newStaff.nama,
      'Tambah Staf Baru',
      `Penambahan personil staf baru: ${newStaff.nama} (NIK: ${newStaff.nik}, Jabatan: ${newStaff.record.jabatan}, Status: ${newStaff.record.statusStaff}).`
    );
    triggerToast(
      '✨ PERSONIL BARU DITAMBAHKAN',
      `Berhasil mendaftarkan ${newStaff.nama} (${newStaff.record.jabatan}) ke dalam database SDM.`,
      'success',
      newStaff.id,
      newStaff.nama
    );
  };

  const handleImportStaffList = (importedList: Staff[]) => {
    setStaffList(importedList);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(importedList));
    addActivityLog(
      `Seluruh Staf (${importedList.length} Personil)`,
      'Import Data Staf',
      `Sinkronisasi masal ${importedList.length} personil SDM dari file eksternal.`
    );
    triggerToast(
      '📊 SINKRONISASI MASAL SELESAI',
      `Berhasil memperbarui ${importedList.length} data personil SDM secara real-time.`,
      'info'
    );
  };

  // AI Evaluation API call to Express backend
  const handleRunAIEvaluation = async (staff: Staff): Promise<string | null> => {
    try {
      const response = await fetch('/api/evaluate-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: staff.nama,
          jabatan: staff.record.jabatan,
          statusStaff: staff.record.statusStaff,
          jagaBulanan: staff.record.jagaBulanan,
          sisaCuti: staff.record.sisaCuti,
          jumlahIjin: staff.record.jumlahIjin,
          keteranganIjin: staff.record.keteranganIjin,
          keterlambatan: staff.record.jumlahKeterlambatan,
          spCount: staff.record.spCount,
          spDetail: staff.record.spDetail,
          prestasi: staff.record.prestasi,
          catatanHRD: staff.record.catatanHRD,
        }),
      });

      const data = await response.json();
      if (response.ok && data.result) {
        addActivityLog(
          staff.nama,
          'Evaluasi AI HR',
          `Menjalankan analisis AI Gemini Pro untuk rekomendasi kepemimpinan & evaluasi ${staff.nama}.`
        );
        triggerToast(
          '🤖 EVALUASI AI GEMINI SELESAI',
          `Hasil analisis AI untuk staf ${staff.nama} telah diterbitkan.`,
          'info',
          staff.id,
          staff.nama
        );
        return data.result;
      } else {
        return `Catatan AI: ${data.error || 'Gagal memproses rekomendasi AI.'}`;
      }
    } catch (err: any) {
      return `Gagal menghubungi server AI: ${err.message}`;
    }
  };

  // Unique list of roles / jabatan
  const jabatanList = Array.from(
    new Set(staffList.map((s) => s.record.jabatan || 'Staf Operasional'))
  ).sort();

  // Filtered staff list calculation
  const filteredStaff = staffList.filter((staff) => {
    // Search Term
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = staff.nama.toLowerCase().includes(q);
      const matchNik = staff.nik.toLowerCase().includes(q);
      const matchIjin = staff.record.keteranganIjin?.toLowerCase().includes(q);
      const matchJabatan = staff.record.jabatan?.toLowerCase().includes(q);
      if (!matchName && !matchNik && !matchIjin && !matchJabatan) return false;
    }

    // Status Staff Filter
    if (statusFilter !== 'all' && staff.record.statusStaff !== statusFilter) {
      return false;
    }

    // Recommendation Filter
    if (rekomendasiFilter !== 'all') {
      const calculated = calculateRecommendation(staff.record);
      if (calculated !== rekomendasiFilter) return false;
    }

    // Jabatan Filter
    if (jabatanFilter !== 'all' && staff.record.jabatan !== jabatanFilter) {
      return false;
    }

    return true;
  });

  const handleOpenEditModal = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsDetailModalOpen(true);
  };

  // Compute Total Active HR Alert Count
  const spAlertCount = staffList.filter((s) => s.record.spCount > 0).length;
  const contractAlertCount = staffList.filter((s) => {
    const alert = getContractAlertStatus(s.record.statusStaff, s.record.tanggalBergabung, s.record.tanggalAkhirKontrak, s.no);
    return alert.isAlert;
  }).length;
  const criticalLeaveCount = staffList.filter((s) => {
    const alert = getLeaveAlertStatus(s.record.sisaCuti);
    return alert.isAlert;
  }).length;
  const totalAlertCount = spAlertCount + contractAlertCount + criticalLeaveCount;

  return (
    <div className={`min-h-screen font-sans flex flex-col antialiased transition-colors duration-200 ${
      darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100/70 text-slate-800'
    }`}>
      
      {/* Header */}
      <Header
        customLogoUrl={customLogoUrl}
        onLogoUpload={handleLogoUpload}
        onResetLogo={handleResetLogo}
        onAddStaff={() => setIsAddModalOpen(true)}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        onResetData={handleResetData}
        onSelectTab={(tab) => setActiveTab(tab)}
        activeTab={activeTab}
        alertCount={totalAlertCount}
        onOpenNotificationCenter={() => setIsNotificationCenterOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Top Summary Stat Dashboard */}
        <SummaryDashboard
          staffList={staffList}
          selectedRekomendasiFilter={rekomendasiFilter}
          onFilterRekomendasi={(rec) => {
            setActiveTab('all');
            setRekomendasiFilter(rec);
          }}
        />

        {/* TAB 4: Rekap Cuti & Ijin View */}
        {activeTab === 'cuti' && (
          <CutiIjinManagementView
            staffList={staffList}
            onUpdateStaffList={setStaffList}
            onAddActivityLog={addActivityLog}
            onEvaluateAI={(staff) => {
              setSelectedStaff(staff);
              setIsDetailModalOpen(true);
            }}
          />
        )}

        {/* TAB 5: Jadwal 3 Klinik View */}
        {activeTab === 'jadwal-klinik' && (
          <MultiClinicScheduleView
            staffList={staffList}
            onUpdateStaffList={setStaffList}
            onEditStaff={(staff) => {
              setSelectedStaff(staff);
              setIsDetailModalOpen(true);
            }}
          />
        )}

        {/* TAB 6: Log Aktivitas & Akuntabilitas SDM View */}
        {activeTab === 'log-aktivitas' && (
          <ActivityLogView
            logs={activityLogs}
            onAddManualLog={(manualLog) => {
              addActivityLog(
                manualLog.staffName || 'Umum',
                manualLog.actionType,
                manualLog.description
              );
            }}
            onClearLogs={() => setActivityLogs([])}
            currentOperatorName={currentOperatorName}
            onChangeOperatorName={handleOperatorNameChange}
          />
        )}


        {/* TAB 1 & TAB 3: Main Staff List & Shift Jaga Views */}
        {(activeTab === 'all' || activeTab === 'jaga') && (
          <div>
            
            {/* Contextual Tab Title Banner */}
            {activeTab === 'jaga' && (
              <div className="mb-4 p-4 bg-slate-900 text-white rounded-xl shadow-2xs border border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    Pemantauan Shift Jaga Staf (Mingguan & Bulanan)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Monitoring persebaran jam dinas dokter, perawat, apoteker, dan staf operasional CV. Izzati
                  </p>
                </div>
              </div>
            )}

            {/* Filter Bar */}
            <StaffFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              rekomendasiFilter={rekomendasiFilter}
              onRekomendasiFilterChange={setRekomendasiFilter}
              jabatanFilter={jabatanFilter}
              onJabatanFilterChange={setJabatanFilter}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onResetFilters={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setRekomendasiFilter('all');
                setJabatanFilter('all');
              }}
              jabatanList={jabatanList}
            />

            {/* Empty State */}
            {filteredStaff.length === 0 ? (
              <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3 shadow-2xs">
                <Users className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900">Tidak Ada Data Staf Ditemukan</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Tidak ada staf yang sesuai dengan kata kunci pencarian atau filter pilihan Anda. Silakan reset filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setRekomendasiFilter('all');
                    setJabatanFilter('all');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-lg hover:bg-blue-700 transition-colors shadow-2xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Seluruh Filter
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStaff.map((staff) => (
                  <StaffCard
                    key={staff.id}
                    staff={staff}
                    onEdit={handleOpenEditModal}
                    onEvaluateAI={handleOpenEditModal}
                  />
                ))}
              </div>
            ) : (
              <StaffTableView
                staffList={filteredStaff}
                onEdit={handleOpenEditModal}
                onEvaluateAI={handleOpenEditModal}
              />
            )}

          </div>
        )}

        {/* TAB 2: HR Recommendation Executive Dashboard */}
        {activeTab === 'rekomendasi' && (
          <RecommendationDashboardView
            staffList={staffList}
            onEditStaff={handleOpenEditModal}
            onEvaluateAI={handleOpenEditModal}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-8 mt-16 text-xs antialiased">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-black text-white text-xs shadow-xs">
              IZ
            </div>
            <div>
              <p className="font-extrabold text-slate-100 tracking-tight text-sm">
                Sistem Pengendalian SDM & Manajemen Klinik CV. Izzati
              </p>
              <p className="text-[11px] text-slate-400">
                Pusat Integrasi Data Kepegawaian, Cuti & Ijin, serta Penjadwalan Multi-Klinik Enterprise
              </p>
            </div>
          </div>
          <div className="text-center md:text-right text-[11px] text-slate-400">
            <p className="font-semibold text-slate-300">© {new Date().getFullYear()} CV. Izzati Medical System. All rights reserved.</p>
            <p className="text-[10px] mt-0.5 text-slate-400">Terintegrasi dengan AI Evaluation Engine Gemini Pro</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <StaffDetailModal
        staff={selectedStaff}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedStaff(null);
        }}
        onSave={handleSaveStaff}
        onRunAIEvaluation={handleRunAIEvaluation}
      />

      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddStaff}
        nextNo={staffList.length + 1}
      />

      <ExportImportModal
        isOpen={isExportImportOpen}
        onClose={() => setIsExportImportOpen(false)}
        staffList={staffList}
        onImportStaffList={handleImportStaffList}
      />

      {/* Real-time HR Notification Drawer & Floating Alert Toasts */}
      <HRNotificationCenter
        staffList={staffList}
        toasts={toasts}
        onDismissToast={handleDismissToast}
        onSelectStaff={(staff) => {
          setSelectedStaff(staff);
          setIsDetailModalOpen(true);
        }}
        onEvaluateAI={(staff) => {
          setSelectedStaff(staff);
          setIsDetailModalOpen(true);
        }}
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
      />

      <FloatingToasts
        toasts={toasts}
        onDismiss={handleDismissToast}
        onSelectStaffById={(staffId) => {
          const target = staffList.find((s) => s.id === staffId);
          if (target) {
            setSelectedStaff(target);
            setIsDetailModalOpen(true);
          }
        }}
      />

    </div>
  );
}
