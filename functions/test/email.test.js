const test = require("node:test");
const assert = require("node:assert");
const { buildOrderEmail } = require("../index.js");

test("builds an email with formatted items, extras and a subtotal", () => {
  const mail = buildOrderEmail({
    email: "pat@example.com",
    displayName: "Pat",
    order: [
      { name: "Cheese Pizza", quantity: 2, price: 3, toppings: ["Bacon"] },
      { name: "Soda", quantity: 1, price: 2.5, choice: "Sprite" },
    ],
  });
  assert.strictEqual(mail.to, "pat@example.com");
  assert.match(mail.html, /Cheese Pizza \(Bacon\)/);
  assert.match(mail.html, /Soda \(Sprite\)/);
  assert.match(mail.html, /\$5\.50/);
  assert.match(mail.text, /2 x Cheese Pizza \(Bacon\) {2}\$3\.00/);
});

test("escapes HTML in user-supplied fields", () => {
  const mail = buildOrderEmail({
    email: "x@example.com",
    displayName: "<script>alert(1)</script>",
    order: [],
  });
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.html, /&lt;script&gt;/);
});
