/**
 * Tests for the debt simplification algorithm.
 * Run with: node tests/debtSimplifier.test.js
 * (Plain Node assertions used so this has zero extra dependencies —
 * swap for Jest later if the project adopts a test runner.)
 */
const assert = require("assert");
const { simplifyDebts, computeNetBalances } = require("../algorithms/debtSimplifier");

function approxEqual(a, b, eps = 0.01) {
  return Math.abs(a - b) < eps;
}

function sumPaidByEachDebtor(transactions) {
  const totals = {};
  for (const t of transactions) {
    totals[t.from] = (totals[t.from] || 0) + t.amount;
  }
  return totals;
}

function sumReceivedByEachCreditor(transactions) {
  const totals = {};
  for (const t of transactions) {
    totals[t.to] = (totals[t.to] || 0) + t.amount;
  }
  return totals;
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`❌ ${name}`);
    console.log(`   ${err.message}`);
    failed++;
  }
}

// ---------------------------------------------------------------------
test("simple chain A->B->C nets down to one transaction A->C", () => {
  // A owes B 100, B owes C 100 => B's balance nets to zero, A should just pay C
  const debts = [
    { from: "A", to: "B", amount: 100 },
    { from: "B", to: "C", amount: 100 },
  ];
  const result = simplifyDebts(debts);
  assert.strictEqual(result.simplifiedTransactionCount, 1);
  assert.strictEqual(result.transactions[0].from, "A");
  assert.strictEqual(result.transactions[0].to, "C");
  assert.ok(approxEqual(result.transactions[0].amount, 100));
});

// ---------------------------------------------------------------------
test("mutual debt between two people nets to a single smaller payment", () => {
  // A owes B 100, B owes A 40 => net: A owes B 60
  const debts = [
    { from: "A", to: "B", amount: 100 },
    { from: "B", to: "A", amount: 40 },
  ];
  const result = simplifyDebts(debts);
  assert.strictEqual(result.simplifiedTransactionCount, 1);
  assert.strictEqual(result.transactions[0].from, "A");
  assert.strictEqual(result.transactions[0].to, "B");
  assert.ok(approxEqual(result.transactions[0].amount, 60));
});

// ---------------------------------------------------------------------
test("the 5-person example from the product mockup: 7 raw debts -> fewer transactions", () => {
  // Mirrors the Aanya/Rohan/Priya/Karan/Saanvi example shown in the dashboard mockup
  const debts = [
    { from: "Saanvi", to: "Aanya", amount: 240 },
    { from: "Priya", to: "Aanya", amount: 150 },
    { from: "Karan", to: "Rohan", amount: 300 },
    { from: "Karan", to: "Priya", amount: 90 },
    { from: "Aanya", to: "Priya", amount: 60 },
    { from: "Rohan", to: "Karan", amount: 120 },
    { from: "Aanya", to: "Rohan", amount: 50 },
  ];
  const result = simplifyDebts(debts);

  // The key product claim: simplified count must be <= raw unique pairs
  assert.ok(
    result.simplifiedTransactionCount <= result.rawTransactionCount,
    `Expected simplified (${result.simplifiedTransactionCount}) <= raw (${result.rawTransactionCount})`
  );

  // Hard upper bound: minimum transactions to settle n people is always <= n - 1
  const peopleInvolved = new Set();
  debts.forEach((d) => {
    peopleInvolved.add(d.from);
    peopleInvolved.add(d.to);
  });
  assert.ok(
    result.simplifiedTransactionCount <= peopleInvolved.size - 1,
    `Simplified transactions (${result.simplifiedTransactionCount}) should never exceed n-1 (${peopleInvolved.size - 1})`
  );
});

// ---------------------------------------------------------------------
test("conservation of money: total paid equals total received, equals sum of all net creditor balances", () => {
  const debts = [
    { from: "A", to: "B", amount: 50 },
    { from: "B", to: "C", amount: 30 },
    { from: "C", to: "D", amount: 80 },
    { from: "D", to: "A", amount: 20 },
    { from: "A", to: "C", amount: 15 },
  ];
  const result = simplifyDebts(debts);

  const totalPaid = result.transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalReceived = totalPaid; // by construction, every transaction's amount is both paid and received

  const balances = computeNetBalances(debts);
  const totalPositiveBalance = [...balances.values()]
    .filter((b) => b > 0)
    .reduce((sum, b) => sum + b, 0);

  assert.ok(approxEqual(totalPaid, totalPositiveBalance), "Total settled must equal total net amount owed");
});

// ---------------------------------------------------------------------
test("everyone already settled (all debts cancel out) produces zero transactions", () => {
  const debts = [
    { from: "A", to: "B", amount: 100 },
    { from: "B", to: "A", amount: 100 },
  ];
  const result = simplifyDebts(debts);
  assert.strictEqual(result.simplifiedTransactionCount, 0);
});

// ---------------------------------------------------------------------
test("no one ends up paying more than they actually owed in net terms", () => {
  const debts = [
    { from: "A", to: "B", amount: 200 },
    { from: "C", to: "B", amount: 150 },
    { from: "C", to: "D", amount: 50 },
    { from: "A", to: "D", amount: 30 },
  ];
  const result = simplifyDebts(debts);
  const balances = computeNetBalances(debts);
  const paidTotals = sumPaidByEachDebtor(result.transactions);

  for (const [person, totalPaid] of Object.entries(paidTotals)) {
    const expectedDebt = -balances.get(person); // balances are negative for debtors
    assert.ok(
      approxEqual(totalPaid, expectedDebt),
      `${person} paid ${totalPaid} but net debt was ${expectedDebt}`
    );
  }
});

// ---------------------------------------------------------------------
test("single isolated debt between two people stays as one transaction", () => {
  const debts = [{ from: "X", to: "Y", amount: 75 }];
  const result = simplifyDebts(debts);
  assert.strictEqual(result.simplifiedTransactionCount, 1);
  assert.ok(approxEqual(result.transactions[0].amount, 75));
});

// ---------------------------------------------------------------------
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
