import type { AssessmentYear, TaxBracket } from "./types.js";

// Brackets represent: [threshold, marginal rate, cumulative tax at threshold]
// Each entry means: income up to this threshold has been taxed, yielding the cumulative tax.
// Income above the last threshold is taxed at the final rate.
// Each bracket: income up to `threshold` is fully taxed (cumulativeTax),
// and income above `threshold` is taxed at `rate` until the next bracket.
const YA2026_BRACKETS: TaxBracket[] = [
	{ threshold: 0, rate: 0, cumulativeTax: 0 },
	{ threshold: 20_000, rate: 0.02, cumulativeTax: 0 },
	{ threshold: 30_000, rate: 0.035, cumulativeTax: 200 },
	{ threshold: 40_000, rate: 0.07, cumulativeTax: 550 },
	{ threshold: 80_000, rate: 0.115, cumulativeTax: 3_350 },
	{ threshold: 120_000, rate: 0.15, cumulativeTax: 7_950 },
	{ threshold: 160_000, rate: 0.18, cumulativeTax: 13_950 },
	{ threshold: 200_000, rate: 0.19, cumulativeTax: 21_150 },
	{ threshold: 240_000, rate: 0.195, cumulativeTax: 28_750 },
	{ threshold: 280_000, rate: 0.2, cumulativeTax: 36_550 },
	{ threshold: 320_000, rate: 0.22, cumulativeTax: 44_550 },
	{ threshold: 500_000, rate: 0.23, cumulativeTax: 84_150 },
	{ threshold: 1_000_000, rate: 0.24, cumulativeTax: 199_150 },
];

const BRACKETS: Record<number, TaxBracket[]> = {
	2026: YA2026_BRACKETS,
};

const PERSONAL_RELIEF_CAP: Record<number, number> = {
	2026: 80_000,
};

const DONATION_MULTIPLIER: Record<number, number> = {
	2026: 2.5,
};

export const MIN_YEAR = 2026;

function closestYear(year: number, keys: number[]): number {
	let best = keys[0];
	if (best === undefined) {
		throw new Error("No assessment years configured");
	}
	for (const k of keys) {
		if (Math.abs(k - year) < Math.abs(best - year)) {
			best = k;
		}
	}
	return best;
}

function resolve<T>(map: Record<number, T>, year: number): T {
	const direct = map[year];
	if (direct !== undefined) return direct;
	return map[closestYear(year, Object.keys(map).map(Number))] as T;
}

export function getBrackets(year: AssessmentYear): TaxBracket[] {
	return resolve(BRACKETS, year);
}

export function getPersonalReliefCap(year: AssessmentYear): number {
	return resolve(PERSONAL_RELIEF_CAP, year);
}

export function getDonationMultiplier(year: AssessmentYear): number {
	return resolve(DONATION_MULTIPLIER, year);
}
