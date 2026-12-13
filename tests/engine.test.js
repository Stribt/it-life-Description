import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, advanceTime, formatMoney, performAction, hireJob, purchaseComputer, getAge } from "../src/engine.js";

test("new game starts on 1 January 1990 with 5000 rubles and age 18", () => {
  const state = createInitialState();
  assert.deepEqual(state.time, { year: 1990, month: 1, day: 1, hour: 8, minute: 0 });
  assert.equal(state.player.money, 500000);
  assert.equal(state.player.age, 18);
  assert.equal(state.player.computerId, null);
});

test("time advances only when an action is performed", () => {
  const state = createInitialState();
  const result = performAction(state, "rest");
  assert.equal(result.ok, true);
  assert.equal(result.state.time.hour, 9);
  assert.equal(state.time.hour, 8);
});

test("date rollover handles leap day and year boundary", () => {
  assert.deepEqual(advanceTime({year: 2000, month: 2, day: 28, hour: 23, minute: 30}, 60),
    {year: 2000, month: 2, day: 29, hour: 0, minute: 30});
  assert.deepEqual(advanceTime({year: 1990, month: 12, day: 31, hour: 23, minute: 30}, 60),
    {year: 1991, month: 1, day: 1, hour: 0, minute: 30});
});

test("money formatter treats values as kopecks", () => {
  assert.equal(formatMoney(500000), "5 000 ₽");
  assert.equal(formatMoney(12000), "120 ₽");
});

test("failed action does not mutate the original state", () => {
  const state = createInitialState();
  const before = JSON.stringify(state);
  const result = performAction(state, "work");
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(state), before);
});

test("searching unlocks hiring, while skill and era restrictions remain", () => {
  let state = createInitialState();
  assert.equal(hireJob(state, "shop-helper").ok, false);
  state = performAction(state, "search").state;
  assert.equal(hireJob(state, "shop-helper").ok, true);
  assert.equal(hireJob(state, "sysadmin").ok, false);
});

test("computer purchase checks year and money and deducts exact price", () => {
  const state = createInitialState();
  const tooEarly = purchaseComputer(state, "486dx2");
  assert.equal(tooEarly.ok, false);
  const bought = purchaseComputer(state, "xt-286");
  assert.equal(bought.ok, true);
  assert.equal(bought.state.player.money, 80000);
  assert.equal(state.player.money, 500000);
});

test("age changes on birthday, not simply at new year", () => {
  assert.equal(getAge({year: 1990, month: 12, day: 31}, {year: 1972, month: 12, day: 31}), 18);
  assert.equal(getAge({year: 1991, month: 1, day: 1}, {year: 1972, month: 12, day: 31}), 18);
  assert.equal(getAge({year: 1991, month: 12, day: 31}, {year: 1972, month: 12, day: 31}), 19);
});
