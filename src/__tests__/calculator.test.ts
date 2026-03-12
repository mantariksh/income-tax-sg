import { describe, expect, it } from "vitest";
import {
	calculateTax,
	calculateTaxFromChargeableIncome,
} from "../calculator.js";

describe("calculateTaxFromChargeableIncome", () => {
	it("returns 0 for income of 0", () => {
		expect(calculateTaxFromChargeableIncome(0)).toBe(0);
	});

	it("returns 0 for negative income", () => {
		expect(calculateTaxFromChargeableIncome(-5000)).toBe(0);
	});

	it("returns 0 for income within the first $20,000", () => {
		expect(calculateTaxFromChargeableIncome(20_000)).toBe(0);
		expect(calculateTaxFromChargeableIncome(15_000)).toBe(0);
	});

	it("calculates tax at 2% for $20,001–$30,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(25_000)).toBe(100);
		expect(calculateTaxFromChargeableIncome(30_000)).toBe(200);
	});

	it("calculates tax at 3.5% for $30,001–$40,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(35_000)).toBe(200 + 175);
		expect(calculateTaxFromChargeableIncome(40_000)).toBe(550);
	});

	it("calculates tax at 7% for $40,001–$80,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(60_000)).toBe(550 + 1_400);
		expect(calculateTaxFromChargeableIncome(80_000)).toBe(3_350);
	});

	it("calculates tax at 11.5% for $80,001–$120,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(100_000)).toBe(3_350 + 2_300);
		expect(calculateTaxFromChargeableIncome(120_000)).toBe(7_950);
	});

	it("calculates tax at 15% for $120,001–$160,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(160_000)).toBe(13_950);
	});

	it("calculates tax at 18% for $160,001–$200,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(200_000)).toBe(21_150);
	});

	it("calculates tax at 19% for $200,001–$240,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(240_000)).toBe(28_750);
	});

	it("calculates tax at 19.5% for $240,001–$280,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(280_000)).toBe(36_550);
	});

	it("calculates tax at 20% for $280,001–$320,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(320_000)).toBe(44_550);
	});

	it("calculates tax at 22% for $320,001–$500,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(400_000)).toBe(44_550 + 17_600);
		expect(calculateTaxFromChargeableIncome(500_000)).toBe(84_150);
	});

	it("calculates tax at 23% for $500,001–$1,000,000 bracket", () => {
		expect(calculateTaxFromChargeableIncome(750_000)).toBe(84_150 + 57_500);
		expect(calculateTaxFromChargeableIncome(1_000_000)).toBe(199_150);
	});

	it("calculates tax at 24% for income above $1,000,000", () => {
		expect(calculateTaxFromChargeableIncome(1_500_000)).toBe(199_150 + 120_000);
		expect(calculateTaxFromChargeableIncome(2_000_000)).toBe(199_150 + 240_000);
	});

	it("throws for assessment year below 2026", () => {
		expect(() => calculateTaxFromChargeableIncome(80_000, 2025)).toThrow(
			RangeError,
		);
	});

	it("throws for non-integer assessment year", () => {
		expect(() => calculateTaxFromChargeableIncome(80_000, 2026.5)).toThrow(
			RangeError,
		);
	});

	it("accepts assessment year 2026", () => {
		expect(calculateTaxFromChargeableIncome(80_000, 2026)).toBe(3_350);
	});
});

describe("calculateTax", () => {
	it("calculates tax from employment income only", () => {
		const result = calculateTax({ employmentIncome: 80_000 });
		expect(result.chargeableIncome).toBe(80_000);
		expect(result.grossTax).toBe(3_350);
		expect(result.netTaxPayable).toBe(3_350);
	});

	it("deducts employment expenses from employment income", () => {
		const result = calculateTax({
			employmentIncome: 80_000,
			employmentExpenses: 10_000,
		});
		expect(result.chargeableIncome).toBe(70_000);
		expect(result.grossTax).toBe(550 + 30_000 * 0.07);
	});

	it("includes other income", () => {
		const result = calculateTax({
			employmentIncome: 60_000,
			otherIncome: 20_000,
		});
		expect(result.chargeableIncome).toBe(80_000);
		expect(result.grossTax).toBe(3_350);
	});

	it("applies 2.5x donation deduction", () => {
		const result = calculateTax({
			employmentIncome: 80_000,
			donations: 4_000,
		});
		// Donation deduction: 4000 * 2.5 = 10,000
		// Chargeable: 80,000 - 10,000 = 70,000
		expect(result.chargeableIncome).toBe(70_000);
	});

	it("caps personal reliefs at $80,000", () => {
		const result = calculateTax({
			employmentIncome: 200_000,
			personalReliefs: 100_000,
		});
		// Reliefs capped at 80,000
		// Chargeable: 200,000 - 80,000 = 120,000
		expect(result.chargeableIncome).toBe(120_000);
		expect(result.grossTax).toBe(7_950);
	});

	it("applies tax rebates to gross tax", () => {
		const result = calculateTax({
			employmentIncome: 80_000,
			taxRebates: 1_000,
		});
		expect(result.grossTax).toBe(3_350);
		expect(result.netTaxPayable).toBe(2_350);
	});

	it("does not allow net tax payable to go below 0", () => {
		const result = calculateTax({
			employmentIncome: 25_000,
			taxRebates: 500,
		});
		expect(result.grossTax).toBe(100);
		expect(result.netTaxPayable).toBe(0);
	});

	it("does not allow employment expenses to create negative employment income", () => {
		const result = calculateTax({
			employmentIncome: 5_000,
			employmentExpenses: 10_000,
		});
		expect(result.chargeableIncome).toBe(0);
		expect(result.grossTax).toBe(0);
	});

	it("defaults all params to 0", () => {
		const result = calculateTax({});
		expect(result.chargeableIncome).toBe(0);
		expect(result.grossTax).toBe(0);
		expect(result.netTaxPayable).toBe(0);
	});

	it("throws for assessment year below 2026", () => {
		expect(() => calculateTax({ employmentIncome: 80_000 }, 2025)).toThrow(
			RangeError,
		);
	});

	it("handles a realistic scenario with multiple params", () => {
		const result = calculateTax({
			employmentIncome: 150_000,
			employmentExpenses: 2_000,
			otherIncome: 5_000,
			donations: 1_000,
			personalReliefs: 20_000,
			taxRebates: 200,
		});
		// Net employment: 148,000
		// Total income: 153,000
		// Donation deduction: 2,500
		// Assessable: 150,500
		// Reliefs: 20,000
		// Chargeable: 130,500
		const expectedGross = 7_950 + 10_500 * 0.15;
		expect(result.chargeableIncome).toBe(130_500);
		expect(result.grossTax).toBe(expectedGross);
		expect(result.netTaxPayable).toBe(expectedGross - 200);
	});
});
