export interface TaxBracket {
	threshold: number;
	rate: number;
	cumulativeTax: number;
}

export interface TaxResult {
	chargeableIncome: number;
	grossTax: number;
	netTaxPayable: number;
}

export interface IncomeParams {
	employmentIncome?: number;
	employmentExpenses?: number;
	otherIncome?: number;
	donations?: number;
	personalReliefs?: number;
	taxRebates?: number;
}

export type AssessmentYear = number;
