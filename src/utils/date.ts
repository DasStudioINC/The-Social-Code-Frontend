// Spring Boot serializes LocalDate as [YYYY, M, D] array
export type LoanDate = string | number[] | null;

export const formatLoanDate = (v: LoanDate): string => {
  if (!v) return '-';
  const d = Array.isArray(v)
    ? new Date(Date.UTC(v[0] as number, (v[1] as number) - 1, v[2] as number))
    : new Date(v as string);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString();
};

export const toDate = (v: string | number[]): Date => {
  return Array.isArray(v)
    ? new Date(Date.UTC(v[0] as number, (v[1] as number) - 1, v[2] as number))
    : new Date((v as string) + 'T00:00:00Z');
};

export const addDays = (v: string | number[], days: number): Date => {
  const d = toDate(v);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
};

export const diffInDays = (before: string | number[], after: string | number[]): number => {
  return Math.round((toDate(after).getTime() - toDate(before).getTime()) / 86400000);
};