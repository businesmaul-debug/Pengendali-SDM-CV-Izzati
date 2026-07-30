import React from 'react';
import { Search, Filter, LayoutGrid, List, RefreshCw } from 'lucide-react';
import { StaffStatus, RecommendationStatus } from '../types';

interface StaffFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  rekomendasiFilter: string;
  onRekomendasiFilterChange: (rec: string) => void;
  jabatanFilter: string;
  onJabatanFilterChange: (jabatan: string) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onResetFilters: () => void;
  jabatanList: string[];
}

export const StaffFilters: React.FC<StaffFiltersProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  rekomendasiFilter,
  onRekomendasiFilterChange,
  jabatanFilter,
  onJabatanFilterChange,
  viewMode,
  onViewModeChange,
  onResetFilters,
  jabatanList,
}) => {
  const isFiltered = searchTerm !== '' || statusFilter !== 'all' || rekomendasiFilter !== 'all' || jabatanFilter !== 'all';

  return (
    <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3 mb-5">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama staf, NIK, atau keterangan ijin..."
            className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-medium text-slate-800 transition-all"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Status Kepegawaian */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-extrabold text-slate-700 transition-all"
          >
            <option value="all">Semua Status (Tetap/Kontrak/Pengganti)</option>
            <option value="Tetap">Status: Tetap</option>
            <option value="Kontrak">Status: Kontrak</option>
            <option value="Pengganti">Status: Pengganti</option>
          </select>

          {/* Rekomendasi HR */}
          <select
            value={rekomendasiFilter}
            onChange={(e) => onRekomendasiFilterChange(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-extrabold text-slate-700 transition-all"
          >
            <option value="all">Semua Rekomendasi HR</option>
            <option value="Dipertahankan">Dipertahankan / Apresiasi</option>
            <option value="Coaching">Coaching / Pembinaan Disiplin</option>
            <option value="Observasi">Tahap Observasi</option>
            <option value="Evaluasi PHK">Rekomendasi Evaluasi / PHK</option>
          </select>

          {/* Jabatan */}
          <select
            value={jabatanFilter}
            onChange={(e) => onJabatanFilterChange(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-extrabold text-slate-700 transition-all"
          >
            <option value="all">Semua Jabatan</option>
            {jabatanList.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-black text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all shadow-2xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}

          {/* Grid vs Table View Mode */}
          <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-100 ml-auto lg:ml-0">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-emerald-700 text-white shadow-2xs font-black' : 'text-slate-600 hover:text-emerald-800'
              }`}
              title="Tampilan Kartu Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-emerald-700 text-white shadow-2xs font-black' : 'text-slate-600 hover:text-emerald-800'
              }`}
              title="Tampilan Tabel Ringkas"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
