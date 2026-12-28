const test = require("node:test"),
  assert = require("node:assert/strict");
const { generate, possibilities, sets } = require("./passgen.js");
test("all combinations and boundaries", () => {
  for (let m = 1; m < 16; m++) {
    const groups = sets.filter((_, i) => m & (1 << i));
    for (const n of [groups.length, 20, 128]) {
      const s = generate(groups, n);
      assert.equal(s.length, n);
      assert([...s].every((c) => groups.join("").includes(c)));
      assert(groups.every((g) => [...s].some((c) => g.includes(c))));
    }
  }
});
test("counts only valid outputs", () => {
  assert.equal(possibilities(["ab", "01"], 2), 8n);
  assert.equal(possibilities([sets[2]], 6), 1000000n);
});
test("invalid input fails closed", () => {
  for (const n of [3, 129, NaN, 4.5]) assert.throws(() => generate(sets, n));
  assert.throws(() => generate([], 10));
});
test("digit nine is reachable and out-of-range bytes are skipped", (t) => {
  t.mock.method(crypto, "getRandomValues", (b) => {
    b.fill(9);
    b[0] = 251;
    return b;
  });
  assert.equal(generate([sets[2]], 6), "999999");
});
