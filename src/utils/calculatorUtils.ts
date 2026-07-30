import { TrackRecord } from '../types';

export interface IncentivePenaltyResult {
  baseIncentive: number;
  lateDeduction: number;
  permitDeduction: number;
  spDeduction: number;
  teguranDeduction: number;
  prestasiBonus: number;
  netAmount: number;
  breakdown: string[];
  statusColor: 'green' | 'amber' | 'rose';
}

export function calculateIncentivePenalty(record: TrackRecord): IncentivePenaltyResult {
  const baseIncentive = 300000; // Rp 300.000 Tunjangan Kedisiplinan Dasar
  const lateDeduction = (record.jumlahKeterlambatan || 0) * 25000; // Rp 25.000 / Keterlambatan
  
  // Ijin berbayar 1x gratis, sisanya dipotong Rp 50.000
  const permitDeduction = (record.jumlahIjin || 0) > 1 ? ((record.jumlahIjin || 0) - 1) * 50000 : 0;

  // SP Deduction
  let spDeduction = 0;
  if ((record.spCount || 0) === 1) spDeduction = 150000;
  else if ((record.spCount || 0) === 2) spDeduction = 300000;
  else if ((record.spCount || 0) >= 3) spDeduction = 600000;

  // Teguran Lisan
  const teguranDeduction = (record.teguranLisan || 0) * 50000;

  // Prestasi Bonus
  const prestasiBonus = (record.prestasi?.length || 0) * 150000;

  const totalDeduction = lateDeduction + permitDeduction + spDeduction + teguranDeduction;
  const netAmount = baseIncentive - totalDeduction + prestasiBonus;

  const breakdown: string[] = [];
  breakdown.push(`+ Rp 300.000 (Tunjangan Disiplin)`);
  if (lateDeduction > 0) breakdown.push(`- Rp ${lateDeduction.toLocaleString('id-ID')} (${record.jumlahKeterlambatan}x Terlambat)`);
  if (permitDeduction > 0) breakdown.push(`- Rp ${permitDeduction.toLocaleString('id-ID')} (${record.jumlahIjin}x Ijin)`);
  if (spDeduction > 0) breakdown.push(`- Rp ${spDeduction.toLocaleString('id-ID')} (Sanksi SP ${record.spCount})`);
  if (teguranDeduction > 0) breakdown.push(`- Rp ${teguranDeduction.toLocaleString('id-ID')} (${record.teguranLisan}x Teguran)`);
  if (prestasiBonus > 0) breakdown.push(`+ Rp ${prestasiBonus.toLocaleString('id-ID')} (${record.prestasi?.length}x Prestasi)`);

  let statusColor: 'green' | 'amber' | 'rose' = 'green';
  if (netAmount < 0) statusColor = 'rose';
  else if (netAmount < 200000) statusColor = 'amber';

  return {
    baseIncentive,
    lateDeduction,
    permitDeduction,
    spDeduction,
    teguranDeduction,
    prestasiBonus,
    netAmount,
    breakdown,
    statusColor,
  };
}

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(absAmount);

  return isNegative ? `-${formatted}` : formatted;
}
