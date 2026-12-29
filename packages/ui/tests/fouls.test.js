import test from "node:test";
import assert from "node:assert/strict";
import { playerFouls, suspensions, teamFouls } from "../match.js";
import { sportConfig } from "../sports.js";

const bball = sportConfig("basketball", "5x5");
const foul = (player_id, kind = "personal_foul", period = 0) => ({ kind, player_id, period });

test("counts personal and unsportsmanlike fouls per player", () => {
  const m = playerFouls(bball, [foul("a"), foul("a", "unsportsmanlike_foul"), foul("b"), { kind: "foul_against", team: "them" }]);
  assert.deepEqual(m, { a: { total: 2, unsportsmanlike: 1 }, b: { total: 1, unsportsmanlike: 0 } });
});

test("five fouls is a foul-out", () => {
  const out = suspensions(bball, Array.from({ length: 5 }, () => foul("a")), 0);
  assert.equal(out.length, 1);
  assert.match(out[0].label, /Fouled out \(5\)/);
});

test("two unsportsmanlike fouls disqualify", () => {
  const out = suspensions(bball, [foul("a", "unsportsmanlike_foul"), foul("a", "unsportsmanlike_foul")], 0);
  assert.match(out[0].label, /disqualified/);
});

test("team fouls count per quarter and flag the bonus", () => {
  const events = [
    ...Array.from({ length: 5 }, () => foul("a", "personal_foul", 1)),
    foul("b", "personal_foul", 0),
    { kind: "foul_against", team: "them", period: 1 },
  ];
  const t = teamFouls(bball, events, 1);
  assert.equal(t.us, 5);
  assert.equal(t.them, 1);
  assert.equal(t.themBonus, true);
  assert.equal(t.usBonus, false);
});

test("sports without a team foul limit return null", () => {
  assert.equal(teamFouls(sportConfig("rugby"), [], 0), null);
});
