/** Official plan from the product config. USD. Online payment is not available. */
export const PRICING = {
  monthly: 24.99,
  annualMonthly: 19.99,
  annualYearly: 239.88,
  savingsPercent: 20,
  seatMonthly: 7,
  trialUrl: 'https://app.vizorabi.com/register',
} as const;

export function usd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
