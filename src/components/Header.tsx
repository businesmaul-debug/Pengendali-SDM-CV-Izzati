import React, { useRef, useState } from 'react';
import { CVIzzatiLogo } from './CVIzzatiLogo';
import { 
  Plus, 
  RefreshCw, 
  FileSpreadsheet, 
  Sparkles, 
  Calendar, 
  Building2, 
  History, 
  Bell, 
  Moon, 
  Sun,
  Users,
  Clock,
  MoreVertical,
  Upload,
  CheckCircle2
} from 'lucide-react';
import { getFormattedCurrentDate } from '../utils/dateUtils';

interface HeaderProps {
  customLogoUrl: string | null;
  onLogoUpload: (logoUrl: string) => void;
  onResetLogo: () => void;
  onAddStaff: () => void;
  onOpenExportImport: () => void;
  onResetData: () => void;
  onSelectTab: (tab: 'all' | 'rekomendasi' | 'jaga' | 'cuti' | 'jadwal-klinik' | 'log-aktivitas') => void;
  activeTab: string;
  alertCount?: number;
  onOpenNotificationCenter?: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  customLogoUrl,
  onLogoUpload,
  onResetLogo,
  onAddStaff,
  onOpenExportImport,
  onResetData,
  onSelectTab,
  activeTab,
  alertCount = 0,
  onOpenNotificationCenter,
  darkMode = false,
  onToggleDarkMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentDateInfo = getFormattedCurrentDate();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onLogoUpload(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const navTabs = [
    { id: 'all', label: 'Daftar Staf', icon: Users },
    { id: 'jadwal-klinik', label: 'Jadwal 3 Klinik', icon: Building2 },
    { id: 'rekomendasi', label: 'Rekomendasi HR', icon: Sparkles, badge: 'AI' },
    { id: 'jaga', label: 'Shift Jaga', icon: Clock },
    { id: 'cuti', label: 'Rekap Cuti', icon: Calendar },
    { id: 'log-aktivitas', label: 'Log Aktivitas', icon: History },
  ];

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-200 shadow-2xs">
      
      {/* Top Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand & Logo Section */}
          <div className="flex items-center gap-3">
            <div 
              className="relative group cursor-pointer shrink-0" 
              title="Klik untuk mengganti logo perusahaan"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="p-1 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                <CVIzzatiLogo customLogoUrl={customLogoUrl} size={42} />
              </div>
              <div className="absolute inset-0 bg-slate-900/80 text-white rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-150 text-[9px] font-bold uppercase">
                <Upload className="w-3.5 h-3.5" />
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  CV. IZZATI
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800 rounded-md text-[10px] font-bold tracking-wide uppercase">
                  Enterprise HR
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Klinik Izzati • Dental Care • Dentisthetic
              </p>
            </div>
          </div>

          {/* Right Action Toolbar */}
          <div className="flex items-center gap-2">
            
            {/* Real-time Date Widget */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{currentDateInfo.fullDate}</span>
            </div>

            {/* Dark Mode Toggle */}
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
                title={darkMode ? "Mode Terang" : "Mode Gelap"}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>
            )}

            {/* Notification Bell */}
            {onOpenNotificationCenter && (
              <button
                type="button"
                onClick={onOpenNotificationCenter}
                className="relative p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
                title="Pusat Notifikasi HR"
              >
                <Bell className="w-4 h-4" />
                {alertCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white font-black text-[9px] rounded-full flex items-center justify-center shadow-2xs">
                    {alertCount > 9 ? '9+' : alertCount}
                  </span>
                )}
              </button>
            )}

            {/* Export / Import Button */}
            <button
              type="button"
              onClick={onOpenExportImport}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-all active:scale-95"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Export/Import
            </button>

            {/* Secondary Actions Dropdown (Reset Data & Reset Logo) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all"
                title="Opsi Lainnya"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMoreMenu && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg py-1.5 z-50 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  onMouseLeave={() => setShowMoreMenu(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onOpenExportImport();
                      setShowMoreMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 sm:hidden"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    Export / Import
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onResetData();
                      setShowMoreMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 text-slate-700 dark:text-slate-300"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                    Reset Data Awal
                  </button>

                  {customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetLogo();
                        setShowMoreMenu(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2 text-slate-700 dark:text-slate-300"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                      Reset Logo
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={onAddStaff}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-xl transition-all shadow-xs active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Staf</span>
            </button>
          </div>

        </div>
      </div>

      {/* Sleek Segmented Navigation Tab Bar */}
      <div className="bg-slate-50/80 dark:bg-slate-900/90 border-t border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
          {navTabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id || (tab.id === 'jadwal-klinik' && activeTab === 'jadwal_klinik');

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="px-1.5 py-0.2 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[9px] font-black rounded-md">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

    </header>
  );
};




