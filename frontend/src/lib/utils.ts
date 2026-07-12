// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { GoalStatus, ProgressStatus, UomType, CheckinPeriod } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value}`;
}

export function formatScore(score: number | null | undefined): string {
  if (score == null) return 'N/A';
  return `${(score * 100).toFixed(1)}%`;
}

export function getScoreColor(score: number | null | undefined): string {
  if (score == null) return 'text-gray-400';
  if (score >= 1.0) return 'text-green-600';
  if (score >= 0.75) return 'text-blue-600';
  if (score >= 0.5) return 'text-yellow-600';
  return 'text-red-600';
}

export function getScoreBg(score: number | null | undefined): string {
  if (score == null) return 'bg-gray-100';
  if (score >= 1.0) return 'bg-green-50 border-green-200';
  if (score >= 0.75) return 'bg-blue-50 border-blue-200';
  if (score >= 0.5) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
}

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REWORK_REQUESTED: 'Rework Requested',
  LOCKED: 'Locked',
};

export const GOAL_STATUS_COLORS: Record<GoalStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  SUBMITTED: 'bg-blue-100 text-blue-700',
  APPROVED: 'bg-green-100 text-green-700',
  REWORK_REQUESTED: 'bg-orange-100 text-orange-700',
  LOCKED: 'bg-purple-100 text-purple-700',
};

export const PROGRESS_COLORS: Record<ProgressStatus, string> = {
  NOT_STARTED: 'bg-gray-100 text-gray-600',
  ON_TRACK: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  AT_RISK: 'bg-red-100 text-red-700',
};

export const UOM_LABELS: Record<UomType, string> = {
  MIN: 'Numeric (Higher is better)',
  MAX: 'Numeric (Lower is better)',
  TIMELINE: 'Timeline / Date',
  ZERO: 'Zero-based (0 = Success)',
};

export const UOM_SHORT: Record<UomType, string> = {
  MIN: '↑ Min',
  MAX: '↓ Max',
  TIMELINE: '📅 Timeline',
  ZERO: '0️⃣ Zero',
};

export const PERIOD_LABELS: Record<CheckinPeriod, string> = {
  GOAL_SETTING: 'Goal Setting',
  Q1: 'Q1 (Jul)',
  Q2: 'Q2 (Oct)',
  Q3: 'Q3 (Jan)',
  Q4_ANNUAL: 'Q4 / Annual',
};

export function downloadCsv(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map((row) => headers.map((h) => JSON.stringify(row[h] ?? '')).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}