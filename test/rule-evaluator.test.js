import assert from "node:assert/strict";
import test from "node:test";

import normalSequence from "../fixtures/normal-sequence.json" with { type: "json" };
import suspiciousSequence from "../fixtures/suspicious-sequence.json" with { type: "json" };
import { coreRules, createRuleEvaluator, listRuleFlags } from "../src/index.js";

test("loads the full starter rule pack", () => {
  assert.equal(coreRules.length, 6);
  assert.deepEqual(
    coreRules.map((rule) => rule.id),
    [
      "carapace.velocity-threshold",
      "carapace.suspicious-source",
      "carapace.repeated-auth-failure",
      "carapace.prompt-injection-hit",
      "carapace.endpoint-enumeration",
      "carapace.repeated-retry-anomaly",
    ],
  );
});

test("keeps normal sequences at allow", () => {
  const evaluate = createRuleEvaluator({ rules: coreRules });
  const outcome = evaluate(normalSequence);

  assert.equal(outcome.action, "allow");
  assert.equal(outcome.score, 0);
  assert.deepEqual(outcome.hits, []);
});

test("stacks multiple hits for suspicious sequences", () => {
  const evaluate = createRuleEvaluator({ rules: coreRules });
  const outcome = evaluate(suspiciousSequence);
  const flags = listRuleFlags(outcome.hits);

  assert.equal(outcome.action, "block");
  assert.equal(outcome.score, 100);
  assert.equal(flags.includes("prompt_injection"), true);
  assert.equal(flags.includes("proxy_source"), true);
  assert.equal(flags.includes("endpoint_enumeration"), true);
});

test("editing a hit cannot change rule flags on later evaluations", () => {
  const rules = structuredClone(coreRules);
  const evaluate = createRuleEvaluator({ rules });
  const first = evaluate(suspiciousSequence);
  first.hits[0].flags.push("local-edit");
  assert.deepEqual(rules, coreRules);
  assert.equal(evaluate(suspiciousSequence).flags.includes("local-edit"), false);
});

test("retry history includes both window boundaries and excludes invalid and future times", () => {
  const evaluate = createRuleEvaluator({ rules: coreRules });
  const at = (ts) => ({ ...normalSequence[0], ts });
  // Use a window containing epoch zero so an invalid time cannot masquerade as zero.
  const now = at("1970-01-01T00:00:15.000Z");
  const start = at("1970-01-01T00:00:00.000Z");
  assert.deepEqual(evaluate([now], [start, now]).reasons, ["carapace.repeated-retry-anomaly"]);
  for (const time of ["1970-01-01T00:00:15.001Z", "1969-12-31T23:59:59.999Z", "bad", undefined]) {
    assert.deepEqual(evaluate([now], [start, at(time)]).hits, []);
  }
  assert.deepEqual(evaluate([at("bad")], [start, now]).hits, []);
});
