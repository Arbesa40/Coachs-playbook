import test from "node:test";
import assert from "node:assert/strict";
import { timeoutsLeft } from "../match.js";
import { sportConfig } from "../sports.js";

const to = (period) => ({ kind: "timeout", period });

test("volleyball allows two per set", () => {
  const cfg = sportConfig("volleyball", "indoor");
  assert.equal(timeoutsLeft(cfg, [to(0), to(1)], 0), 1);
  assert.equal(timeoutsLeft(cfg, [], 2), 2);
});

test("basketball splits time-outs by half", () => {
  const cfg = sportConfig("basketball", "5x5");
  const events = [to(0), to(1), to(2)];
  assert.equal(timeoutsLeft(cfg, events, 1), 0);
  assert.equal(timeoutsLeft(cfg, events, 3), 2);
});

test("basketball overtime gets its own time-out", () => {
  const cfg = sportConfig("basketball", "5x5");
  const ot = cfg.periods.length;
  assert.equal(timeoutsLeft(cfg, [to(0), to(ot)], ot), 0);
  assert.equal(timeoutsLeft(cfg, [to(0)], ot + 1), 1);
});

test("3x3 has one time-out per game", () => {
  const cfg = sportConfig("basketball", "3x3");
  assert.equal(timeoutsLeft(cfg, [to(0)], 0), 0);
});

test("opponent time-outs don't count", () => {
  const cfg = sportConfig("volleyball", "indoor");
  assert.equal(timeoutsLeft(cfg, [{ kind: "timeout_them", period: 0 }], 0), 2);
});

test("sports without time-outs return null", () => {
  assert.equal(timeoutsLeft(sportConfig("football", "11"), [], 0), null);
});
