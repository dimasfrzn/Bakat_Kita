import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {
  computeCountdownState,
  useCheckoutPaymentFlow,
} from "../hooks/use-checkout-payment-flow.js";
import { getModalLockCount, useModalLock } from "../hooks/use-modal-lock.js";

const REACT_INTERNALS = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;

function depsChanged(prevDeps, nextDeps) {
  if (!prevDeps || !nextDeps) return true;
  if (prevDeps.length !== nextDeps.length) return true;
  for (let i = 0; i < prevDeps.length; i += 1) {
    if (!Object.is(prevDeps[i], nextDeps[i])) return true;
  }
  return false;
}

/**
 * Minimal React 19 hook runtime harness for node:test (supports useState, useEffect,
 * useRef, useCallback, rerender, unmount, and React Strict Mode double-effect simulation).
 */
function renderHookRuntime(hookFn, initialProps, { strictMode = false } = {}) {
  const states = [];
  const refs = [];
  const callbacks = [];
  const effects = [];
  let mounted = true;
  let hasInitialMounted = false;
  let currentProps = initialProps;
  let latestResult;

  function runWithDispatcher(fn) {
    const prevDispatcher = REACT_INTERNALS.H;
    let stateIdx = 0;
    let refIdx = 0;
    let cbIdx = 0;
    let effIdx = 0;

    REACT_INTERNALS.H = {
      useState(init) {
        const idx = stateIdx++;
        if (!(idx in states)) {
          states[idx] = typeof init === "function" ? init() : init;
        }
        const setState = (updater) => {
          if (!mounted) return;
          const next = typeof updater === "function" ? updater(states[idx]) : updater;
          if (!Object.is(states[idx], next)) {
            states[idx] = next;
            render();
          }
        };
        return [states[idx], setState];
      },
      useRef(init) {
        const idx = refIdx++;
        if (!(idx in refs)) {
          refs[idx] = { current: init };
        }
        return refs[idx];
      },
      useCallback(fnArg, deps) {
        const idx = cbIdx++;
        const prev = callbacks[idx];
        if (!prev || depsChanged(prev.deps, deps)) {
          callbacks[idx] = { fn: fnArg, deps };
        }
        return callbacks[idx].fn;
      },
      useEffect(create, deps) {
        const idx = effIdx++;
        const prev = effects[idx];
        const changed = !prev || depsChanged(prev.deps, deps);
        effects[idx] = { create, deps, cleanup: prev?.cleanup, changed };
      },
    };

    try {
      return fn();
    } finally {
      REACT_INTERNALS.H = prevDispatcher;
    }
  }

  function flushEffects() {
    for (let i = 0; i < effects.length; i += 1) {
      const eff = effects[i];
      if (!eff.changed) continue;
      if (typeof eff.cleanup === "function") {
        eff.cleanup();
        eff.cleanup = undefined;
      }
      const cleanup = eff.create();
      eff.cleanup = typeof cleanup === "function" ? cleanup : undefined;

      // Simulate React Strict Mode double-invocation on initial mount
      if (strictMode && !hasInitialMounted) {
        if (typeof eff.cleanup === "function") {
          eff.cleanup();
          eff.cleanup = undefined;
        }
        const secondCleanup = eff.create();
        eff.cleanup = typeof secondCleanup === "function" ? secondCleanup : undefined;
      }
      eff.changed = false;
    }
    hasInitialMounted = true;
  }

  function render() {
    if (!mounted) return latestResult;
    latestResult = runWithDispatcher(() => hookFn(currentProps));
    flushEffects();
    return latestResult;
  }

  render();

  return {
    get result() {
      return latestResult;
    },
    rerender(nextProps) {
      currentProps = nextProps;
      return render();
    },
    unmount() {
      if (!mounted) return;
      mounted = false;
      for (let i = effects.length - 1; i >= 0; i -= 1) {
        const cleanup = effects[i]?.cleanup;
        if (typeof cleanup === "function") {
          cleanup();
          effects[i].cleanup = undefined;
        }
      }
    },
  };
}

