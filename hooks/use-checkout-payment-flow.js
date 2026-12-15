"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TERMINAL_ORDER_STATUSES = new Set(["PAID", "EXPIRED", "CANCELLED", "FAILED"]);

export function computeCountdownState({ order, isActiveStep, nowMs }) {
  const parsedExpiresAt = order?.expiresAt ? Date.parse(order.expiresAt) : 0;
  const expiresAtMs = Number.isFinite(parsedExpiresAt) ? parsedExpiresAt : 0;
  const msRemaining = Math.max(0, expiresAtMs - nowMs);
  const isCountdownExpired = expiresAtMs > 0 && msRemaining <= 0;
  const isExpired = Boolean(
    order &&
      (order.status === "EXPIRED" ||
        (isActiveStep && order.status === "PENDING" && isCountdownExpired))
  );

  return {
    expiresAtMs,
    msRemaining,
    isCountdownExpired,
    isExpired,
  };
}

export function useCheckoutPaymentFlow({
  order,
  isActiveStep = false,
  pollUrlBuilder,
  extractOrder = (json) => json?.order || null,
  onOrderUpdate,
  onPaid,
  pollIntervalMs = 3000,
  copyResetMs = 2000,
} = {}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedVa, setCopiedVa] = useState(false);

  const isMountedRef = useRef(true);
  const activeOrderCodeRef = useRef(order?.orderCode || null);
  const inFlightOrderRef = useRef(null);
  const inFlightRequestIdRef = useRef(0);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef(null);
  const immediateCheckedOrderRef = useRef(null);
  const copyTimeoutRef = useRef(null);

  const pollUrlBuilderRef = useRef(pollUrlBuilder);
  const extractOrderRef = useRef(extractOrder);
  const onOrderUpdateRef = useRef(onOrderUpdate);
  const onPaidRef = useRef(onPaid);

  useEffect(() => {
    pollUrlBuilderRef.current = pollUrlBuilder;
    extractOrderRef.current = extractOrder;
    onOrderUpdateRef.current = onOrderUpdate;
    onPaidRef.current = onPaid;
  }, [pollUrlBuilder, extractOrder, onOrderUpdate, onPaid]);

  const orderCode = order?.orderCode || null;
  const orderStatus = order?.status || null;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }
    };
  }, []);

  // Isolate active order & abort any stale request when orderCode changes
  useEffect(() => {
    const previousCode = activeOrderCodeRef.current;
    activeOrderCodeRef.current = orderCode;

    if (previousCode !== orderCode) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      inFlightOrderRef.current = null;
      inFlightRequestIdRef.current = 0;
      immediateCheckedOrderRef.current = null;
    }
  }, [orderCode]);

  const syncNow = useCallback(() => {
    setNowMs(Date.now());
  }, []);

  const { expiresAtMs, msRemaining, isCountdownExpired, isExpired } = computeCountdownState({
    order,
    isActiveStep,
    nowMs,
  });

  // 1s countdown ticker: only active on payment step while order is PENDING
  useEffect(() => {
    if (!isActiveStep || !orderCode || orderStatus !== "PENDING") {
      return undefined;
    }
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [isActiveStep, orderCode, orderStatus]);

  const pollOrderStatus = useCallback(async (targetOrderCode) => {
    if (!targetOrderCode || !isMountedRef.current) return;
    if (activeOrderCodeRef.current !== targetOrderCode) return;

    // Prevent overlapping requests for the same order without blocking a newly created order
    if (inFlightOrderRef.current === targetOrderCode && inFlightRequestIdRef.current !== 0) {
      return;
    }

    const buildUrl = pollUrlBuilderRef.current;
    if (typeof buildUrl !== "function") return;

    const url = buildUrl(targetOrderCode);
    if (!url) return;

    const reqId = ++requestIdRef.current;
    inFlightOrderRef.current = targetOrderCode;
    inFlightRequestIdRef.current = reqId;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch(url, {
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal,
      });
      const json = await res.json().catch(() => null);

      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        requestIdRef.current !== reqId ||
        activeOrderCodeRef.current !== targetOrderCode
      ) {
        return;
      }

      if (!res.ok || !json?.success) return;

      const nextOrder = extractOrderRef.current(json);
      if (!nextOrder) return;

      onOrderUpdateRef.current?.(nextOrder, json);
      if (nextOrder.status === "PAID") {
        onPaidRef.current?.(nextOrder, json);
      }
    } catch {
      // Ignore abort, timeout, or transient network errors; next poll tick will retry if still PENDING
    } finally {
      if (inFlightRequestIdRef.current === reqId) {
        inFlightRequestIdRef.current = 0;
        inFlightOrderRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, []);

  // 3s polling while on active payment step and order is PENDING (stops automatically on terminal status)
  useEffect(() => {
    if (
      !isActiveStep ||
      !orderCode ||
      orderStatus !== "PENDING" ||
      TERMINAL_ORDER_STATUSES.has(orderStatus)
    ) {
      return undefined;
    }

    const id = setInterval(() => {
      pollOrderStatus(orderCode);
    }, pollIntervalMs);

    return () => {
      clearInterval(id);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [isActiveStep, orderCode, orderStatus, pollIntervalMs, pollOrderStatus]);

  // Immediate check once when countdown reaches zero
  useEffect(() => {
    if (!isActiveStep || !orderCode || orderStatus !== "PENDING" || !isCountdownExpired) {
      return undefined;
    }
    if (immediateCheckedOrderRef.current === orderCode) {
      return undefined;
    }
    immediateCheckedOrderRef.current = orderCode;
    pollOrderStatus(orderCode);
    return undefined;
  }, [isActiveStep, orderCode, orderStatus, isCountdownExpired, pollOrderStatus]);

  const copyText = useCallback(
    async (rawText) => {
      const text = typeof rawText === "string" ? rawText.trim() : String(rawText ?? "").trim();
      if (!text) return false;

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }

      try {
        if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
          if (isMountedRef.current) setCopiedVa(false);
          return false;
        }
        await navigator.clipboard.writeText(text);
        if (!isMountedRef.current) return false;

        setCopiedVa(true);
        copyTimeoutRef.current = setTimeout(() => {
          copyTimeoutRef.current = null;
          if (isMountedRef.current) {
            setCopiedVa(false);
          }
        }, copyResetMs);
        return true;
      } catch {
        if (isMountedRef.current) {
          setCopiedVa(false);
        }
        return false;
      }
    },
    [copyResetMs]
  );

  return {
    nowMs,
    expiresAtMs,
    msRemaining,
    isCountdownExpired,
    isExpired,
    copiedVa,
    copyText,
    syncNow,
    pollNow: () => pollOrderStatus(activeOrderCodeRef.current),
  };
}
