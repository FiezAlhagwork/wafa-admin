/**
 * Packages and prices from the backend's public endpoint, the same the merchant app shows. Called from the server
 * only, kept for 5 minutes. Types are written here by hand: the website takes nothing from lib/api.
 */

export type Duration = 1 | 3 | 12;

export type PackagePrice = {
  duration_months: Duration;
  /** Decimal strings ("10.00"): shown as they are, never computed with. */
  price_usd: string;
  /** At today's exchange rate, for display only. */
  amount_syp: string;
};

export type PricingPackage = {
  id: number;
  name: string;
  cards_limit: number;
  weekly_campaigns_limit: number;
  /** Sorted by duration. */
  prices: PackagePrice[];
};

export type Pricing = {
  trial_days: number;
  exchange_rate_syp: string;
  /** Active packages only, in the admin's order. */
  packages: PricingPackage[];
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

/** The prices, or null when they can't be loaded: the section then shows a way to ask instead. */
export async function getPricing(): Promise<Pricing | null> {
  if (!apiUrl) return null;
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/pricing`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
      // A backend that doesn't answer must not hold the page (or the build) up
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: Pricing };
    return body.data && Array.isArray(body.data.packages) ? body.data : null;
  } catch {
    return null;
  }
}

// Amounts are formatted as text only, so no amount is ever parsed to a number.
const withGrouping = (amount: string) =>
  amount.replace(/^(\d+)/, (integer) => integer.replace(/\B(?=(\d{3})+(?!\d))/g, ","));

/** US dollars, without ".00" on whole amounts: "10.00" → "$10", "1200.50" → "$1,200.50". */
export const formatUsd = (amount: string) => `$${withGrouping(amount.replace(/\.0+$/, ""))}`;

/** Syrian pounds without the decimals, which mean nothing in pounds: "130000.00" → "130,000". */
export const formatSyp = (amount: string) => withGrouping(amount.replace(/\.\d+$/, ""));