async function flushMicrotasks(turns = 6) {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve();
  }
}

function createFakeDom(initialOverflow = "auto") {
  const listeners = new Map();
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;

  const doc = {
    body: {
      style: {
        overflow: initialOverflow,
      },
    },
  };

  const win = {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(event) {
      const set = listeners.get(event.type);
      if (!set) return;
      for (const fn of [...set]) {
        fn(event);
      }
    },
    listenerCount(type) {
      return listeners.get(type)?.size || 0;
    },
  };

  globalThis.document = doc;
  globalThis.window = win;

  return {
    doc,
    win,
    restore() {
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    },
  };
}

test("Countdown: computes remaining time, handles invalid expiresAt, stops ticker off-step, and syncNow resets", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"], now: 1_700_000_000_000 });

  const invalid = computeCountdownState({
    order: { orderCode: "ORD-1", status: "PENDING", expiresAt: "not-a-date" },
    isActiveStep: true,
    nowMs: 1_700_000_000_000,
  });
  assert.equal(invalid.expiresAtMs, 0);
  assert.equal(invalid.msRemaining, 0);
  assert.equal(invalid.isCountdownExpired, false);
  assert.equal(invalid.isExpired, false);

  const expiresAt = new Date(1_700_000_003_000).toISOString(); // +3s
  const hook = renderHookRuntime(useCheckoutPaymentFlow, {
    order: { orderCode: "ORD-2", status: "PENDING", expiresAt },
    isActiveStep: true,
    pollUrlBuilder: (c) => `/api/orders/${c}`,
  });

  assert.equal(hook.result.msRemaining, 3000);
  assert.equal(hook.result.isExpired, false);

  t.mock.timers.tick(2000);
  assert.equal(hook.result.msRemaining, 1000);

  t.mock.timers.tick(1000);
  assert.equal(hook.result.msRemaining, 0);
  assert.equal(hook.result.isCountdownExpired, true);
  assert.equal(hook.result.isExpired, true);

  // When step is inactive or order becomes EXPIRED, ticker stops updating nowMs
  const nowBeforeInactive = hook.result.nowMs;
  hook.rerender({
    order: { orderCode: "ORD-2", status: "EXPIRED", expiresAt },
    isActiveStep: true,
    pollUrlBuilder: (c) => `/api/orders/${c}`,
  });
  t.mock.timers.tick(5000);
  assert.equal(hook.result.nowMs, nowBeforeInactive);

  // syncNow synchronizes nowMs immediately
  hook.result.syncNow();
  assert.equal(hook.result.nowMs, Date.now());

  hook.unmount();
});

