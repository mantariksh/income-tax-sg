import {
	getBrackets,
	getDonationMultiplier,
	getPersonalReliefCap,
	MIN_YEAR,
} from "./rates.js";
import type { AssessmentYear, IncomeParams, TaxResult } from "./types.js";

const DEFAULT_YEAR: AssessmentYear = 2026;

function validateYear(year: AssessmentYear): void {
	if (!Number.isInteger(year) || year < MIN_YEAR) {
		throw new RangeError(
			`Assessment year must be an integer >= ${MIN_YEAR}, got ${year}`,
		);
	}
}

function round2(value: number): number {
	return Math.round(value * 100) / 100;
}

export function calculateTaxFromChargeableIncome(
	chargeableIncome: number,
	year: AssessmentYear = DEFAULT_YEAR,
): number {
	validateYear(year);
	if (chargeableIncome <= 0) return 0;

	const brackets = getBrackets(year);

	// Find the highest bracket where threshold <= income
	for (let i = brackets.length - 1; i >= 0; i--) {
		const bracket = brackets[i];
		if (!bracket) continue;
		if (chargeableIncome >= bracket.threshold) {
			return round2(
				bracket.cumulativeTax +
					(chargeableIncome - bracket.threshold) * bracket.rate,
			);
		}
	}

	return 0;
}

export function calculateTax(
	params: IncomeParams,
	year: AssessmentYear = DEFAULT_YEAR,
): TaxResult {
	validateYear(year);
	const employmentIncome = params.employmentIncome ?? 0;
	const employmentExpenses = params.employmentExpenses ?? 0;
	const otherIncome = params.otherIncome ?? 0;
	const donations = params.donations ?? 0;
	const personalReliefs = params.personalReliefs ?? 0;
	const taxRebates = params.taxRebates ?? 0;

	const netEmploymentIncome = Math.max(
		0,
		employmentIncome - employmentExpenses,
	);
	const totalIncome = netEmploymentIncome + otherIncome;
	const donationDeduction = donations * getDonationMultiplier(year);
	const assessableIncome = Math.max(0, totalIncome - donationDeduction);

	const reliefCap = getPersonalReliefCap(year);
	const cappedReliefs = Math.min(personalReliefs, reliefCap);
	const chargeableIncome = Math.max(0, assessableIncome - cappedReliefs);

	const grossTax = calculateTaxFromChargeableIncome(chargeableIncome, year);
	const netTaxPayable = round2(Math.max(0, grossTax - taxRebates));

	return {
		chargeableIncome,
		grossTax,
		netTaxPayable,
	};
}
