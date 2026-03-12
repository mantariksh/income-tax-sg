import { confirm, input } from "@inquirer/prompts";
import { calculateTax, calculateTaxFromChargeableIncome } from "./src/index.js";

async function promptNumber(message: string): Promise<number> {
	const raw = await input({
		message,
		default: "0",
		validate: (value) => {
			const n = Number(value);
			if (Number.isNaN(n) || n < 0)
				return "Please enter a valid non-negative number";
			return true;
		},
	});
	return Number(raw);
}

function formatCurrency(value: number): string {
	return `S$${value.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

async function main() {
	console.log("\n  Singapore Income Tax Calculator (YA2026)\n");

	const simple = await confirm({
		message: "Do you already know your chargeable income?",
		default: false,
	});

	if (simple) {
		const chargeableIncome = await promptNumber(
			"Enter your chargeable income (S$):",
		);
		const tax = calculateTaxFromChargeableIncome(chargeableIncome);
		console.log(`\n  Tax payable: ${formatCurrency(tax)}\n`);
		return;
	}

	const employmentIncome = await promptNumber("Employment income (S$):");
	const employmentExpenses = await promptNumber("Employment expenses (S$):");
	const otherIncome = await promptNumber(
		"Other income (trade, dividends, interest, rent, etc.) (S$):",
	);
	const donations = await promptNumber("Approved donations (S$):");
	const personalReliefs = await promptNumber("Total personal reliefs (S$):");
	const taxRebates = await promptNumber("Total tax rebates (S$):");

	const result = calculateTax({
		employmentIncome,
		employmentExpenses,
		otherIncome,
		donations,
		personalReliefs,
		taxRebates,
	});

	console.log("\n  Results:");
	console.log(
		`    Chargeable income: ${formatCurrency(result.chargeableIncome)}`,
	);
	console.log(`    Gross tax:         ${formatCurrency(result.grossTax)}`);
	console.log(
		`    Net tax payable:   ${formatCurrency(result.netTaxPayable)}\n`,
	);
}

main().catch((error) => {
	if (error instanceof Error && error.name === "ExitPromptError") {
		process.exit(0);
	}
	console.error(error);
	process.exit(1);
});