test("Polling: 3s interval, immediate check once at countdown=0, stops on terminal statuses, and handles errors", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"], now: 1_700_000_000_000 });

  const prevFetch = globalThis.fetch;
  const fetchCalls = [];
  let nextPayload = { success: true, order: { orderCode: "ORD-POLL", status: "PENDING" } };
  let shouldReject = false;

  globalThis.fetch = async (url, init) => {
    fetchCalls.push({ url, init });
    if (shouldReject) throw new Error("network timeout");
    return {
      ok: true,
      async json() {
        return nextPayload;
      },
    };
  };

  try {
    let currentOrder = {
      orderCode: "ORD-POLL",
      status: "PENDING",
      expiresAt: new Date(1_700_000_005_000).toISOString(), // +5s
    };
    let paidCount = 0;

    const hook = renderHookRuntime(useCheckoutPaymentFlow, {
      order: currentOrder,
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => {
        currentOrder = { ...currentOrder, ...next };
      },
      onPaid: () => {
        paidCount += 1;
      },
    });

    // At 3000ms -> 1st regular poll
    t.mock.timers.tick(3000);
    await flushMicrotasks();
    assert.equal(fetchCalls.length, 1);
    assert.equal(fetchCalls[0].init.credentials, "same-origin");
    assert.equal(fetchCalls[0].init.cache, "no-store");

    // Simulate network failure -> does not crash, next tick still runs
    shouldReject = true;
    t.mock.timers.tick(2000); // now at t=5000ms -> countdown=0 immediate check fires ONCE
    await flushMicrotasks();
    assert.equal(fetchCalls.length, 2);

    // Next 1s tick while countdown=0 should NOT re-fire immediate check
    shouldReject = false;
    t.mock.timers.tick(1000); // t=6000ms -> 2nd regular poll (3000ms after t=3000)
    await flushMicrotasks();
    assert.equal(fetchCalls.length, 3);

    // Terminal status PAID stops polling and triggers onPaid
    nextPayload = { success: true, order: { orderCode: "ORD-POLL", status: "PAID" } };
    t.mock.timers.tick(3000); // t=9000ms
    await flushMicrotasks();
    assert.equal(fetchCalls.length, 4);
    assert.equal(paidCount, 1);

    hook.rerender({
      order: currentOrder,
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
    });
    t.mock.timers.tick(9000);
    await flushMicrotasks();
    assert.equal(fetchCalls.length, 4, "polling must stop after PAID");

    // Also verify CANCELLED and FAILED stop polling
    for (const terminal of ["EXPIRED", "CANCELLED", "FAILED"]) {
      hook.rerender({
        order: { orderCode: `ORD-${terminal}`, status: terminal },
        isActiveStep: true,
        pollUrlBuilder: (c) => `/api/orders/${c}`,
      });
      t.mock.timers.tick(6000);
      await flushMicrotasks();
      assert.equal(fetchCalls.length, 4, `polling must stay stopped for ${terminal}`);
    }

    hook.unmount();
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test("Polling Isolation: overlap protection, abort on order switch, B not blocked by A, late A ignored & cannot clear B in-flight", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"], now: 1_700_000_000_000 });

  const prevFetch = globalThis.fetch;
  const requests = [];

  globalThis.fetch = (url, init) => {
    let resolveFn;
    const promise = new Promise((resolve) => {
      resolveFn = resolve;
    });
    const entry = { url, signal: init.signal, resolve: resolveFn };
    requests.push(entry);
    return promise;
  };

  try {
    const updates = [];
    const hook = renderHookRuntime(useCheckoutPaymentFlow, {
      order: {
        orderCode: "ORD-A",
        status: "PENDING",
        expiresAt: new Date(1_700_000_600_000).toISOString(),
      },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => updates.push(next),
    });

    // t=3000: request 1 for ORD-A starts and stays pending
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 1);
    assert.ok(requests[0].url.endsWith("/ORD-A"));

    // t=6000: ORD-A is still in-flight -> overlapping request MUST be prevented
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 1, "overlapping poll for same order ORD-A must be skipped");

    // Switch active order to ORD-B while ORD-A is STILL pending
    hook.rerender({
      order: {
        orderCode: "ORD-B",
        status: "PENDING",
        expiresAt: new Date(1_700_000_600_000).toISOString(),
      },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => updates.push(next),
    });

    // Request A MUST have been aborted
    assert.equal(requests[0].signal.aborted, true, "ORD-A request must be aborted when switching to ORD-B");

    // t=9000: ORD-B MUST NOT be blocked by pending ORD-A!
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 2, "ORD-B polling must not be blocked by pending ORD-A");
    assert.ok(requests[1].url.endsWith("/ORD-B"));

    // Late response from ORD-A resolves BEFORE ORD-B finishes -> must NOT call onOrderUpdate and must NOT clear ORD-B in-flight!
    requests[0].resolve({
      ok: true,
      async json() {
        return { success: true, order: { orderCode: "ORD-A", status: "PAID" } };
      },
    });
    await flushMicrotasks();
    assert.equal(updates.length, 0, "late ORD-A response must not update state");

    // t=12000: ORD-B is STILL in-flight, so late ORD-A cleanup must NOT have cleared ORD-B's in-flight lock
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 2, "late ORD-A finally must not clear ORD-B in-flight lock");

    // Resolve ORD-B -> state updates cleanly
    requests[1].resolve({
      ok: true,
      async json() {
        return { success: true, order: { orderCode: "ORD-B", status: "PAID" } };
      },
    });
    await flushMicrotasks();
    assert.deepEqual(updates, [{ orderCode: "ORD-B", status: "PAID" }]);

    // Start ORD-C and unmount while in-flight -> must abort ORD-C
    hook.rerender({
      order: {
        orderCode: "ORD-C",
        status: "PENDING",
        expiresAt: new Date(1_700_000_600_000).toISOString(),
      },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
    });
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 3);
    hook.unmount();
    assert.equal(requests[2].signal.aborted, true, "unmount must abort active polling request");
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test("Polling Isolation (A -> B -> A): switching back to A aborts B, ignores stale A/B responses, and lets latest A complete", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"], now: 1_700_000_000_000 });

  const prevFetch = globalThis.fetch;
  const requests = [];

  globalThis.fetch = (url, init) => {
    let resolveFn;
    const promise = new Promise((resolve) => {
      resolveFn = resolve;
    });
    requests.push({ url, signal: init.signal, resolve: resolveFn });
    return promise;
  };

  try {
    const updates = [];
    const exp = new Date(1_700_000_600_000).toISOString();
    const hook = renderHookRuntime(useCheckoutPaymentFlow, {
      order: { orderCode: "ORD-A", status: "PENDING", expiresAt: exp },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => updates.push(next),
    });

    // 1. Poll ORD-A (req 0)
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 1);

    // 2. Switch to ORD-B -> req 0 aborted, poll ORD-B (req 1)
    hook.rerender({
      order: { orderCode: "ORD-B", status: "PENDING", expiresAt: exp },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => updates.push(next),
    });
    assert.equal(requests[0].signal.aborted, true);
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 2);
    assert.ok(requests[1].url.endsWith("/ORD-B"));

    // 3. Switch back to ORD-A -> req 1 aborted, latest ORD-A polls (req 2) without being blocked
    hook.rerender({
      order: { orderCode: "ORD-A", status: "PENDING", expiresAt: exp },
      isActiveStep: true,
      pollUrlBuilder: (c) => `/api/orders/${c}`,
      onOrderUpdate: (next) => updates.push(next),
    });
    assert.equal(requests[1].signal.aborted, true);
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 3, "latest ORD-A poll must not be blocked by earlier pending requests");
    assert.ok(requests[2].url.endsWith("/ORD-A"));

    // 4. Stale req 0 (old ORD-A) and req 1 (ORD-B) resolve late -> ignored, and must NOT clear req 2's in-flight lock
    requests[0].resolve({
      ok: true,
      async json() {
        return { success: true, order: { orderCode: "ORD-A", status: "EXPIRED" } };
      },
    });
    requests[1].resolve({
      ok: true,
      async json() {
        return { success: true, order: { orderCode: "ORD-B", status: "PAID" } };
      },
    });
    await flushMicrotasks();
    assert.equal(updates.length, 0, "stale req 0 and req 1 must not mutate latest state");

    // 5. While req 2 is still pending, tick 3000ms -> req 2's in-flight lock must still be intact
    t.mock.timers.tick(3000);
    assert.equal(requests.length, 3, "stale cleanups must not clear latest ORD-A in-flight lock");

    // 6. Latest req 2 resolves -> updates state
    requests[2].resolve({
      ok: true,
      async json() {
        return { success: true, order: { orderCode: "ORD-A", status: "PAID" } };
      },
    });
    await flushMicrotasks();
    assert.deepEqual(updates, [{ orderCode: "ORD-A", status: "PAID" }]);

    hook.unmount();
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test("Clipboard: copies text, guards empty, handles rejection, resets timeout on rapid clicks, and cleans up on unmount", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"], now: 1_700_000_000_000 });

  const prevNavigator = globalThis.navigator;
  let clipboardFail = false;
  const copiedValues = [];

  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        async writeText(val) {
          if (clipboardFail) throw new Error("permission denied");
          copiedValues.push(val);
        },
      },
    },
  });

  try {
    const hook = renderHookRuntime(useCheckoutPaymentFlow, {
      order: null,
      isActiveStep: false,
    });

    // Empty input guard
    assert.equal(await hook.result.copyText(""), false);
    assert.equal(await hook.result.copyText("   "), false);
    assert.equal(copiedValues.length, 0);
    assert.equal(hook.result.copiedVa, false);

    // Failed clipboard API
    clipboardFail = true;
    assert.equal(await hook.result.copyText("123456"), false);
    assert.equal(hook.result.copiedVa, false);

    // Success + rapid second click resets 2000ms timer
    clipboardFail = false;
    assert.equal(await hook.result.copyText("123456"), true);
    assert.equal(hook.result.copiedVa, true);

    t.mock.timers.tick(1500);
    assert.equal(hook.result.copiedVa, true);
    assert.equal(await hook.result.copyText("123456"), true);

    // At +1000ms after 2nd click (total 2500ms from 1st), copiedVa MUST still be true
    t.mock.timers.tick(1000);
    assert.equal(hook.result.copiedVa, true);

    // At +2000ms after 2nd click, copiedVa resets to false
    t.mock.timers.tick(1000);
    assert.equal(hook.result.copiedVa, false);

    // Unmount with pending copy timeout does not throw
    assert.equal(await hook.result.copyText("999"), true);
    hook.unmount();
    t.mock.timers.tick(3000);
  } finally {
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: prevNavigator,
    });
  }
});

