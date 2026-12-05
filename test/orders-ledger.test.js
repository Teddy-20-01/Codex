const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };
}

function customerDb() {
  return {
    nextSettlementId: 1,
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: normalizeDateKey converts picker dates to DD/MM/YYYY strings', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('orders.list sorts by real date and includes both YYYY-MM-DD filter boundaries', function () {
  const db = orderDb();
  assert.deepEqual(orders.list(db).map(function (o) { return o.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(db, { from: '2022-01-30', to: '2022-03-15' }).map(function (o) { return o.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
});

test('CURRENT BEHAVIOUR: recordSettlement with numeric 500 updates Meera balance to 732.01', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, 500);
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('recordSettlement converts string amounts and rejects zero, negative, and non-numeric values', function () {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, '500');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);

  for (const amount of [0, -10, 'not-a-number', true]) {
    const invalidDb = customerDb();
    const invalid = ledger.recordSettlement(invalidDb, 7, amount);
    assert.equal(invalid.ok, false);
    assert.equal(invalidDb.settlements.length, 0);
  }
});
