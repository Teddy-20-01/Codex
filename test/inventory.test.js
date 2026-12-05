'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: check accepts a quantity equal to sellable stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects quantities above sellable stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Widget is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts a zero quantity', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: quantity equal to net sellable stock passes with reservations', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: cancelling a pending order restores reserved stock', function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 5, stock: 4, reserved: 0 };
  var db = {
    products: [product],
    orders: [],
    nextOrderId: 1001
  };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 }];
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, { status: 'pending', items: items });
  var cancellation = orders.cancel(db, order.id, 'test cancellation');
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 4, reserved: 0 },
    afterReserve: { stock: 3, reserved: 0 },
    afterCancel: { stock: 4, reserved: 0 }
  });
  assert.equal(cancellation.ok, true);
  assert.equal(order.status, 'cancelled');
});

test('a customer can buy exactly the remaining sellable quantity, but not more', function () {
  var products = [{ id: 2, name: 'Last unit', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 2, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 2, qty: 2 }]).ok, false);
});

test('cancelling an order restores its stock exactly once', function () {
  var product = { id: 3, sku: 'W-3', name: 'Widget', hsn: '1234', price: 5, stock: 4, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001 };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  inventory.reserve(db.products, items);
  var order = orders.add(db, { status: 'pending', items: items });

  assert.equal(product.stock, 2);
  assert.equal(orders.cancel(db, order.id, 'test cancellation').ok, true);
  assert.equal(product.stock, 4);
  assert.equal(orders.cancel(db, order.id, 'duplicate cancellation').ok, false);
  assert.equal(product.stock, 4);
});
