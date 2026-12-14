import test from "node:test";
import assert from "node:assert/strict";
import { setScores } from "../match.js";
import { sportConfig } from "../sports.js";

const indoor = sportConfig("volleyball", "indoor");
const pts = (period, us, them) => [
  ...Array.from({ length: us }, () => ({ kind: "point", points: 1, team: "us", period })),
  ...Array.from({ length: them }, () => ({ kind: "point_against", points: 1, team: "them", period })),
];

test("returns null for sports without sets", () => {
  assert.equal(setScores(sportConfig("football"), []), null);
});

test("a set needs the target and a two point lead", () => {
  const r = setScores(indoor, [...pts(0, 25, 24)]);
  assert.equal(r.sets[0].winner, null);
  const r2 = setScores(indoor, [...pts(0, 26, 24)]);
  assert.equal(r2.sets[0].winner, "us");
});

test("the deciding set is played to 15", () => {
  const events = [...pts(0, 25, 20), ...pts(1, 20, 25), ...pts(2, 25, 23), ...pts(3, 22, 25), ...pts(4, 15, 13)];
  const r = setScores(indoor, events);
  assert.equal(r.sets[4].winner, "us");
  assert.deepEqual(r.won, { us: 3, them: 2 });
  assert.equal(r.over, true);
});

test("the match isn't over until a side wins enough sets", () => {
  const r = setScores(indoor, [...pts(0, 25, 10), ...pts(1, 25, 10)]);
  assert.equal(r.need, 3);
  assert.equal(r.over, false);
});
