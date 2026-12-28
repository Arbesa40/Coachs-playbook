import test from "node:test";
import assert from "node:assert/strict";
import { suspensions } from "../match.js";
import { sportConfig } from "../sports.js";

const rugby15 = sportConfig("rugby", "15");
const rugby7 = sportConfig("rugby", "7");
const football = sportConfig("football", "11");

test("a rugby yellow sin-bins for 10 minutes in 15s", () => {
  const events = [{ kind: "yellow", player_id: "p1", clock: 600 }];
  const [s] = suspensions(rugby15, events, 900);
  assert.equal(s.player_id, "p1");
  assert.equal(s.left, 300);
  assert.deepEqual(suspensions(rugby15, events, 1200), []);
});

test("sevens sin bins last 2 minutes", () => {
  const events = [{ kind: "yellow", player_id: "p1", clock: 60 }];
  assert.equal(suspensions(rugby7, events, 120)[0].left, 60);
  assert.deepEqual(suspensions(rugby7, events, 180), []);
});

test("a 20-minute red can be replaced after 20 minutes", () => {
  const events = [{ kind: "red20", player_id: "p2", clock: 0 }];
  assert.equal(suspensions(rugby15, events, 600)[0].replaceable, false);
  const later = suspensions(rugby15, events, 1200)[0];
  assert.equal(later.replaceable, true);
  assert.equal(later.left, 0);
});

test("a red card sends off for good", () => {
  const [s] = suspensions(rugby15, [{ kind: "red_card", player_id: "p3", clock: 100 }], 5000);
  assert.equal(s.sentOff, true);
  assert.equal(s.left, null);
});

test("cards for the other team are ignored", () => {
  assert.deepEqual(suspensions(rugby15, [{ kind: "yellow", team: "them", clock: 0 }], 10), []);
});

test("a second football yellow is a red", () => {
  const events = [{ kind: "yellow", player_id: "p4", clock: 100 }, { kind: "yellow", player_id: "p4", clock: 2000 }];
  const out = suspensions(football, events, 2100);
  assert.equal(out.length, 1);
  assert.equal(out[0].sentOff, true);
  assert.match(out[0].label, /Second yellow/);
});

test("one football yellow doesn't send off", () => {
  assert.deepEqual(suspensions(football, [{ kind: "yellow", player_id: "p4", clock: 100 }], 200), []);
});
