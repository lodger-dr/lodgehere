/**
 * Haversine distance calculation in miles between two coordinates
 */
export function calculateDistanceMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10;
}

/**
 * Format distance for UI display
 */
export function formatDistance(miles: number): string {
  if (miles < 0.1) return 'On campus doorstep';
  return `${miles.toFixed(1)} mi from campus`;
}

/**
 * Format Nigerian Naira price
 */
export function formatPrice(amount: number, period: string = 'per_year'): string {
  const formattedAmount = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format(amount);

  const periodLabels: Record<string, string> = {
    per_year: '/yr',
    per_semester: '/sem',
    per_month: '/mo'
  };

  return `${formattedAmount} ${periodLabels[period] || '/yr'}`;
}
