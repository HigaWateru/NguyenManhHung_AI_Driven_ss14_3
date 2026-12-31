// Test tái hiện báo lỗi của chị Ba.
// Test phải đỏ trên mã đang có, đỏ vì kết quả khác kết quả mong đợi (AssertionError), và dùng đúng đầu vào gây lỗi.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('tái hiện: doanh thu 14/12 đến 15/12 gồm đủ đơn trả trong ngày cuối', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/reports/revenue?from=2026-12-14&to=2026-12-15');
  await app.close();
  assert.deepEqual(r.body.orders.map(d => d.id), [6, 7, 8, 9]);
  assert.equal(r.body.total_amount, 382000);
});

test('tái hiện: doanh thu 16/12 đến 17/12 gồm cả đơn trả buổi sáng 17/12 (08:00:00)', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/reports/revenue?from=2026-12-16&to=2026-12-17');
  await app.close();
  assert.deepEqual(r.body.orders.map(d => d.id), [10]);
  assert.equal(r.body.total_amount, 36000);
});