test("Modal Lock: ref-counted scroll lock, stacked modals, Escape per modal, cleanup, and Strict Mode safety", () => {
  const dom = createFakeDom("auto");

  try {
    assert.equal(getModalLockCount(), 0);

    // 1. Strict Mode single modal: mount -> cleanup -> mount must leave lockCount === 1
    let closeACalls = 0;
    const modalA = renderHookRuntime(
      useModalLock,
      { isOpen: true, onClose: () => { closeACalls += 1; } },
      { strictMode: true }
    );
    assert.equal(getModalLockCount(), 1);
    assert.equal(dom.doc.body.style.overflow, "hidden");
    assert.equal(dom.win.listenerCount("keydown"), 1);

    // 2. Second stacked modal opens -> lockCount === 2, overflow stays hidden
    let closeBCalls = 0;
    const modalB = renderHookRuntime(useModalLock, {
      isOpen: true,
      onClose: () => { closeBCalls += 1; },
    });
    assert.equal(getModalLockCount(), 2);
    assert.equal(dom.doc.body.style.overflow, "hidden");
    assert.equal(dom.win.listenerCount("keydown"), 2);

    // Escape triggers listeners cleanly
    dom.win.dispatchEvent({ type: "keydown", key: "Escape" });
    assert.equal(closeACalls, 1);
    assert.equal(closeBCalls, 1);

    // 3. Close modal B -> lockCount drops to 1, scroll stays locked ("hidden"), modal A's listener intact
    modalB.unmount();
    assert.equal(getModalLockCount(), 1);
    assert.equal(dom.doc.body.style.overflow, "hidden");
    assert.equal(dom.win.listenerCount("keydown"), 1);

    // 4. Close modal A -> lockCount returns to 0, overflow restored to "auto", listeners empty
    modalA.unmount();
    assert.equal(getModalLockCount(), 0);
    assert.equal(dom.doc.body.style.overflow, "auto");
    assert.equal(dom.win.listenerCount("keydown"), 0);

    // Double unmount / cleanup safety (never goes negative)
    modalA.unmount();
    assert.equal(getModalLockCount(), 0);
  } finally {
    dom.restore();
  }
});
