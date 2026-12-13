const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isWithinCutoff,
  processOrder,
  calculateKitchenTotals,
  getSampleOrders
} = require('../script.js');

test('10:00 AM cutoff enforcement', () => {
  assert.equal(isWithinCutoff('8:40 AM'), true);
  assert.equal(isWithinCutoff('9:58 AM'), true);
  assert.equal(isWithinCutoff('10:00 AM'), true);
  assert.equal(isWithinCutoff('10:01 AM'), false);
  assert.equal(isWithinCutoff('10:04 AM'), false);
  assert.equal(isWithinCutoff('14:30'), false);
});

test('processOrder accepts valid order before cutoff', () => {
  const result = processOrder({
    officeName: 'Hebbal software office',
    vegQty: 40,
    nonVegQty: 20,
    orderTime: '9:12 AM'
  });

  assert.equal(result.accepted, true);
  assert.equal(result.order.status, 'ACCEPTED');
  assert.equal(result.order.totalQty, 60);
});

test('processOrder rejects late order after 10:00 AM cutoff', () => {
  const result = processOrder({
    officeName: 'Law college office',
    vegQty: 0,
    nonVegQty: 10,
    orderTime: '10:04 AM'
  });

  assert.equal(result.accepted, false);
  assert.equal(result.order.status, 'REJECTED');
  assert.match(result.reason, /after 10:00 AM cutoff/i);
});

test('processOrder rejects invalid inputs', () => {
  const noOffice = processOrder({ officeName: '  ', vegQty: 10, nonVegQty: 0, orderTime: '9:00 AM' });
  assert.equal(noOffice.accepted, false);
  assert.equal(noOffice.order, null);

  const zeroBoxes = processOrder({ officeName: 'Tech Park', vegQty: 0, nonVegQty: 0, orderTime: '9:00 AM' });
  assert.equal(zeroBoxes.accepted, false);
  assert.equal(zeroBoxes.order, null);

  const negativeBoxes = processOrder({ officeName: 'Tech Park', vegQty: -5, nonVegQty: 2, orderTime: '9:00 AM' });
  assert.equal(negativeBoxes.accepted, false);
  assert.equal(negativeBoxes.order, null);
});

test('calculateKitchenTotals computes accurate veg and non-veg totals from sample data', () => {
  const sampleOrders = getSampleOrders();
  const totals = calculateKitchenTotals(sampleOrders);

  assert.equal(totals.acceptedCount, 3);
  assert.equal(totals.rejectedCount, 1);
  assert.equal(totals.vegKitchenTotal, 85);
  assert.equal(totals.nonVegKitchenTotal, 20);
  assert.equal(totals.grandTotal, 105);
});
