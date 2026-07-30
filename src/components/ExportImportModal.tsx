import React, { useState, useRef } from 'react';
import { Staff } from '../types';
import { X, Download, Upload, FileSpreadsheet, Check, AlertCircle } from 'lucide-react';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: Staff[];
  onImportStaffList: (importedStaff: Staff[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  staffList,
  onImportStaffList,
}) => {
  if (!isOpen) return null;

  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportToJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(staffList, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SDM_CV_Izzati_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportToCsv = () => {
    const headers = [
      'No',
      'Nama',
      'NIK',
      'Status Kepegawaian',
      'Jabatan',
      'Jaga Mingguan',
      'Jaga Bulanan',
      'Jatah Cuti',
      'Sisa Cuti',
      'Jumlah Ijin',
      'Keterangan Ijin',
      'Jumlah Keterlambatan',
      'Teguran Lisan',
      'Jumlah SP',
      'Prestasi',
      'Catatan Coaching',
    ];

    const rows = staffList.map((s) => [
      s.no,
      `"${s.nama.replace(/"/g, '""')}"`,
      `"${s.nik}"`,
      `"${s.record.statusStaff}"`,
      `"${s.record.jabatan}"`,
      s.record.jagaMingguan,
      s.record.jagaBulanan,
      s.record.jatahCuti,
      s.record.sisaCuti,
      s.record.jumlahIjin,
      `"${(s.record.keteranganIjin || '').replace(/"/g, '""')}"`,
      s.record.jumlahKeterlambatan,
      s.record.teguranLisan,
      s.record.spCount,
      `"${(s.record.prestasi || []).join('; ').replace(/"/g, '""')}"`,
      `"${(s.record.catatanCoaching || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekap_SDM_CV_Izzati_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].nama) {
          onImportStaffList(parsed);
          setMessage({ type: 'success', text: `Berhasil mengimpor ${parsed.length} data staf.` });
        } else {
          setMessage({ type: 'error', text: 'Format file JSON tidak sesuai struktur data staf.' });
        }
      } catch (err) {
        setMessage({ type: 'error', text: 'Gagal membaca file. Pastikan format valid JSON.' });
      }
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    try {
      const parsed = JSON.parse(importText);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].nama) {
        onImportStaffList(parsed);
        setMessage({ type: 'success', text: `Berhasil mengimpor ${parsed.length} data staf.` });
        setImportText('');
      } else {
        setMessage({ type: 'error', text: 'Format teks JSON tidak sesuai.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Teks JSON tidak dapat diparse. Periksa kembali struktur teks.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold">Export & Import Data SDM CV. Izzati</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm">
          
          {/* Notification Message */}
          {message && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {message.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              {message.text}
            </div>
          )}

          {/* Export Options */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
              1. Unduh / Export Rekap Data Staf
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={exportToCsv}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-xl transition-colors"
              >
                <Download className="w-4 h-4 text-emerald-700" />
                Download Excel / CSV
              </button>

              <button
                type="button"
                onClick={exportToJson}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors"
              >
                <Download className="w-4 h-4 text-slate-700" />
                Backup File JSON
              </button>
            </div>
          </div>

          {/* Import Options */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
              2. Impor Data Staf Dari File / Teks
            </h3>

            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 hover:bg-black text-white font-bold rounded-xl transition-colors shadow-xs"
              >
                <Upload className="w-4 h-4 text-emerald-400" />
                Pilih File JSON Untuk Diimpor
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Atau Tempel (Paste) Struktur Teks Data JSON:
              </label>
              <textarea
                rows={3}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="[ { &quot;no&quot;: 1, &quot;nama&quot;: &quot;...&quot;, ... } ]"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                disabled={!importText.trim()}
                className="mt-2 w-full py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-colors"
              >
                Proses Impor Teks
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Tutup
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
