'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    name: 'CURRENT BEHAVIOUR: order #1001 mixes 5% and 12% items without a coupon',
    order: {
      id: 1001,
      items: [
        { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
        { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
      ]
    },
    expected: { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1002 applies SAVE10 to subtotal before tax',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { name: 'Rice', price: 500, qty: 1, hsn: '1006', gstRate: 5 },
        { name: 'Tea', price: 300, qty: 1, hsn: '0902', gstRate: 18 }
      ]
    },
    expected: { subtotal: 800, discount: 80, tax: 71.1, cgst: 35.55, sgst: 35.55, total: 791.1 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1004 applies the SAVE10 cap before tax',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
        { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
      ]
    },
    expected: { subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1008 uses 18% on every item without a coupon',
    order: {
      id: 1008,
      items: [
        { name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 },
        { name: 'Coffee', price: 300, qty: 1, hsn: '0901', gstRate: 18 }
      ]
    },
    expected: { subtotal: 1300, discount: 0, tax: 234, cgst: 117, sgst: 117, total: 1534 }
  }
];

orders.forEach(function (scenario) {
  test(scenario.name, function () {
    var actual = invoice.computeInvoiceFigures(scenario.order);
    var checkout = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual({
      subtotal: actual.subtotal,
      discount: actual.discount,
      tax: actual.tax,
      cgst: actual.cgst,
      sgst: actual.sgst,
      total: actual.total
    }, scenario.expected);
    assert.equal(checkout.subtotal, scenario.order.id === 1001 ? 400 : scenario.order.id === 1002 ? 800 : scenario.order.id === 1004 ? 2240 : 1300);
    assert.equal(checkout.total, scenario.order.id === 1004 ? 2275.49 : scenario.order.id === 1002 ? 791.1 : scenario.expected.total);
  });
});

test('invoice matches checkout subtotal, capped coupon, GST and total', function () {
  var order = orders[2].order;
  var actual = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: actual.subtotal,
    discount: actual.discount,
    tax: actual.tax,
    cgst: actual.cgst,
    sgst: actual.sgst,
    total: actual.total
  }, {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  });
  assert.deepEqual(actual.rows.map(function (row) {
    return { hsn: row.hsn, gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), checkout.lines.map(function (line) {
    return { hsn: line.hsn, gstPercent: line.gstPercent, lineTax: line.tax };
  }));
});
