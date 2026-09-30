const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadCalculator() {
  const context = { window: {} };
  context.window = context;
  vm.createContext(context);
  const root = path.join(__dirname, "..", "js");
  for (const file of ["rates.js", "rental-properties.js", "calculator.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);
  }
  return context;
}

const YEAR = "2024-25";

test("calculateEstimate salary-only at representative incomes", () => {
  const { calculateEstimate } = loadCalculator();

  const at50k = calculateEstimate({ taxYear: YEAR, salary: 50000 });
  assert.equal(at50k.taxableIncome, 50000);
  assert.equal(at50k.incomeTax, 5788);
  assert.equal(at50k.medicareLevy, 1000);

  const at120k = calculateEstimate({ taxYear: YEAR, salary: 120000 });
  assert.equal(at120k.taxableIncome, 120000);
  assert.equal(at120k.incomeTax, 26788);
  assert.equal(at120k.medicareLevy, 2400);

  const at180k = calculateEstimate({ taxYear: YEAR, salary: 180000 });
  assert.equal(at180k.taxableIncome, 180000);
  assert.equal(at180k.incomeTax, 47938);
  assert.equal(at180k.medicareLevy, 3600);
});

test("calculateMedicareLevy shade-in between thresholds", () => {
  const ctx = loadCalculator();
  const config = ctx.TAX_YEARS[YEAR].medicareLevy;

  assert.equal(ctx.calculateMedicareLevy(20000, config, false), 0);
  assert.equal(ctx.calculateMedicareLevy(30000, config, false), 278);
  assert.equal(ctx.calculateMedicareLevy(50000, config, false), 1000);
});

test("calculateMls single tier rates", () => {
  const ctx = loadCalculator();
  const mls = ctx.TAX_YEARS[YEAR].mls;

  let result = ctx.calculateMls(90000, mls, "single", 0);
  assert.equal(result.rate, 0);
  assert.equal(result.amount, 0);

  result = ctx.calculateMls(100000, mls, "single", 0);
  assert.equal(result.rate, 0.01);
  assert.equal(result.amount, 1000);

  result = ctx.calculateMls(160000, mls, "single", 0);
  assert.equal(result.rate, 0.015);
  assert.equal(result.amount, 2400);
});

test("calculateMls family tier with dependents", () => {
  const ctx = loadCalculator();
  const mls = ctx.TAX_YEARS[YEAR].mls;

  let result = ctx.calculateMls(195000, mls, "family", 2);
  assert.equal(result.rate, 0);
  assert.equal(result.amount, 0);

  result = ctx.calculateMls(210000, mls, "family", 2);
  assert.equal(result.rate, 0.01);
  assert.equal(result.amount, 2100);
});

test("aggregateRentals sums properties", () => {
  const { aggregateRentals } = loadCalculator();
  const totals = aggregateRentals([
    { grossRent: 20000, interest: 8000, depreciation: 2000 },
    { grossRent: 15000, repairs: 4000, depreciation: 1000 },
  ]);

  assert.equal(totals.gross, 35000);
  assert.equal(totals.expenses, 12000);
  assert.equal(totals.depreciation, 3000);
  assert.equal(totals.net, 20000);
  assert.equal(totals.count, 2);
});

test("calculateEstimate applies MLS when no hospital cover", () => {
  const { calculateEstimate } = loadCalculator();
  const result = calculateEstimate({
    taxYear: YEAR,
    salary: 100000,
    hasHospitalCover: false,
  });
  assert.equal(result.mlsRate, 0.01);
  assert.equal(result.medicareLevySurcharge, 1000);
});
