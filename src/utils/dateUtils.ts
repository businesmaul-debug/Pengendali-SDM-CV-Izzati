import { StaffStatus, YearlyStatus, MultiClinicSchedule } from '../types';

/**
 * Returns formatted current date in Indonesian
 */
export function getFormattedCurrentDate(): {
  fullDate: string;
  dayName: string;
  monthName: string;
  year: number;
} {
  const now = new Date();
  
  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayName = dayNames[now.getDay()];
  const dateNum = now.getDate();
  const monthName = monthNames[now.getMonth()];
  const year = now.getFullYear();

  return {
    fullDate: `${dayName}, ${dateNum} ${monthName} ${year}`,
    dayName,
    monthName,
    year,
  };
}

/**
 * Calculates tenure / masa kerja from a join date string (YYYY-MM-DD)
 */
export function calculateTenure(tanggalBergabung?: string): {
  years: number;
  months: number;
  formattedText: string;
  shortText: string;
} {
  if (!tanggalBergabung) {
    return { years: 0, months: 0, formattedText: 'Belum Diatur', shortText: '-' };
  }

  const joinDate = new Date(tanggalBergabung);
  if (isNaN(joinDate.getTime())) {
    return { years: 0, months: 0, formattedText: 'Tanggal Tidak Valid', shortText: '-' };
  }

  const now = new Date();
  let years = now.getFullYear() - joinDate.getFullYear();
  let months = now.getMonth() - joinDate.getMonth();

  if (now.getDate() < joinDate.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) {
    return { years: 0, months: 0, formattedText: 'Baru Bergabung', shortText: '< 1 Bln' };
  }

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} Tahun`);
  if (months > 0 || years === 0) parts.push(`${months} Bulan`);

  const formattedText = parts.join(' ');
  const shortText = years > 0 ? `${years} Thn ${months} Bln` : `${months} Bln`;

  return { years, months, formattedText, shortText };
}

/**
 * Formats YYYY-MM-DD to Indonesian short format e.g. "15 Jan 2022"
 */
export function formatIndonesianDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const monthNamesShort = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  return `${d.getDate()} ${monthNamesShort[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Generates default status history for staff (current year & past 2 years)
 */
export function getDefaultStatusHistory(
  currentStatus: StaffStatus,
  joinDateStr?: string,
  currentYear: number = 2026
): YearlyStatus[] {
  const history: YearlyStatus[] = [];
  const joinYear = joinDateStr ? new Date(joinDateStr).getFullYear() : currentYear - 2;

  // Past 2 years and current year
  const startYear = Math.max(2022, Math.min(joinYear, currentYear - 2));

  for (let yr = startYear; yr <= currentYear; yr++) {
    if (yr === currentYear) {
      history.push({
        tahun: yr,
        status: currentStatus,
        catatan: `Status Aktif Tahun Berjalan (${yr})`,
      });
    } else if (yr === currentYear - 1) {
      const pastStatus = currentStatus === 'Tetap' ? 'Kontrak' : currentStatus;
      history.push({
        tahun: yr,
        status: pastStatus,
        catatan: `Evaluasi Kinerja Tahun ${yr}`,
      });
    } else {
      history.push({
        tahun: yr,
        status: 'Kontrak',
        catatan: `Status Awal Kontrak Kerja Tahun ${yr}`,
      });
    }
  }

  return history;
}

/**
 * Generates default multi-clinic schedule based on weekly shifts & position
 */
export function getDefaultMultiClinicSchedule(
  jagaMingguan: number,
  jabatan: string,
  staffNo: number
): MultiClinicSchedule {
  const totalShifts = jagaMingguan || 4;

  // Distribute shifts across 3 clinics
  let izzatiFreq = Math.ceil(totalShifts * 0.5);
  let dentalcareFreq = Math.floor(totalShifts * 0.3);
  let dentistheticFreq = totalShifts - izzatiFreq - dentalcareFreq;

  if (dentistheticFreq <= 0) dentistheticFreq = 1;

  // Specific days allocation
  const isDoctor = jabatan.toLowerCase().includes('dokter') || jabatan.toLowerCase().includes('drg');

  return {
    klinikIzzati: {
      frekuensiMingguan: izzatiFreq,
      jadwalHari: isDoctor 
        ? `Senin, Rabu, Jumat (08:00 - 15:00)` 
        : `Senin s/d Kamis (07:00 - 14:00)`,
      catatan: 'Klinik Utama',
    },
    dentalcareSolution: {
      frekuensiMingguan: dentalcareFreq,
      jadwalHari: isDoctor
        ? `Selasa & Kamis (15:00 - 21:00)`
        : `Selasa & Jumat (14:00 - 21:00)`,
      catatan: 'Cabang Dentalcare Solution',
    },
    dentisthetic: {
      frekuensiMingguan: dentistheticFreq,
      jadwalHari: `Sabtu (${isDoctor ? '09:00 - 17:00' : '08:00 - 16:00'})`,
      catatan: 'Cabang Dentisthetic',
    },
  };
}

export interface ContractAlertResult {
  isAlert: boolean;
  daysRemaining: number;
  formattedEndDate: string;
  badgeText: string;
  alertType: 'danger' | 'warning' | 'normal';
}

/**
 * Calculates contract alert status (warning if contract ends within 30 days)
 */
export function getContractAlertStatus(
  statusStaff: StaffStatus,
  tanggalBergabung?: string,
  tanggalAkhirKontrak?: string,
  staffNo: number = 0
): ContractAlertResult {
  if (statusStaff !== 'Kontrak') {
    return {
      isAlert: false,
      daysRemaining: 999,
      formattedEndDate: '-',
      badgeText: '',
      alertType: 'normal',
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let endDate: Date;

  if (tanggalAkhirKontrak) {
    endDate = new Date(tanggalAkhirKontrak);
  } else if (tanggalBergabung) {
    const endYear = 2026;
    // Map contract end dates in August/September 2026 to guarantee demo visibility within 30 days
    const monthOffsets = [7, 7, 8, 7, 8]; // August & Sept 2026
    const endMonth = monthOffsets[staffNo % monthOffsets.length];
    const endDay = 1 + ((staffNo * 5) % 28);
    endDate = new Date(endYear, endMonth, endDay);
  } else {
    endDate = new Date(2026, 7, 20); // 20 Aug 2026 (~22 days from 29 July)
  }

  if (isNaN(endDate.getTime())) {
    return {
      isAlert: false,
      daysRemaining: 999,
      formattedEndDate: '-',
      badgeText: '',
      alertType: 'normal',
    };
  }

  const diffTime = endDate.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const formattedEndDate = formatIndonesianDate(endDate.toISOString().split('T')[0]);

  if (daysRemaining < 0) {
    return {
      isAlert: true,
      daysRemaining,
      formattedEndDate,
      badgeText: `🚨 Kontrak Kadaluarsa (${Math.abs(daysRemaining)} hr lalu)`,
      alertType: 'danger',
    };
  }

  if (daysRemaining <= 30) {
    if (daysRemaining <= 7) {
      return {
        isAlert: true,
        daysRemaining,
        formattedEndDate,
        badgeText: `🚨 Kontrak Sisa ${daysRemaining} Hari (${formattedEndDate})`,
        alertType: 'danger',
      };
    }
    return {
      isAlert: true,
      daysRemaining,
      formattedEndDate,
      badgeText: `⏳ Kontrak Sisa ${daysRemaining} Hari (${formattedEndDate})`,
      alertType: 'warning',
    };
  }

  return {
    isAlert: false,
    daysRemaining,
    formattedEndDate,
    badgeText: `Kontrak s/d ${formattedEndDate}`,
    alertType: 'normal',
  };
}

export interface LeaveAlertResult {
  isAlert: boolean;
  sisaCuti: number;
  badgeText: string;
  alertType: 'danger' | 'warning' | 'normal';
}

/**
 * Calculates leave threshold alert status (warning if remaining leave < 2 days)
 */
export function getLeaveAlertStatus(sisaCuti: number): LeaveAlertResult {
  if (sisaCuti < 0) {
    return {
      isAlert: true,
      sisaCuti,
      badgeText: `⚠️ Defisit Cuti (${sisaCuti} Hari)`,
      alertType: 'danger',
    };
  }

  if (sisaCuti === 0) {
    return {
      isAlert: true,
      sisaCuti,
      badgeText: `⚠️ Sisa Cuti Habis (0 Hari)`,
      alertType: 'danger',
    };
  }

  if (sisaCuti === 1) {
    return {
      isAlert: true,
      sisaCuti,
      badgeText: `⚠️ Sisa Cuti Kritis (1 Hari)`,
      alertType: 'warning',
    };
  }

  return {
    isAlert: false,
    sisaCuti,
    badgeText: `Sisa Cuti: ${sisaCuti} Hari`,
    alertType: 'normal',
  };
}

