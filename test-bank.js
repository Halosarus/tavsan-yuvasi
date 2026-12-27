// Patron Tavşan'ın bankası: borç, faiz ve ödeme.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { BANK, debtNow, addDebt, payDebt } = require("./banka.js");
const now = 1.8e12, day = BANK.day;

test("Faiz her tam gün işler, iki kez işlemez, ana borcu geçmez", () => {
  const d = addDebt(debtNow(null, now), 1000);
  assert.deepEqual(debtNow(d, now + day - 1), d);
  const two = debtNow(d, now + 2.5 * day);
  assert.deepEqual(two, { ana: 1000, faiz: 200, t: now + 2 * day });
  assert.deepEqual(debtNow(two, now + 2.9 * day), two);
  assert.equal(debtNow(d, now + 400 * day).faiz, 1000);
  assert.deepEqual(debtNow({ ana: 1000, faiz: 0, t: now + 9 * day }, now).t, now); // saat geri alınmışsa
});
test("Ödeme önce faizi kapatır; borç bitince faiz sayacı yeniden başlar", () => {
  const d = { ana: 1000, faiz: 200, t: now };
  assert.deepEqual(payDebt(d, 150), { ana: 1000, faiz: 50, t: now });
  assert.deepEqual(payDebt(d, 500), { ana: 700, faiz: 0, t: now });
  const done = payDebt(d, 1200);
  assert.equal(done.ana + done.faiz, 0);
  assert.equal(addDebt(debtNow(done, now + 5 * day), 100).t, now + 5 * day);
});
test("Bozuk kayıt borçsuz sayılır", () => {
  for (const x of [null, 5, "x", [], { ana: -3, faiz: 9 }, { ana: "12" }, { ana: NaN }]) assert.deepEqual(debtNow(x, now), { ana: 0, faiz: 0, t: now });
});
