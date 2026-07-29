/**
 * Debt Simplification Algorithm
 * -----------------------------
 * Problem: given a set of pairwise debts among N people in a group,
 * find the minimum number of transactions needed to settle all debts.
 *
 * This is the classic "split the bill" / "debt simplification" problem.
 * Finding the true theoretical minimum is NP-hard in general (it reduces
 * to a partition problem), so in practice — and in every reputable
 * interview answer — we use a greedy heuristic: repeatedly match the
 * person who owes the most against the person who is owed the most.
 * This is provably optimal in many common cases and close to optimal
 * in the rest, while running in O(n log n).
 *
 * --- Step 1: Netting ---
 * First, we collapse all pairwise debts into a single net balance per
 * person. If Aanya owes Rohan ₹100 and Rohan owes Aanya ₹40, those two
 * edges become one: Aanya owes Rohan ₹60. This alone often removes a
 * large fraction of "transactions" before the graph algorithm even runs.
 *
 * --- Step 2: Greedy matching via two heaps ---
 * Once we have net balances (positive = is owed money / creditor,
 * negative = owes money / debtor), we push debtors into a max-heap by
 * |amount| and creditors into a max-heap by amount. We repeatedly pop
 * the largest debtor and largest creditor, settle the smaller of the
 * two amounts between them, push back whichever side has a remainder,
 * and repeat until both heaps are empty. Each iteration eliminates at
 * least one person from the graph entirely, which is what gives the
 * O(n) bound on the number of resulting transactions (n = number of
 * people with nonzero balance after netting).
 */

/**
 * Minimal binary max-heap, keyed by amount. Implemented manually (no
 * npm dependency) so the algorithm's full complexity is visible and
 * explainable end-to-end — this is the part worth walking through in
 * an interview.
 */
class MaxHeap {
  constructor() {
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(item) {
    this.items.push(item);
    this._bubbleUp(this.items.length - 1);
  }

  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this._bubbleDown(0);
    }
    return top;
  }

  _bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].amount >= this.items[index].amount) break;
      [this.items[parent], this.items[index]] = [this.items[index], this.items[parent]];
      index = parent;
    }
  }

  _bubbleDown(index) {
    const n = this.items.length;
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let largest = index;

      if (left < n && this.items[left].amount > this.items[largest].amount) {
        largest = left;
      }
      if (right < n && this.items[right].amount > this.items[largest].amount) {
        largest = right;
      }
      if (largest === index) break;

      [this.items[largest], this.items[index]] = [this.items[index], this.items[largest]];
      index = largest;
    }
  }
}

/**
 * Step 1: Net all pairwise debts down to one balance per person.
 *
 * @param {Array<{from: string, to: string, amount: number}>} debts
 *   Raw pairwise debts — "from" owes "to" the given amount.
 * @returns {Map<string, number>} personId -> net balance.
 *   Positive = this person is owed money overall (net creditor).
 *   Negative = this person owes money overall (net debtor).
 */
function computeNetBalances(debts) {
  const balances = new Map();

  const adjust = (personId, delta) => {
    balances.set(personId, (balances.get(personId) || 0) + delta);
  };

  for (const { from, to, amount } of debts) {
    if (amount <= 0 || from === to) continue;
    adjust(from, -amount); // "from" owes this much -> reduces their balance
    adjust(to, amount); //   "to" is owed this much -> increases their balance
  }

  return balances;
}

/**
 * Step 2: Greedily match net debtors against net creditors to produce
 * the minimum-transaction settlement plan.
 *
 * @param {Map<string, number>} balances personId -> net balance
 * @returns {Array<{from: string, to: string, amount: number}>}
 *   The minimized list of payments that, if all carried out, brings
 *   every person's balance to zero.
 */
function settleBalances(balances) {
  const debtors = new MaxHeap(); // people who owe money (store positive |amount|)
  const creditors = new MaxHeap(); // people who are owed money

  const EPSILON = 0.005; // guards against floating point dust (e.g. 0.0000000001)

  for (const [personId, balance] of balances.entries()) {
    if (balance < -EPSILON) {
      debtors.push({ personId, amount: -balance });
    } else if (balance > EPSILON) {
      creditors.push({ personId, amount: balance });
    }
    // balance ~= 0 means this person is already settled, skip entirely
  }

  const transactions = [];

  while (debtors.size() > 0 && creditors.size() > 0) {
    const debtor = debtors.pop();
    const creditor = creditors.pop();

    const settledAmount = Math.min(debtor.amount, creditor.amount);

    transactions.push({
      from: debtor.personId,
      to: creditor.personId,
      amount: Math.round(settledAmount * 100) / 100, // round to paise/cents
    });

    const debtorRemainder = debtor.amount - settledAmount;
    const creditorRemainder = creditor.amount - settledAmount;

    if (debtorRemainder > EPSILON) {
      debtors.push({ personId: debtor.personId, amount: debtorRemainder });
    }
    if (creditorRemainder > EPSILON) {
      creditors.push({ personId: creditor.personId, amount: creditorRemainder });
    }
  }

  return transactions;
}

/**
 * Public entry point: takes raw pairwise debts (e.g. from expense splits)
 * and returns the minimized settlement plan, plus stats useful for the
 * UI (how many transactions we saved by simplifying).
 *
 * @param {Array<{from: string, to: string, amount: number}>} rawDebts
 * @returns {{
 *   transactions: Array<{from: string, to: string, amount: number}>,
 *   rawTransactionCount: number,
 *   simplifiedTransactionCount: number,
 *   transactionsSaved: number
 * }}
 */
function simplifyDebts(rawDebts) {
  const uniqueRawPairs = new Set(
    rawDebts.filter((d) => d.amount > 0).map((d) => `${d.from}->${d.to}`)
  );

  const balances = computeNetBalances(rawDebts);
  const transactions = settleBalances(balances);

  return {
    transactions,
    rawTransactionCount: uniqueRawPairs.size,
    simplifiedTransactionCount: transactions.length,
    transactionsSaved: uniqueRawPairs.size - transactions.length,
  };
}

module.exports = { simplifyDebts, computeNetBalances, settleBalances, MaxHeap };
