import test from "node:test";
import assert from "node:assert/strict";
import { score } from "../match.js";

test("adds points per side", () => {
  const events = [
    { kind: "try", points: 5, team: "us" },
    { kind: "conversion", points: 2, team: "us" },
    { kind: "penalty_against", points: 3, team: "them" },
  ];
  assert.deepEqual(score(events), { us: 7, them: 3 });
});

test("reads old goal events without points", () => {
  assert.deepEqual(score([{ kind: "goal" }, { kind: "goal_against" }, { kind: "goal" }]), { us: 2, them: 1 });
});

test("ignores events without points", () => {
  assert.deepEqual(score([{ kind: "yellow", team: "us" }, { kind: "sub_on" }]), { us: 0, them: 0 });
});
