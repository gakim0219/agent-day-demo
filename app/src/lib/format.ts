export const formatNumber = new Intl.NumberFormat('ko-KR').format;
export const formatRate = new Intl.NumberFormat('ko-KR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format;
